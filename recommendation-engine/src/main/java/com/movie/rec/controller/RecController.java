package com.movie.rec.controller;

import com.movie.rec.config.HadoopConfig;
import com.movie.rec.mapreduce.CollaborativeFilterJob;
import com.movie.rec.mapreduce.UserSimilarityJob;
import com.movie.rec.service.HdfsDataService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;

/**
 * 推荐引擎 REST API
 *
 * 接口列表：
 *   POST /rec/import     — 导入数据到 HDFS
 *   POST /rec/compute    — 运行 MapReduce 计算
 *   GET  /rec/{userId}   — 获取用户协同过滤推荐
 *   POST /rec/recommend  — 批量获取推荐（给 Express 调用）
 *   GET  /rec/health     — 健康检查
 */
@RestController
@RequestMapping("/rec")
public class RecController {

    private final HdfsDataService hdfsService;
    private final HadoopConfig hadoopConfig;

    private volatile Map<String, List<Map<String, Object>>> cachedRecommendations;

    @Value("${rec.data.dir:/user/movie_rec}")
    private String dataDir;

    @Value("${rec.output.dir:/user/movie_rec/output}")
    private String outputDir;

    @Value("${rec.top.k.recommendations:20}")
    private int topK;

    public RecController(HdfsDataService hdfsService, HadoopConfig hadoopConfig) {
        this.hdfsService = hdfsService;
        this.hadoopConfig = hadoopConfig;
    }

    private static Map<String, Object> map(Object... kv) {
        Map<String, Object> m = new LinkedHashMap<>();
        for (int i = 0; i < kv.length; i += 2) {
            m.put(String.valueOf(kv[i]), kv[i + 1]);
        }
        return m;
    }

    /**
     * 健康检查
     */
    @GetMapping("/health")
    public ResponseEntity<Map<String, Object>> health() {
        return ResponseEntity.ok(map(
            "status", "ok",
            "hadoopMode", "local",
            "hasRecommendations", cachedRecommendations != null && !cachedRecommendations.isEmpty()
        ));
    }

    /**
     * 导入用户评分数据到 HDFS
     * Body: [{ "userId":"a@qq.com", "ratings":[{"movieId":"1","rating":8},...] }]
     */
    @PostMapping("/import")
    public ResponseEntity<Map<String, Object>> importData(
            @RequestBody List<Map<String, Object>> userRatings) {
        try {
            String ratingsPath = hdfsService.writeRatingsToHdfs(userRatings);
            return ResponseEntity.ok(map(
                "success", true,
                "hdfsPath", ratingsPath,
                "userCount", userRatings.size(),
                "message", "数据已写入 HDFS"
            ));
        } catch (Exception e) {
            return ResponseEntity.status(500).body(map(
                "success", false,
                "error", "HDFS 写入失败: " + e.getMessage()
            ));
        }
    }

    /**
     * 运行 MapReduce 协同过滤计算
     *
     * 这是核心 Hadoop 操作：
     * 1. 从 HDFS 读取用户评分数据
     * 2. Phase 1: UserSimilarityJob 计算用户相似度（余弦相似度）
     * 3. Phase 2: CollaborativeFilterJob 基于相似用户生成推荐
     */
    @PostMapping("/compute")
    public ResponseEntity<Map<String, Object>> runMapReduce() {
        try {
            String ratingsPath = dataDir + "/user_movie_ratings.csv";
            String phase1Output = outputDir + "/user_similarity";
            String phase2Output = outputDir + "/collaborative_filter";

            // 清理旧输出
            hdfsService.cleanDirectory(phase1Output);
            hdfsService.cleanDirectory(phase2Output);

            // Phase 1: 用户相似度计算
            System.out.println("[Hadoop] 开始 Phase 1: 用户相似度计算...");
            boolean phase1Success = UserSimilarityJob.run(
                ratingsPath, phase1Output + "_temp", phase1Output,
                hadoopConfig.hadoopConfiguration()
            );

            if (!phase1Success) {
                return ResponseEntity.status(500).body(map(
                    "success", false,
                    "error", "MapReduce Phase 1 失败"
                ));
            }
            System.out.println("[Hadoop] Phase 1 完成 ✓");

            // 加载相似度数据
            String simData = hdfsService.loadSimilarityData(phase1Output);
            hadoopConfig.hadoopConfiguration().set("rec.similarity.data", simData);

            // Phase 2: 协同过滤推荐
            System.out.println("[Hadoop] 开始 Phase 2: 协同过滤推荐...");
            boolean phase2Success = CollaborativeFilterJob.run(
                phase1Output, ratingsPath, phase2Output,
                hadoopConfig.hadoopConfiguration()
            );

            if (!phase2Success) {
                return ResponseEntity.status(500).body(map(
                    "success", false,
                    "error", "MapReduce Phase 2 失败"
                ));
            }
            System.out.println("[Hadoop] Phase 2 完成 ✓");

            // 读取推荐结果并缓存
            cachedRecommendations = hdfsService.loadRecommendations(phase2Output, topK);

            int totalRecs = 0;
            for (List<Map<String, Object>> recs : cachedRecommendations.values()) {
                totalRecs += recs.size();
            }

            return ResponseEntity.ok(map(
                "success", true,
                "phase1Output", phase1Output,
                "phase2Output", phase2Output,
                "userCount", cachedRecommendations.size(),
                "totalRecommendations", totalRecs,
                "message", "MapReduce 计算完成"
            ));
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500).body(map(
                "success", false,
                "error", "MapReduce 执行异常: " + e.getMessage()
            ));
        }
    }

    /**
     * 获取单个用户的推荐结果
     */
    @GetMapping("/{userId}")
    public ResponseEntity<Map<String, Object>> getRecommendations(
            @PathVariable String userId) {
        if (cachedRecommendations == null || cachedRecommendations.isEmpty()) {
            return ResponseEntity.ok(map(
                "success", true,
                "userId", userId,
                "recommendations", Collections.emptyList(),
                "message", "推荐数据尚未计算，请先调用 POST /rec/compute"
            ));
        }
        return ResponseEntity.ok(map(
            "success", true,
            "userId", userId,
            "recommendations", cachedRecommendations.getOrDefault(userId, Collections.emptyList()),
            "totalCached", cachedRecommendations.size()
        ));
    }

    /**
     * 批量获取推荐（给 Express 后端调用）
     * Body: { "userIds": ["a@qq.com", "b@qq.com"] }
     */
    @PostMapping("/recommend")
    public ResponseEntity<Map<String, Object>> batchRecommend(
            @RequestBody Map<String, Object> request) {
        if (cachedRecommendations == null) {
            return ResponseEntity.ok(map(
                "success", true,
                "results", new HashMap<>(),
                "message", "尚未计算推荐"
            ));
        }

        @SuppressWarnings("unchecked")
        List<String> userIds = (List<String>) request.get("userIds");
        Map<String, List<Map<String, Object>>> results = new HashMap<>();

        if (userIds != null) {
            for (String uid : userIds) {
                results.put(uid, cachedRecommendations.getOrDefault(uid, Collections.emptyList()));
            }
        }

        return ResponseEntity.ok(map(
            "success", true,
            "results", results
        ));
    }

    /**
     * 获取缓存的推荐状态
     */
    @GetMapping("/status")
    public ResponseEntity<Map<String, Object>> status() {
        return ResponseEntity.ok(map(
            "computed", cachedRecommendations != null && !cachedRecommendations.isEmpty(),
            "userCount", cachedRecommendations != null ? cachedRecommendations.size() : 0,
            "topK", topK,
            "dataDir", dataDir,
            "outputDir", outputDir
        ));
    }
}

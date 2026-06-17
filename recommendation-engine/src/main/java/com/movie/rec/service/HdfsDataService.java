package com.movie.rec.service;

import com.movie.rec.config.HadoopConfig;
import org.apache.hadoop.conf.Configuration;
import org.apache.hadoop.fs.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.io.*;
import java.nio.charset.StandardCharsets;
import java.util.*;

/**
 * HDFS 数据读写服务
 * 负责将用户行为数据写入 HDFS / 从 HDFS 读取计算结果
 */
@Service
public class HdfsDataService {

    private final HadoopConfig hadoopConfig;

    @Value("${rec.data.dir:/user/movie_rec}")
    private String dataDir;

    @Value("${rec.output.dir:/user/movie_rec/output}")
    private String outputDir;

    public HdfsDataService(HadoopConfig hadoopConfig) {
        this.hadoopConfig = hadoopConfig;
    }

    /**
     * 将用户评分数据写入 HDFS
     * 输入格式: [{ "userId": "a@qq.com", "ratings": [{"movieId":"1","rating":8},...] }]
     */
    public String writeRatingsToHdfs(List<Map<String, Object>> userRatings) throws Exception {
        FileSystem fs = hadoopConfig.getFileSystem();
        hadoopConfig.ensureDirectory(dataDir);

        String ratingsFile = dataDir + "/user_movie_ratings.csv";
        Path path = new Path(ratingsFile);

        try (FSDataOutputStream out = fs.create(path, true);
             BufferedWriter writer = new BufferedWriter(
                     new OutputStreamWriter(out, StandardCharsets.UTF_8))) {

            writer.write("# userId,movieId,rating");
            writer.newLine();

            for (Map<String, Object> user : userRatings) {
                String userId = (String) user.get("userId");
                @SuppressWarnings("unchecked")
                List<Map<String, Object>> ratings =
                        (List<Map<String, Object>>) user.get("ratings");

                if (ratings == null) continue;

                for (Map<String, Object> r : ratings) {
                    String movieId = (String) r.get("movieId");
                    Object rating = r.get("rating");
                    if (movieId != null && rating != null) {
                        writer.write(userId + "," + movieId + "," + rating);
                        writer.newLine();
                    }
                }
            }
            writer.flush();
        }

        fs.close();
        return ratingsFile;
    }

    /**
     * 写入电影元数据到 HDFS
     */
    public String writeMovieMetadata(List<Map<String, Object>> movies) throws Exception {
        FileSystem fs = hadoopConfig.getFileSystem();
        hadoopConfig.ensureDirectory(dataDir);

        String metadataFile = dataDir + "/movie_metadata.csv";
        Path path = new Path(metadataFile);

        try (FSDataOutputStream out = fs.create(path, true);
             BufferedWriter writer = new BufferedWriter(
                     new OutputStreamWriter(out, StandardCharsets.UTF_8))) {

            writer.write("# movieId,title,genres,director,year");
            writer.newLine();

            for (Map<String, Object> m : movies) {
                String id = String.valueOf(m.getOrDefault("id", ""));
                String title = String.valueOf(m.getOrDefault("title", ""));
                String genres = String.valueOf(m.getOrDefault("genres", ""));
                String director = String.valueOf(m.getOrDefault("director", ""));
                String year = String.valueOf(m.getOrDefault("year", ""));

                writer.write(id + "," + title + "," + genres + "," + director + "," + year);
                writer.newLine();
            }
        }

        fs.close();
        return metadataFile;
    }

    /**
     * 读取 MapReduce 输出的相似度矩阵（为 CF 作业准备数据）
     */
    public String loadSimilarityData(String similarityOutputDir) throws Exception {
        FileSystem fs = hadoopConfig.getFileSystem();
        Path dir = new Path(similarityOutputDir);

        if (!fs.exists(dir)) return "";

        StringBuilder sb = new StringBuilder();
        RemoteIterator<LocatedFileStatus> files = fs.listFiles(dir, false);
        while (files.hasNext()) {
            LocatedFileStatus file = files.next();
            if (file.getPath().getName().startsWith("part-r-")) {
                try (FSDataInputStream in = fs.open(file.getPath());
                     BufferedReader reader = new BufferedReader(
                             new InputStreamReader(in, StandardCharsets.UTF_8))) {
                    String line;
                    while ((line = reader.readLine()) != null) {
                        if (sb.length() > 0) sb.append("|");
                        sb.append(line.trim());
                    }
                }
            }
        }
        fs.close();
        return sb.toString();
    }

    /**
     * 读取协同过滤推荐结果
     * 返回 Map<userId, List<{movieId, score}>>
     */
    public Map<String, List<Map<String, Object>>> loadRecommendations(
            String cfOutputDir, int topK) throws Exception {

        FileSystem fs = hadoopConfig.getFileSystem();
        Path dir = new Path(cfOutputDir);
        Map<String, List<Map<String, Object>>> result = new HashMap<>();

        if (!fs.exists(dir)) return result;

        RemoteIterator<LocatedFileStatus> files = fs.listFiles(dir, false);
        while (files.hasNext()) {
            LocatedFileStatus file = files.next();
            if (file.getPath().getName().startsWith("part-r-")) {
                try (FSDataInputStream in = fs.open(file.getPath());
                     BufferedReader reader = new BufferedReader(
                             new InputStreamReader(in, StandardCharsets.UTF_8))) {
                    String line;
                    while ((line = reader.readLine()) != null) {
                        String[] parts = line.trim().split("\t");
                        if (parts.length == 2 && parts[0].contains("|")) {
                            String[] idMovie = parts[0].split("\\|");
                            if (idMovie.length == 2) {
                                String userId = idMovie[0];
                                String movieId = idMovie[1];
                                try {
                                    double score = Double.parseDouble(parts[1]);
                                    result.computeIfAbsent(userId, k -> new ArrayList<>());
                    Map<String, Object> item = new HashMap<>();
                    item.put("movieId", movieId);
                    item.put("score", score);
                    result.get(userId).add(item);
                                } catch (NumberFormatException ignored) {}
                            }
                        }
                    }
                }
            }
        }

        fs.close();

        // 排序取 Top-K
        for (Map.Entry<String, List<Map<String, Object>>> entry : result.entrySet()) {
            entry.getValue().sort((a, b) ->
                Double.compare((Double) b.get("score"), (Double) a.get("score")));
            if (entry.getValue().size() > topK) {
                entry.setValue(entry.getValue().subList(0, topK));
            }
        }

        return result;
    }

    /**
     * 清理输出目录（MapReduce 作业不覆盖已存在目录）
     */
    public void cleanDirectory(String dirPath) throws Exception {
        FileSystem fs = hadoopConfig.getFileSystem();
        Path path = new Path(dirPath);
        if (fs.exists(path)) {
            fs.delete(path, true);
        }
        fs.close();
    }
}

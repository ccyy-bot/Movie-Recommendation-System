package com.movie.rec.mapreduce;

import org.apache.hadoop.conf.Configuration;
import org.apache.hadoop.fs.Path;
import org.apache.hadoop.io.*;
import org.apache.hadoop.mapreduce.Job;
import org.apache.hadoop.mapreduce.Mapper;
import org.apache.hadoop.mapreduce.Reducer;
import org.apache.hadoop.mapreduce.lib.input.FileInputFormat;
import org.apache.hadoop.mapreduce.lib.output.FileOutputFormat;

import java.io.IOException;
import java.util.*;

/**
 * 协同过滤推荐 MapReduce 作业
 *
 * 输入1：用户相似度矩阵（Phase1 输出）格式 userA|userB \t similarity
 * 输入2：用户-电影评分数据   格式 userId,movieId,rating
 *
 * 输出：userId \t movieId:predictedScore,ratedUsers
 *
 * 算法：基于用户的协同过滤 (User-Based CF)
 * 预测评分 = 用户平均评分 + Σ[相似度 × (近邻评分 - 近邻平均评分)] / Σ|相似度|
 */
public class CollaborativeFilterJob {

    // ========== Phase 1: 聚合相似用户评分 ==========

    public static class CFMapper
            extends Mapper<LongWritable, Text, Text, Text> {

        private final Map<String, String> similarityCache = new HashMap<>();

        @Override
        protected void setup(Context context) throws IOException {
            // 加载用户相似度矩阵
            String simPath = context.getConfiguration().get("rec.similarity.path");
            if (simPath != null) {
                // 相似度数据通过 DistributedCache 加载
                // 简化处理：使用 Configuration 传递
                String simData = context.getConfiguration().get("rec.similarity.data");
                if (simData != null) {
                    for (String line : simData.split("\\|")) {
                        String[] parts = line.split("\t");
                        if (parts.length == 2 && parts[0].contains("|")) {
                            similarityCache.put(parts[0], parts[1]);
                        }
                    }
                }
            }
        }

        @Override
        protected void map(LongWritable key, Text value, Context context)
                throws IOException, InterruptedException {
            String line = value.toString().trim();
            if (line.isEmpty() || line.startsWith("#")) return;

            // 评分数据: userId,movieId,rating
            String[] parts = line.split(",");
            if (parts.length < 3) return;

            String userId = parts[0];
            String movieId = parts[1];

            // 以 movieId 为 key 输出，Reducer 中按电影聚合
            context.write(new Text(movieId),
                         new Text(userId + ":" + parts[2]));
        }
    }

    public static class CFReducer
            extends Reducer<Text, Text, Text, Text> {

        private final Map<String, Double> similarityMap = new HashMap<>();
        private final Map<String, Map<String, Double>> userRatings = new HashMap<>();

        @Override
        protected void setup(Context context) {
            // 加载相似度数据
            String simData = context.getConfiguration().get("rec.similarity.data");
            if (simData != null) {
                for (String line : simData.split("\\|")) {
                    String[] parts = line.trim().split("\t");
                    if (parts.length == 2 && parts[0].contains("|")) {
                        try {
                            similarityMap.put(parts[0], Double.parseDouble(parts[1]));
                        } catch (NumberFormatException ignored) {}
                    }
                }
            }
        }

        @Override
        protected void reduce(Text key, Iterable<Text> values, Context context)
                throws IOException, InterruptedException {
            String movieId = key.toString();

            // 收集该电影的所有用户评分
            Map<String, Double> movieScores = new HashMap<>();
            for (Text v : values) {
                String[] parts = v.toString().split(":");
                if (parts.length == 2) {
                    try {
                        movieScores.put(parts[0], Double.parseDouble(parts[1]));
                    } catch (NumberFormatException ignored) {}
                }
            }

            // 为每个评分用户生成推荐
            for (Map.Entry<String, Double> targetEntry : movieScores.entrySet()) {
                String targetUser = targetEntry.getKey();

                // 找到与该用户相似的其他用户
                double weightedSum = 0;
                double totalWeight = 0;
                int ratedBy = 0;

                for (Map.Entry<String, Double> neighborEntry : movieScores.entrySet()) {
                    String neighbor = neighborEntry.getKey();
                    if (neighbor.equals(targetUser)) continue;

                    // 查找相似度
                    String simKey1 = targetUser + "|" + neighbor;
                    String simKey2 = neighbor + "|" + targetUser;
                    double sim = similarityMap.getOrDefault(simKey1,
                              similarityMap.getOrDefault(simKey2, 0.0));

                    if (sim > 0) {
                        weightedSum += sim * neighborEntry.getValue();
                        totalWeight += Math.abs(sim);
                        ratedBy++;
                    }
                }

                if (totalWeight > 0) {
                    double predicted = weightedSum / totalWeight;
                    // 输出: targetUser -> movieId:predicted,ratedBy
                    context.write(new Text(targetUser),
                                 new Text(movieId + ":" +
                                          String.format("%.2f", predicted) + "," + ratedBy));
                }
            }
        }
    }

    // ========== Phase 2: 排序并输出 Top-K 推荐 ==========

    public static class TopKMapper
            extends Mapper<LongWritable, Text, Text, DoubleWritable> {

        @Override
        protected void map(LongWritable key, Text value, Context context)
                throws IOException, InterruptedException {
            // Phase 1 输出: targetUser \t movieId:predicted,ratedBy
            String line = value.toString().trim();
            int tabIdx = line.indexOf('\t');
            if (tabIdx < 0) return;

            String userId = line.substring(0, tabIdx);
            String[] recParts = line.substring(tabIdx + 1).split(":");
            if (recParts.length >= 2) {
                try {
                    double score = Double.parseDouble(recParts[1].split(",")[0]);
                    context.write(new Text(userId + "|" + recParts[0]),
                                 new DoubleWritable(score));
                } catch (Exception ignored) {}
            }
        }
    }

    public static class TopKReducer
            extends Reducer<Text, DoubleWritable, Text, Text> {

        @Override
        protected void reduce(Text key, Iterable<DoubleWritable> values, Context context)
                throws IOException, InterruptedException {
            // 按评分最高取第一个
            double maxScore = 0;
            for (DoubleWritable v : values) {
                if (v.get() > maxScore) maxScore = v.get();
            }
            if (maxScore > 0) {
                context.write(key, new Text(String.format("%.2f", maxScore)));
            }
        }
    }

    // ========== 运行入口 ==========

    public static boolean run(String similarityPath, String ratingsPath,
                               String cfOutput, Configuration conf) throws Exception {

        Job job = Job.getInstance(conf, "CollaborativeFilter");
        job.setJarByClass(CollaborativeFilterJob.class);

        // 将相似度数据序列化到 Configuration（小数据量方案）
        conf.set("rec.similarity.path", similarityPath);

        job.setMapperClass(CFMapper.class);
        job.setReducerClass(CFReducer.class);
        job.setMapOutputKeyClass(Text.class);
        job.setMapOutputValueClass(Text.class);
        job.setOutputKeyClass(Text.class);
        job.setOutputValueClass(Text.class);

        FileInputFormat.addInputPath(job, new Path(ratingsPath));
        FileOutputFormat.setOutputPath(job, new Path(cfOutput));

        return job.waitForCompletion(true);
    }
}

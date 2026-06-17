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
 * 用户相似度计算 MapReduce 作业
 * 输入：userId,movieId,rating
 * 输出：userA|userB  ->  similarity_score
 *
 * 算法：基于共同评分电影的余弦相似度
 */
public class UserSimilarityJob {

    // ========== 自定义类型 ==========

    public static class UserMoviePair implements WritableComparable<UserMoviePair> {
        private Text userId = new Text();
        private Text movieId = new Text();

        public UserMoviePair() {}

        public UserMoviePair(String userId, String movieId) {
            this.userId.set(userId);
            this.movieId.set(movieId);
        }

        @Override
        public void write(java.io.DataOutput out) throws IOException {
            userId.write(out);
            movieId.write(out);
        }

        @Override
        public void readFields(java.io.DataInput in) throws IOException {
            userId.readFields(in);
            movieId.readFields(in);
        }

        @Override
        public int compareTo(UserMoviePair o) {
            int cmp = userId.compareTo(o.userId);
            if (cmp != 0) return cmp;
            return movieId.compareTo(o.movieId);
        }

        public String getUserId() { return userId.toString(); }
        public String getMovieId() { return movieId.toString(); }

        @Override
        public String toString() {
            return userId + "|" + movieId;
        }
    }

    // ========== Phase 1: 字段置换 MapReduce ==========
    // 将 userId,movieId,rating 反转为 movieId 作为 key，
    // 使得同一部电影的评分数据汇聚到同一个 Reducer

    public static class InverseMapper
            extends Mapper<LongWritable, Text, Text, Text> {

        private Text outKey = new Text();
        private Text outValue = new Text();

        @Override
        protected void map(LongWritable key, Text value, Context context)
                throws IOException, InterruptedException {
            String line = value.toString().trim();
            if (line.isEmpty() || line.startsWith("#")) return;

            String[] parts = line.split(",");
            if (parts.length < 3) return;

            String userId = parts[0];
            String movieId = parts[1];
            String rating = parts[2];

            // 以 movieId 为 key，聚集该电影的评分
            outKey.set(movieId);
            outValue.set(userId + ":" + rating);
            context.write(outKey, outValue);
        }
    }

    public static class InverseReducer
            extends Reducer<Text, Text, Text, Text> {

        private Text outKey = new Text();
        private Text outValue = new Text();

        @Override
        protected void reduce(Text key, Iterable<Text> values, Context context)
                throws IOException, InterruptedException {
            // 收集该电影的所有用户评分
            List<String> userRatings = new ArrayList<>();
            for (Text v : values) {
                userRatings.add(v.toString());
            }

            // 输出该电影所有共现用户对
            String movieId = key.toString();
            for (int i = 0; i < userRatings.size(); i++) {
                for (int j = i + 1; j < userRatings.size(); j++) {
                    outKey.set(userRatings.get(i).split(":")[0] + "|" + userRatings.get(j).split(":")[0]);
                    outValue.set(movieId + ":" + userRatings.get(i).split(":")[1] + "," + userRatings.get(j).split(":")[1]);
                    context.write(outKey, outValue);
                }
            }
        }
    }

    // ========== Phase 2: 相似度计算 MapReduce ==========

    public static class SimilarityMapper
            extends Mapper<LongWritable, Text, Text, Text> {

        @Override
        protected void map(LongWritable key, Text value, Context context)
                throws IOException, InterruptedException {
            // Phase 1 输出: userA|userB \t movieId:ratingA,ratingB
            String line = value.toString().trim();
            int tabIdx = line.indexOf('\t');
            if (tabIdx < 0) return;

            context.write(new Text(line.substring(0, tabIdx)),
                         new Text(line.substring(tabIdx + 1)));
        }
    }

    public static class SimilarityReducer
            extends Reducer<Text, Text, Text, DoubleWritable> {

        @Override
        protected void reduce(Text key, Iterable<Text> values, Context context)
                throws IOException, InterruptedException {
            // userA|userB -> 所有共同电影评分: movieId:ratingA,ratingB
            List<double[]> ratings = new ArrayList<>();

            for (Text v : values) {
                String parts = v.toString();
                // 格式: movieId:ratingA,ratingB
                int colonIdx = parts.indexOf(':');
                if (colonIdx < 0) continue;
                String ratPair = parts.substring(colonIdx + 1);
                String[] rs = ratPair.split(",");
                if (rs.length >= 2) {
                    try {
                        double ra = Double.parseDouble(rs[0]);
                        double rb = Double.parseDouble(rs[1]);
                        ratings.add(new double[]{ra, rb});
                    } catch (NumberFormatException ignored) {}
                }
            }

            if (ratings.size() < 3) return; // 共同评分不足，跳过

            // 计算余弦相似度
            double dotProduct = 0, normA = 0, normB = 0;
            for (double[] r : ratings) {
                dotProduct += r[0] * r[1];
                normA += r[0] * r[0];
                normB += r[1] * r[1];
            }

            double similarity = 0;
            if (normA > 0 && normB > 0) {
                similarity = dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
            }

            // 只输出大于阈值的相似用户
            if (similarity > 0.2) {
                context.write(key, new DoubleWritable(Math.round(similarity * 10000.0) / 10000.0));
            }
        }
    }

    // ========== 运行入口 ==========

    public static boolean run(String inputPath, String phase1Output, String finalOutput,
                               Configuration conf) throws Exception {

        // Phase 1: 字段置换
        Job phase1 = Job.getInstance(conf, "UserSimilarity-Phase1");
        phase1.setJarByClass(UserSimilarityJob.class);
        phase1.setMapperClass(InverseMapper.class);
        phase1.setReducerClass(InverseReducer.class);
        phase1.setMapOutputKeyClass(Text.class);
        phase1.setMapOutputValueClass(Text.class);
        phase1.setOutputKeyClass(Text.class);
        phase1.setOutputValueClass(Text.class);

        FileInputFormat.addInputPath(phase1, new Path(inputPath));
        FileOutputFormat.setOutputPath(phase1, new Path(phase1Output));

        boolean phase1Success = phase1.waitForCompletion(true);
        if (!phase1Success) return false;

        // Phase 2: 相似度计算
        Job phase2 = Job.getInstance(conf, "UserSimilarity-Phase2");
        phase2.setJarByClass(UserSimilarityJob.class);
        phase2.setMapperClass(SimilarityMapper.class);
        phase2.setReducerClass(SimilarityReducer.class);
        phase2.setMapOutputKeyClass(Text.class);
        phase2.setMapOutputValueClass(Text.class);
        phase2.setOutputKeyClass(Text.class);
        phase2.setOutputValueClass(DoubleWritable.class);

        FileInputFormat.addInputPath(phase2, new Path(phase1Output));
        FileOutputFormat.setOutputPath(phase2, new Path(finalOutput));

        return phase2.waitForCompletion(true);
    }
}

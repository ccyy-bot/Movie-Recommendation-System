package com.movie.rec.config;

import org.apache.hadoop.conf.Configuration;
import org.apache.hadoop.fs.FileSystem;
import org.apache.hadoop.fs.Path;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.stereotype.Component;

import java.net.URI;

/**
 * Hadoop 配置类
 * 支持本地模式（模拟 HDFS）和远程集群模式
 */
@Component
public class HadoopConfig {

    @Value("${hadoop.mode:local}")
    private String mode;

    @Value("${hadoop.default.fs:file:///tmp/movie-rec-hdfs}")
    private String defaultFs;

    @Value("${hadoop.user.name:movie_rec}")
    private String userName;

    @Bean
    public Configuration hadoopConfiguration() {
        Configuration conf = new Configuration();

        // 设置默认文件系统
        conf.set("fs.defaultFS", defaultFs);
        conf.set("fs.default.name", defaultFs);

        // 模拟用户
        System.setProperty("HADOOP_USER_NAME", userName);

        // 设置副本数为 1（本地模式）
        conf.set("dfs.replication", "1");

        // 本地模式下使用本地文件系统
        if ("local".equals(mode)) {
            conf.set("fs.file.impl", org.apache.hadoop.fs.LocalFileSystem.class.getName());
        }

        return conf;
    }

    /**
     * 获取 HDFS 文件系统实例
     */
    public FileSystem getFileSystem() throws Exception {
        Configuration conf = hadoopConfiguration();
        return FileSystem.get(new URI(defaultFs), conf, userName);
    }

    /**
     * 确保 HDFS 目录存在（自动创建）
     */
    public void ensureDirectory(String dirPath) throws Exception {
        FileSystem fs = getFileSystem();
        Path path = new Path(dirPath);
        if (!fs.exists(path)) {
            fs.mkdirs(path);
        }
        fs.close();
    }

    /**
     * 将本地文件上传到 HDFS
     */
    public void uploadToHdfs(String localPath, String hdfsPath) throws Exception {
        FileSystem fs = getFileSystem();
        Path src = new Path(localPath);
        Path dst = new Path(hdfsPath);
        fs.copyFromLocalFile(false, true, src, dst);
        fs.close();
    }

    /**
     * 从 HDFS 下载文件到本地
     */
    public void downloadFromHdfs(String hdfsPath, String localPath) throws Exception {
        FileSystem fs = getFileSystem();
        Path src = new Path(hdfsPath);
        Path dst = new Path(localPath);
        fs.copyToLocalFile(false, src, dst, true);
        fs.close();
    }
}

package com.movie.rec;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * 电影推荐引擎 — Spring Boot 入口
 * 基于 Hadoop MapReduce 实现协同过滤推荐
 */
@SpringBootApplication
public class Application {
    public static void main(String[] args) {
        SpringApplication.run(Application.class, args);
    }
}

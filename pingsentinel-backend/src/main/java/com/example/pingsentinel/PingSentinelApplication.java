package com.example.pingsentinel;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class PingSentinelApplication {
    public static void main(String[] args) {
        SpringApplication.run(PingSentinelApplication.class, args);
    }
}


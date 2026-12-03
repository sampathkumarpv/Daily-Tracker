package com.suvadi;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class SuvadiApplication {

    public static void main(String[] args) {
        SpringApplication.run(SuvadiApplication.class, args);
    }
}

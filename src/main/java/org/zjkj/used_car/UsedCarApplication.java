package org.zjkj.used_car;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cache.annotation.EnableCaching;

@SpringBootApplication
@EnableCaching
public class UsedCarApplication {

    public static void main(String[] args) {
        SpringApplication.run(UsedCarApplication.class, args);
    }
}
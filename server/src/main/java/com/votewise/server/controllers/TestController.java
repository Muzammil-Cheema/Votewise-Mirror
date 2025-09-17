package com.votewise.server.controllers;

import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.GetMapping;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/Test")
public class TestController {

    @GetMapping("/DateTest")
    public Map<String, Object> DateTest() {
        Map<String, Object> response = new HashMap<>();
        response.put("name", "Ed");
        response.put("birthday", LocalDateTime.of(2020, 3, 29, 0, 0));
        return response;
    }
}
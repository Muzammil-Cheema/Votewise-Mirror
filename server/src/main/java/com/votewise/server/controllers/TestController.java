package com.votewise.server.controllers;

import com.votewise.server.models.MailBallotsRejected;
import com.votewise.server.models.TestTable;
import com.votewise.server.repositories.MailBallotsRejectedRepository;
import com.votewise.server.repositories.TestTableRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.GetMapping;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/Test")
public class TestController {

    @Autowired
    private TestTableRepository testTableRepository;
    @Autowired
    private MailBallotsRejectedRepository mailBallotsRejectedRepository;

    @GetMapping("/DateTest")
    public Map<String, Object> DateTest() {
        Map<String, Object> response = new HashMap<>();
        response.put("name", "Ed");
        response.put("birthday", LocalDateTime.of(2020, 3, 29, 0, 0));
        return response;
    }

    @GetMapping("/TableTest")
    public List<TestTable> TableTest() {
        return testTableRepository.findAll();
    }

    @GetMapping("/MailBallotsRejected")
    public List<MailBallotsRejected> getMailBallotsRejected(
            @RequestParam(required = true) String stateAbbr) {
        return mailBallotsRejectedRepository.findByStateAbbr(stateAbbr);
    }
}
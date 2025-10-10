package com.votewise.server.controllers;

import com.votewise.jooq.tables.pojos.MailBallotsRejected;
import com.votewise.jooq.tables.pojos.TestTable;
import com.votewise.jooq.tables.daos.MailBallotsRejectedDao;
import com.votewise.jooq.tables.daos.TestTableDao;
import org.jooq.DSLContext;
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
    private final DSLContext dsl;
    private final TestTableDao testTableDao;
    private final MailBallotsRejectedDao mailBallotsRejectedDao;

    public TestController(DSLContext dsl) {
        this.dsl = dsl;
        this.testTableDao = new TestTableDao(dsl.configuration());
        this.mailBallotsRejectedDao = new MailBallotsRejectedDao(dsl.configuration());
    }

    @GetMapping("/DateTest")
    public Map<String, Object> DateTest() {
        Map<String, Object> response = new HashMap<>();
        response.put("name", "Ed");
        response.put("birthday", LocalDateTime.of(2020, 3, 29, 0, 0));
        return response;
    }

    @GetMapping("/TableTest")
    public List<TestTable> TableTest() {
        return testTableDao.findAll();
    }

    @GetMapping("/MailBallotsRejected")
    public List<MailBallotsRejected> getMailBallotsRejected(
            @RequestParam(required = true) String stateAbbr) {
        return mailBallotsRejectedDao.fetchByStateAbbr(stateAbbr);
    }
}
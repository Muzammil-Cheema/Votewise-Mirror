package com.votewise.server.controllers;

import com.votewise.jooq.tables.daos.ActiveVotersDao;
import com.votewise.jooq.tables.pojos.ActiveVoters;
import com.votewise.jooq.tables.pojos.MailBallotsRejected;
import com.votewise.jooq.tables.daos.MailBallotsRejectedDao;
import com.votewise.jooq.tables.pojos.PollbookDeletions;
import com.votewise.jooq.tables.daos.PollbookDeletionsDao;

import org.jooq.DSLContext;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.GetMapping;

import java.util.List;

@RestController
@RequestMapping("/State")
public class StateController {
    private final DSLContext dsl;
    private final ActiveVotersDao activeVotersDao;
    private final PollbookDeletionsDao pollbookDeletionsDao;
    private final MailBallotsRejectedDao mailBallotsRejectedDao;

    public StateController(DSLContext dsl) {
        this.dsl = dsl;
        this.activeVotersDao = new ActiveVotersDao(dsl.configuration());
        this.pollbookDeletionsDao = new PollbookDeletionsDao(dsl.configuration());
        this.mailBallotsRejectedDao = new MailBallotsRejectedDao(dsl.configuration());
    }

    @GetMapping("/ActiveVoters")
    @Cacheable(value = "activeVoters", key="#stateAbbr")
    public List<ActiveVoters> getAllActiveVoters(
            @RequestParam() String stateAbbr
    ) {
        return activeVotersDao.fetchByStateAbbr(stateAbbr);
    }

    @GetMapping("/MailBallotsRejected")
    @Cacheable(value = "mailBallotsRejected", key="#stateAbbr")
    public List<MailBallotsRejected> getMailBallotsRejected(
            @RequestParam() String stateAbbr
    ) {
        return mailBallotsRejectedDao.fetchByStateAbbr(stateAbbr);
    }

    @GetMapping("/PollbookDeletions")
    @Cacheable(value = "pollbookDeletions", key="#stateAbbr")
    public List<PollbookDeletions> getPollbookDeletions(
            @RequestParam() String stateAbbr
    ) {
        return pollbookDeletionsDao.fetchByStateAbbr(stateAbbr);
    }
}
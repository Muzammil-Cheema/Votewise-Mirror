package com.votewise.server.controllers;

import com.votewise.jooq.tables.daos.DropBoxStateComparisonDao;
import com.votewise.jooq.tables.daos.EarlyVotingStateComparisonDao;
import com.votewise.jooq.tables.daos.VoterRegistrationStateComparisonDao;
import com.votewise.jooq.tables.pojos.DropBoxStateComparison;
import com.votewise.jooq.tables.pojos.EarlyVotingStateComparison;
import com.votewise.jooq.tables.pojos.VoterRegistrationStateComparison;
import org.jooq.DSLContext;

import org.springframework.cache.annotation.Cacheable;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/StateComparison")
public class ComparisonController {

    private final EarlyVotingStateComparisonDao earlyVotingStateComparisonDao;
    private final DropBoxStateComparisonDao dropBoxStateComparisonDao;
    private final VoterRegistrationStateComparisonDao voterRegistrationStateComparisonDao;

    public ComparisonController(DSLContext dsl) {
        this.earlyVotingStateComparisonDao = new EarlyVotingStateComparisonDao(dsl.configuration());
        this.dropBoxStateComparisonDao = new DropBoxStateComparisonDao(dsl.configuration());
        this.voterRegistrationStateComparisonDao = new VoterRegistrationStateComparisonDao(dsl.configuration());
    }

    // Default endpoint: fetch all state comparison data
    @GetMapping
    @Cacheable("stateComparisonAll")
    public StateComparisonData getAllComparisons() {
        List<EarlyVotingStateComparison> earlyVoting = earlyVotingStateComparisonDao.findAll();
        List<DropBoxStateComparison> dropBoxes = dropBoxStateComparisonDao.findAll();
        List<VoterRegistrationStateComparison> voterRegistration = voterRegistrationStateComparisonDao.findAll();
        return new StateComparisonData(earlyVoting, dropBoxes, voterRegistration);
    }

    public record StateComparisonData(
            List<EarlyVotingStateComparison> earlyVotingData,
            List<DropBoxStateComparison> dropBoxData,
            List<VoterRegistrationStateComparison> voterRegistration
    ) {}
}

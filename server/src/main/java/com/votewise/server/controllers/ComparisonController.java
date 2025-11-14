package com.votewise.server.controllers;

import com.votewise.jooq.tables.daos.DropBoxStateComparisonDao;
import com.votewise.jooq.tables.daos.EarlyVotingStateComparisonDao;
import com.votewise.jooq.tables.pojos.DropBoxStateComparison;
import com.votewise.jooq.tables.pojos.EarlyVotingStateComparison;
import org.jooq.DSLContext;

import org.springframework.cache.annotation.Cacheable;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/StateComparison")
public class ComparisonController {

    private final DSLContext dsl;
    private final EarlyVotingStateComparisonDao earlyVotingStateComparisonDao;
    private final DropBoxStateComparisonDao dropBoxStateComparisonDao;

    public ComparisonController(DSLContext dsl) {
        this.dsl = dsl;
        this.earlyVotingStateComparisonDao = new EarlyVotingStateComparisonDao(dsl.configuration());
        this.dropBoxStateComparisonDao = new DropBoxStateComparisonDao(dsl.configuration());
    }

    // Default endpoint: fetch all state comparison data
    @GetMapping
    @Cacheable("stateComparisonAll")
    public StateComparisonData getAllComparisons() {
        List<EarlyVotingStateComparison> earlyVoting = earlyVotingStateComparisonDao.findAll();
        List<DropBoxStateComparison> dropBoxes = dropBoxStateComparisonDao.findAll();
        return new StateComparisonData(earlyVoting, dropBoxes);
    }

    public record StateComparisonData(
            List<EarlyVotingStateComparison> earlyVotingData,
            List<DropBoxStateComparison> dropBoxData
    ) {}
}

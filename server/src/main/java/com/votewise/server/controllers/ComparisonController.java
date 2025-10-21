package com.votewise.server.controllers;

import com.votewise.jooq.tables.daos.EarlyVotingStateComparisonDao;
import com.votewise.jooq.tables.pojos.EarlyVotingStateComparison;
import org.jooq.DSLContext;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.web.bind.annotation.*;

import java.util.List;

import static com.votewise.jooq.tables.EarlyVotingStateComparison.EARLY_VOTING_STATE_COMPARISON;

@RestController
@RequestMapping("/StateComparison")
public class ComparisonController {

    private final DSLContext dsl;
    private final EarlyVotingStateComparisonDao earlyVotingStateComparisonDao;

    public ComparisonController(DSLContext dsl) {
        this.dsl = dsl;
        this.earlyVotingStateComparisonDao = new EarlyVotingStateComparisonDao(dsl.configuration());
    }


    // Default endpoint: fetch all states' early voting comparison data
    @GetMapping
    @Cacheable("earlyVotingStateComparisonAll")
    public List<EarlyVotingStateComparison> getAllComparisons() {
        return earlyVotingStateComparisonDao.findAll();
    }

    // Fetch data for a single state
    @GetMapping("/ByState")
    @Cacheable(value = "earlyVotingStateComparison", key = "#stateAbbr")
    public List<EarlyVotingStateComparison> getStateComparison(
            @RequestParam String stateAbbr
    ) {
        return earlyVotingStateComparisonDao.fetchByStateAbbr(stateAbbr);
    }

    // Fetch data for multiple states
    @GetMapping("/ByStates")
    @Cacheable(value = "earlyVotingStateComparisonMulti", key = "#stateAbbrs")
    public List<EarlyVotingStateComparison> getComparisonsByStates(
            @RequestParam List<String> stateAbbrs
    ) {
        return dsl.selectFrom(EARLY_VOTING_STATE_COMPARISON)
                .where(EARLY_VOTING_STATE_COMPARISON.STATE_ABBR.in(stateAbbrs))
                .fetchInto(EarlyVotingStateComparison.class);
    }
}

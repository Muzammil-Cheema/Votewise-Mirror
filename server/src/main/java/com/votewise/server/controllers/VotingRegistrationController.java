package com.votewise.server.controllers;

import com.votewise.server.dto.VoterRegistrationSummaryDTO;
import org.jooq.DSLContext;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

import static com.votewise.jooq.Tables.*;
import static org.jooq.impl.DSL.count;

@RestController
@RequestMapping("/Registration")
public class VotingRegistrationController {
    private final DSLContext dsl;

    public VotingRegistrationController(DSLContext dsl) { this.dsl = dsl; }

    @GetMapping("/State/{stateAbbr}/Summary")
    @Cacheable(value = "registrationSummary", key="#stateAbbr")
    public VoterRegistrationSummaryDTO getSummary(@PathVariable String stateAbbr) {
        var results = this.dsl
                .select(
                        VOTER_REGISTRATION.PARTY_AFFILIATION,
                        count()
                )
                .from(VOTER_REGISTRATION)
                .join(JURISDICTIONS)
                .on(JURISDICTIONS.FIPS_CODE.eq(VOTER_REGISTRATION.FIPS_CODE))
                .join(STATES)
                .on(STATES.STATE_ABBR.eq(JURISDICTIONS.STATE_ABBR))
                .where(STATES.STATE_ABBR.eq(stateAbbr))
                .groupBy(VOTER_REGISTRATION.PARTY_AFFILIATION)
                .fetchMap(VOTER_REGISTRATION.PARTY_AFFILIATION, count());

        int total = results.values().stream()
                .mapToInt(Integer::intValue)
                .sum();

        return new VoterRegistrationSummaryDTO(total, results);
    }
}

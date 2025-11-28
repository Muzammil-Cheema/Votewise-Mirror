package com.votewise.server.controllers;

import com.votewise.server.dto.RegistrationEAVSRegionDTO;
import com.votewise.server.dto.VoterRegistrationSummaryDTO;
import org.jooq.DSLContext;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

import static com.votewise.jooq.Tables.*;
import static org.jooq.impl.DSL.*;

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

    @GetMapping("/State/{stateAbbr}/EAVSRegions")
    @Cacheable(value = "registrationEAVSRegions", key="#stateAbbr")
    public List<RegistrationEAVSRegionDTO> getRegistrationEAVSRegions(@PathVariable String stateAbbr) {
        var J = JURISDICTIONS;
        var S = STATES;
        var VR = VOTER_REGISTRATION;

        return this.dsl
                .select(
                        J.FIPS_CODE,
                        J.JURISDICTION_NAME,
                        count().as("total_voters"),
                        sum(when(VR.PARTY_AFFILIATION.eq("REP"), inline(1)).otherwise(0)).as("rep_count"),
                        sum(when(VR.PARTY_AFFILIATION.eq("DEM"), inline(1)).otherwise(0)).as("dem_count"),
                        sum(when(VR.PARTY_AFFILIATION.eq("NPA"), inline(1)).otherwise(0)).as("npa_count")
                )
                .from(VR)
                .join(J).on(J.FIPS_CODE.eq(VR.FIPS_CODE))
                .join(S).on(S.STATE_ABBR.eq(J.STATE_ABBR))
                .where(S.STATE_ABBR.eq(stateAbbr))
                .groupBy(J.FIPS_CODE, J.JURISDICTION_NAME)
                .orderBy(J.JURISDICTION_NAME)
                .fetch(record -> new RegistrationEAVSRegionDTO(
                        record.get(J.FIPS_CODE),
                        record.get(J.JURISDICTION_NAME),
                        record.get("total_voters", Integer.class),
                        record.get("rep_count", Integer.class),
                        record.get("dem_count", Integer.class),
                        record.get("npa_count", Integer.class)
                ));
    }
}

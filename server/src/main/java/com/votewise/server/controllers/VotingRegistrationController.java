package com.votewise.server.controllers;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.votewise.server.dto.CensusBlockBubbleDTO;
import com.votewise.server.dto.RegisteredVoterDTO;
import com.votewise.server.dto.RegistrationEAVSRegionDTO;
import com.votewise.server.dto.RegistrationEAVSRegionsMapDTO;
import com.votewise.server.dto.VoterRegistrationSummaryDTO;
import org.jooq.DSLContext;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

import static com.votewise.jooq.Tables.*;
import static org.jooq.impl.DSL.*;

@RestController
@RequestMapping("/Registration")
public class VotingRegistrationController {
    private final DSLContext dsl;
    private final ObjectMapper objectMapper;

    public VotingRegistrationController(DSLContext dsl, ObjectMapper objectMapper) {
        this.dsl = dsl;
        this.objectMapper = objectMapper;
    }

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

    @GetMapping("/State/{stateAbbr}/EAVSRegionsMap")
    @Cacheable(value = "registrationEAVSRegionsMap", key="#stateAbbr")
    public List<RegistrationEAVSRegionsMapDTO> getRegistrationEAVSRegionsMap(@PathVariable String stateAbbr) {
        var J = JURISDICTIONS;
        var VR = VOTER_REGISTRATION;

        var registered = this.dsl
                .select(VR.FIPS_CODE, count().as("registered_voters"))
                .from(VR)
                .groupBy(VR.FIPS_CODE)
                .asTable("registered");

        var registeredVotersField = coalesce(registered.field("registered_voters", Integer.class), inline(0));
        var cvapEstField = nullif(CVAP.CVAP_EST, inline(0));

        return this.dsl
                .select(J.FIPS_CODE, J.JURISDICTION_NAME, registeredVotersField.as("registered_voters"),
                        CVAP.CVAP_EST,
                        registeredVotersField
                                .cast(Double.class)
                                .div(cvapEstField)
                                .as("ratio")
                )
                .from(JURISDICTIONS)
                .join(CVAP)
                .on(CVAP.FIPS_CODE.eq(JURISDICTIONS.FIPS_CODE))
                .and(CVAP.CATEGORY_NUMBER.eq(1))
                .join(registered)
                .on(registered.field("fips_code", String.class)
                        .eq(JURISDICTIONS.FIPS_CODE))
                .where(JURISDICTIONS.STATE_ABBR.eq(stateAbbr))
                .and(JURISDICTIONS.YEAR.eq(2024))
                .fetch(record -> new RegistrationEAVSRegionsMapDTO(
                        record.get(J.FIPS_CODE),
                        record.get(J.JURISDICTION_NAME),
                        record.get("registered_voters", Integer.class),
                        record.get(CVAP.CVAP_EST),
                        record.get("ratio", Double.class)
                ));
    }

    @GetMapping("/Voters/{fipsCode}")
    @Cacheable(value = "registeredVoters", key="#fipsCode")
    public List<RegisteredVoterDTO> getRegisteredVoters(@PathVariable String fipsCode) {
        List<String> parties = List.of("NPA", "DEM", "REP");

        var VR = VOTER_REGISTRATION;
        var records = this.dsl
                .select(
                        VR.NAME_LAST,
                        VR.NAME_SUFFIX,
                        VR.NAME_FIRST,
                        VR.NAME_MIDDLE,
                        VR.PARTY_AFFILIATION
                )
                .from(VR)
                .where(VR.FIPS_CODE.startsWith(fipsCode))
                .and(not(VR.REQUESTED_PUBLIC_RECORDS_EXEMPTION))
                .and(VR.PARTY_AFFILIATION.in(parties))
                .orderBy(VR.NAME_LAST)
                .fetch();

        var id = new java.util.concurrent.atomic.AtomicInteger(1);
        return records.map(record -> new RegisteredVoterDTO(
                id.getAndIncrement(),
                record.get(VR.NAME_LAST),
                record.get(VR.NAME_SUFFIX),
                record.get(VR.NAME_FIRST),
                record.get(VR.NAME_MIDDLE),
                record.get(VR.PARTY_AFFILIATION)
        ));
    }

    @GetMapping("/CensusBlocksBubbleMap")
    @Cacheable(value = "censusBlocksBubbleMap")
    public List<CensusBlockBubbleDTO> getCensusBlocksBubbleMap() {
        var voterCounts = name("voter_counts").fields("geoid", "rep_count", "dem_count");

        var voterCountsCte =
                dsl.select(
                                VOTER_CENSUS_BLOCKS.GEOID,
                                sum(case_()
                                        .when(VOTER_REGISTRATION.PARTY_AFFILIATION.eq("REP"), 1)
                                        .otherwise(0))
                                        .as("rep_count"),
                                sum(case_()
                                        .when(VOTER_REGISTRATION.PARTY_AFFILIATION.eq("DEM"), 1)
                                        .otherwise(0))
                                        .as("dem_count")
                        )
                        .from(VOTER_CENSUS_BLOCKS)
                        .leftJoin(VOTER_REGISTRATION)
                        .on(VOTER_REGISTRATION.VOTER_ID.eq(VOTER_CENSUS_BLOCKS.VOTER_ID))
                        .groupBy(VOTER_CENSUS_BLOCKS.GEOID);

        var vc = table(name("voter_counts"));

        return dsl.with(voterCounts.as(voterCountsCte))
                        .select(
                                field(name("voter_counts", "geoid"), String.class).as("geoid"),
                                field(name("voter_counts", "rep_count"), Integer.class).as("rep_count"),
                                field(name("voter_counts", "dem_count"), Integer.class).as("dem_count"),
                                CENSUS_BLOCKS.BOUNDARIES,
                                CENSUS_BLOCKS.CENTER_LAT,
                                CENSUS_BLOCKS.CENTER_LNG
                        )
                        .from(vc)
                        .leftJoin(CENSUS_BLOCKS)
                        .on(CENSUS_BLOCKS.GEOID.eq(field(name("voter_counts", "geoid"), String.class)))
                        .fetch(record -> {
                            JsonNode boundaries = null;
                            var jsonb = record.get(CENSUS_BLOCKS.BOUNDARIES);
                            if (jsonb != null) {
                                try {
                                    boundaries = objectMapper.readTree(jsonb.data());
                                } catch (Exception e) {
                                    throw new RuntimeException("Failed to parse boundary JSON", e);
                                }
                            }
                            return new CensusBlockBubbleDTO(
                                record.get("geoid", String.class),
                                record.get("rep_count", Integer.class),
                                record.get("dem_count", Integer.class),
                                boundaries,
                                record.get(CENSUS_BLOCKS.CENTER_LAT),
                                record.get(CENSUS_BLOCKS.CENTER_LNG)
                            );
                        });
    }
}

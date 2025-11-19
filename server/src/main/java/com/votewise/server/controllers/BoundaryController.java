package com.votewise.server.controllers;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.jooq.DSLContext;

import org.springframework.cache.annotation.Cacheable;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

import static com.votewise.jooq.Tables.JURISDICTIONS;
import static com.votewise.jooq.Tables.STATES;

@RestController
@RequestMapping("/Boundary")
public class BoundaryController {
    private final DSLContext dsl;
    private final ObjectMapper objectMapper;

    public BoundaryController(DSLContext dsl, ObjectMapper objectMapper) {
        this.dsl = dsl;
        this.objectMapper = objectMapper;
    }

    @GetMapping("/State")
    @Cacheable(value="Boundary/State")
    public List<JsonNode> getStateBoundaries() {
        var boundaries = this.dsl.select(STATES.BOUNDARIES)
            .from(STATES)
            .where(STATES.BOUNDARIES.isNotNull())
            .fetch(STATES.BOUNDARIES);

        return boundaries.stream()
            .map(jsonb -> {
                try {
                    return objectMapper.readTree(jsonb.data());
                } catch (Exception e) {
                    throw new RuntimeException("Failed to parse boundary JSON", e);
                }
            })
            .toList();
    }

    @GetMapping("/Jurisdiction")
    @Cacheable(value="Boundary/Jurisdiction", key="#stateAbbrs")
    public List<JsonNode> getJurisdictionBoundaries(@RequestParam("stateAbbrs") String stateAbbrs) {
        List<String> stateList = List.of(stateAbbrs.split(","));
        var boundaries = this.dsl.select(JURISDICTIONS.BOUNDARIES)
            .from(JURISDICTIONS)
            .where(JURISDICTIONS.BOUNDARIES.isNotNull()
                .and(JURISDICTIONS.STATE_ABBR.in(stateList)))
            .fetch(JURISDICTIONS.BOUNDARIES);

        return boundaries.stream()
            .map(jsonb -> {
                try {
                    return objectMapper.readTree(jsonb.data());
                } catch (Exception e) {
                    throw new RuntimeException("Failed to parse boundary JSON", e);
                }
            })
            .toList();
    }
}

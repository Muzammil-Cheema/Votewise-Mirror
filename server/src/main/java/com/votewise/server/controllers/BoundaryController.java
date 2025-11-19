package com.votewise.server.controllers;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.jooq.DSLContext;
import org.jooq.JSONB;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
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
    public List<JsonNode> getStateBoundaries() {
        var boundaries = this.dsl.select(STATES.BOUNDARIES)
            .from(STATES)
            .where(STATES.BOUNDARIES.isNotNull())
            .fetch(STATES.BOUNDARIES);

        return boundaries.stream()
            .map(jsonb -> objectMapper.readTree(jsonb.data()))
            .toList();
    }

    @GetMapping("/Jurisdiction")
    public List<JsonNode> getJurisdictionBoundaries() {
        var boundaries = this.dsl.select(JURISDICTIONS.BOUNDARIES)
            .from(JURISDICTIONS)
            .where(JURISDICTIONS.BOUNDARIES.isNotNull())
            .fetch(JURISDICTIONS.BOUNDARIES);

        return boundaries.stream()
            .map(jsonb -> objectMapper.readTree(jsonb.data()))
            .toList();
    }
}

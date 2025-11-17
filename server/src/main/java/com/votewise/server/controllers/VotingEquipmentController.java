package com.votewise.server.controllers;

import com.votewise.jooq.tables.pojos.Jurisdictions;
import com.votewise.jooq.tables.pojos.VotingEquipment;
import com.votewise.server.dto.VotingEquipmentDTO;

import org.jooq.DSLContext;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

import static com.votewise.jooq.Tables.JURISDICTIONS;
import static com.votewise.jooq.Tables.VOTING_EQUIPMENT;

@RestController
@RequestMapping("/VotingEquipment")
public class VotingEquipmentController {
    private final DSLContext dsl;

    public VotingEquipmentController(DSLContext dsl) {
        this.dsl = dsl;
    }

    @GetMapping("/State/{stateAbbr}")
    @Cacheable(value = "stateVotingEquipment", key="#stateAbbr")
    public List<VotingEquipmentDTO> getStateVotingEquipment(@PathVariable String stateAbbr) {
        return this.dsl.select(JURISDICTIONS.fields())
                .select(VOTING_EQUIPMENT.fields())
                .from(VOTING_EQUIPMENT)
                .join(JURISDICTIONS)
                    .on(JURISDICTIONS.FIPS_CODE.eq(VOTING_EQUIPMENT.FIPS_CODE)
                        .and(JURISDICTIONS.YEAR.eq(VOTING_EQUIPMENT.YEAR)))
                .where(JURISDICTIONS.STATE_ABBR.eq(stateAbbr))
                .fetch(record -> VotingEquipmentDTO.from(
                        record.into(JURISDICTIONS).into(Jurisdictions.class),
                        record.into(VOTING_EQUIPMENT).into(VotingEquipment.class)
                ));
    }
}

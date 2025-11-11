package com.votewise.server.controllers;

import com.votewise.jooq.tables.daos.VotingEquipmentDao;
import com.votewise.jooq.tables.pojos.VotingEquipment;

import org.jooq.DSLContext;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/VotingEquipment")
public class VotingEquipmentController {
    private final DSLContext dsl;
    private final VotingEquipmentDao votingEquipmentDao;

    public VotingEquipmentController(DSLContext dsl) {
        this.dsl = dsl;
        this.votingEquipmentDao = new VotingEquipmentDao(dsl.configuration());
    }

    @GetMapping("/State/{stateAbbr}")
    @Cacheable(value = "stateVotingEquipment", key="#stateAbbr")
    public List<VotingEquipment> getStateVotingEquipment(@PathVariable String stateAbbr) {
        return votingEquipmentDao.fetchByStateAbbr(stateAbbr);
    }
}

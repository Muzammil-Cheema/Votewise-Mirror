package com.votewise.server.controllers;

import com.votewise.jooq.tables.pojos.DropBoxStateComparison;
import com.votewise.jooq.tables.pojos.EarlyVotingStateComparison;
import com.votewise.jooq.tables.pojos.Jurisdictions;
import com.votewise.jooq.tables.pojos.VoterRegistrationStateComparison;
import com.votewise.server.dto.DropBoxStateComparisonDTO;
import com.votewise.server.dto.StateComparisonDTO;
import org.jooq.DSLContext;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

import static com.votewise.jooq.Tables.DROP_BOX_STATE_COMPARISON;
import static com.votewise.jooq.Tables.EARLY_VOTING_STATE_COMPARISON;
import static com.votewise.jooq.Tables.JURISDICTIONS;
import static com.votewise.jooq.Tables.VOTER_REGISTRATION_STATE_COMPARISON;

@RestController
@RequestMapping("/StateComparison")
public class ComparisonController {
    private final DSLContext dsl;

    public ComparisonController(DSLContext dsl) {
        this.dsl = dsl;
    }

    @GetMapping
    @Cacheable(value = "stateComparison", key = "#state1 + '_' + #state2")
    public StateComparisonDTO getComparisons(
            @RequestParam String state1,
            @RequestParam String state2
    ) {
        List<EarlyVotingStateComparison> earlyVoting = this.dsl
                .selectFrom(EARLY_VOTING_STATE_COMPARISON)
                .where(EARLY_VOTING_STATE_COMPARISON.STATE_ABBR.in(state1, state2))
                .fetchInto(EarlyVotingStateComparison.class);

        List<DropBoxStateComparisonDTO> dropBoxes = this.dsl
                .select(JURISDICTIONS.fields())
                .select(DROP_BOX_STATE_COMPARISON.fields())
                .from(DROP_BOX_STATE_COMPARISON)
                .join(JURISDICTIONS)
                    .on(JURISDICTIONS.FIPS_CODE.eq(DROP_BOX_STATE_COMPARISON.FIPS_CODE)
                        .and(JURISDICTIONS.YEAR.eq(DROP_BOX_STATE_COMPARISON.YEAR)))
                .where(JURISDICTIONS.STATE_ABBR.in(state1, state2))
                .fetch(record -> DropBoxStateComparisonDTO.from(
                        record.into(JURISDICTIONS).into(Jurisdictions.class),
                        record.into(DROP_BOX_STATE_COMPARISON).into(DropBoxStateComparison.class)
                ));

        List<VoterRegistrationStateComparison> voterRegistration = this.dsl
                .selectFrom(VOTER_REGISTRATION_STATE_COMPARISON)
                .where(VOTER_REGISTRATION_STATE_COMPARISON.STATE_ABBR.in(state1, state2))
                .fetchInto(VoterRegistrationStateComparison.class);

        return new StateComparisonDTO(earlyVoting, dropBoxes, voterRegistration);
    }
}

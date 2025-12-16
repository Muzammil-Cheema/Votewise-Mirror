package com.votewise.server.controllers;

import com.votewise.jooq.tables.pojos.DropBoxStateComparison;
import com.votewise.jooq.tables.pojos.EarlyVotingStateComparison;
import com.votewise.jooq.tables.pojos.FelonyVotingRights;
import com.votewise.jooq.tables.pojos.GeneralStateComparison;
import com.votewise.jooq.tables.pojos.Jurisdictions;
import com.votewise.jooq.tables.pojos.VoterRegistrationStateComparison;
import com.votewise.server.dto.DropBoxStateComparisonDTO;
import com.votewise.server.dto.GeneralStateComparisonDTO;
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
import static com.votewise.jooq.Tables.FELONY_VOTING_RIGHTS;
import static com.votewise.jooq.Tables.GENERAL_STATE_COMPARISON;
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
    @Cacheable(value = "stateComparison", key = "#state1 + '_' + #state2 + '_' + #state3")
    public StateComparisonDTO getComparisons(
            @RequestParam String state1,
            @RequestParam String state2,
            @RequestParam String state3  // new fallback state
    ) {
        // Early Voting (same as before: state1 + state2)
        List<EarlyVotingStateComparison> earlyVoting = this.dsl
                .selectFrom(EARLY_VOTING_STATE_COMPARISON)
                .where(EARLY_VOTING_STATE_COMPARISON.STATE_ABBR.in(state1, state2))
                .fetchInto(EarlyVotingStateComparison.class);

        // DropBox comparisons now use state1 + state3
        List<DropBoxStateComparisonDTO> dropBoxes = this.dsl
                .select(JURISDICTIONS.fields())
                .select(DROP_BOX_STATE_COMPARISON.fields())
                .from(DROP_BOX_STATE_COMPARISON)
                .join(JURISDICTIONS)
                .on(JURISDICTIONS.FIPS_CODE.eq(DROP_BOX_STATE_COMPARISON.FIPS_CODE)
                        .and(JURISDICTIONS.YEAR.eq(DROP_BOX_STATE_COMPARISON.YEAR)))
                .where(JURISDICTIONS.STATE_ABBR.in(state2, state3))
                .fetch(record -> DropBoxStateComparisonDTO.from(
                        record.into(JURISDICTIONS).into(Jurisdictions.class),
                        record.into(DROP_BOX_STATE_COMPARISON).into(DropBoxStateComparison.class)
                ));

        // Voter Registration (same as before: state1 + state2)
        List<VoterRegistrationStateComparison> voterRegistration = this.dsl
                .selectFrom(VOTER_REGISTRATION_STATE_COMPARISON)
                .where(VOTER_REGISTRATION_STATE_COMPARISON.STATE_ABBR.in(state1, state2))
                .fetchInto(VoterRegistrationStateComparison.class);

        // General comparison (same as before: state1 + state2)
        List<GeneralStateComparisonDTO> generalComparison = this.dsl
                .select(GENERAL_STATE_COMPARISON.fields())
                .select(FELONY_VOTING_RIGHTS.fields())
                .from(GENERAL_STATE_COMPARISON)
                .join(FELONY_VOTING_RIGHTS)
                .on(GENERAL_STATE_COMPARISON.STATE_ABBR.eq(FELONY_VOTING_RIGHTS.STATE_ABBR))
                .where(GENERAL_STATE_COMPARISON.STATE_ABBR.in(state1, state2))
                .fetch(record -> GeneralStateComparisonDTO.from(
                        record.into(GENERAL_STATE_COMPARISON).into(GeneralStateComparison.class),
                        record.into(FELONY_VOTING_RIGHTS).into(FelonyVotingRights.class)
                ));

        return new StateComparisonDTO(earlyVoting, dropBoxes, voterRegistration, generalComparison);
    }
}

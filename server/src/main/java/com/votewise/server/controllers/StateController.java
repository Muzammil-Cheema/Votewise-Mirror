package com.votewise.server.controllers;

import com.votewise.jooq.tables.pojos.ActiveVoters;
import com.votewise.jooq.tables.pojos.Jurisdictions;
import com.votewise.jooq.tables.pojos.MailBallotsRejected;
import com.votewise.jooq.tables.pojos.PollbookDeletions;
import com.votewise.jooq.tables.pojos.ProvisionalBallots;
import com.votewise.server.dto.ActiveVotersDTO;
import com.votewise.server.dto.MailBallotsRejectedDTO;
import com.votewise.server.dto.PollbookDeletionsDTO;
import com.votewise.server.dto.ProvisionalBallotDTO;
import org.jooq.DSLContext;

import org.springframework.cache.annotation.Cacheable;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.GetMapping;

import java.util.List;

import static com.votewise.jooq.Tables.ACTIVE_VOTERS;
import static com.votewise.jooq.Tables.JURISDICTIONS;
import static com.votewise.jooq.Tables.MAIL_BALLOTS_REJECTED;
import static com.votewise.jooq.Tables.POLLBOOK_DELETIONS;
import static com.votewise.jooq.Tables.PROVISIONAL_BALLOTS;
import static com.votewise.jooq.Tables.CVAP;
import static org.jooq.impl.DSL.sum;

@RestController
@RequestMapping("/State")
public class StateController {
    private final DSLContext dsl;

    public StateController(DSLContext dsl) {
        this.dsl = dsl;
    }

    @GetMapping("/{stateAbbr}/ProvisionalBallots")
    @Cacheable(value = "provisionalBallots", key="#stateAbbr")
    public List<ProvisionalBallotDTO> getProvisionalBallots(
            @PathVariable String stateAbbr
    ) {
        return this.dsl.select(JURISDICTIONS.fields())
                .select(PROVISIONAL_BALLOTS.fields())
                .from(PROVISIONAL_BALLOTS)
                .leftJoin(JURISDICTIONS)
                    .on(JURISDICTIONS.FIPS_CODE.eq(PROVISIONAL_BALLOTS.FIPS_CODE))
                    .and(JURISDICTIONS.YEAR.eq(PROVISIONAL_BALLOTS.YEAR))
                .where(JURISDICTIONS.STATE_ABBR.eq(stateAbbr))
                .fetch(record -> ProvisionalBallotDTO.from(
                        record.into(JURISDICTIONS).into(Jurisdictions.class),
                        record.into(PROVISIONAL_BALLOTS).into(ProvisionalBallots.class)
                ));
    }

    @GetMapping("/{stateAbbr}/ActiveVoters")
    @Cacheable(value = "activeVoters", key="#stateAbbr")
    public List<ActiveVotersDTO> getAllActiveVoters(
            @PathVariable String stateAbbr
    ) {
        return this.dsl.select(JURISDICTIONS.fields())
                .select(ACTIVE_VOTERS.fields())
                .from(ACTIVE_VOTERS)
                .join(JURISDICTIONS)
                    .on(JURISDICTIONS.FIPS_CODE.eq(ACTIVE_VOTERS.FIPS_CODE)
                            .and(JURISDICTIONS.YEAR.eq(ACTIVE_VOTERS.YEAR)))
                .where(JURISDICTIONS.STATE_ABBR.eq(stateAbbr))
                .fetch(record -> ActiveVotersDTO.from(
                        record.into(JURISDICTIONS).into(Jurisdictions.class),
                        record.into(ACTIVE_VOTERS).into(ActiveVoters.class)
                ));
    }

    @GetMapping("/{stateAbbr}/ActiveVoters/{year}")
    @Cacheable(value = "activeVotersByYear", key="#stateAbbr + '_' + #year")
    public List<ActiveVotersDTO> getActiveVotersByYear(
            @PathVariable String stateAbbr,
            @PathVariable Integer year
    ) {
        return this.dsl.select(JURISDICTIONS.fields())
                .select(ACTIVE_VOTERS.fields())
                .from(ACTIVE_VOTERS)
                .join(JURISDICTIONS)
                    .on(JURISDICTIONS.FIPS_CODE.eq(ACTIVE_VOTERS.FIPS_CODE)
                            .and(JURISDICTIONS.YEAR.eq(ACTIVE_VOTERS.YEAR)))
                .where(JURISDICTIONS.STATE_ABBR.eq(stateAbbr))
                .and(ACTIVE_VOTERS.YEAR.eq(year))
                .fetch(record -> ActiveVotersDTO.from(
                        record.into(JURISDICTIONS).into(Jurisdictions.class),
                        record.into(ACTIVE_VOTERS).into(ActiveVoters.class)
                ));
    }

    @GetMapping("/{stateAbbr}/PollbookDeletions")
    @Cacheable(value = "pollbookDeletions", key="#stateAbbr")
    public List<PollbookDeletionsDTO> getPollbookDeletions(
            @PathVariable String stateAbbr
    ) {
        return this.dsl.select(JURISDICTIONS.fields())
                .select(POLLBOOK_DELETIONS.fields())
                .from(POLLBOOK_DELETIONS)
                .join(JURISDICTIONS)
                    .on(JURISDICTIONS.FIPS_CODE.eq(POLLBOOK_DELETIONS.FIPS_CODE)
                        .and(JURISDICTIONS.YEAR.eq(POLLBOOK_DELETIONS.YEAR)))
                .where(JURISDICTIONS.STATE_ABBR.eq(stateAbbr))
                .fetch(record -> PollbookDeletionsDTO.from(
                        record.into(JURISDICTIONS).into(Jurisdictions.class),
                        record.into(POLLBOOK_DELETIONS).into(PollbookDeletions.class)
                ));
    }

    @GetMapping("/{stateAbbr}/MailBallotsRejected")
    @Cacheable(value = "mailBallotsRejected", key="#stateAbbr")
    public List<MailBallotsRejectedDTO> getMailBallotsRejected(
            @PathVariable String stateAbbr
    ) {
        return this.dsl.select(JURISDICTIONS.fields())
                .select(MAIL_BALLOTS_REJECTED.fields())
                .from(MAIL_BALLOTS_REJECTED)
                .join(JURISDICTIONS)
                    .on(JURISDICTIONS.FIPS_CODE.eq(MAIL_BALLOTS_REJECTED.FIPS_CODE)
                        .and(JURISDICTIONS.YEAR.eq(MAIL_BALLOTS_REJECTED.YEAR)))
                .where(JURISDICTIONS.STATE_ABBR.eq(stateAbbr))
                .fetch(record -> MailBallotsRejectedDTO.from(
                        record.into(JURISDICTIONS).into(Jurisdictions.class),
                        record.into(MAIL_BALLOTS_REJECTED).into(MailBallotsRejected.class)
                ));
    }

    @GetMapping("/{stateAbbr}/CVAPPercentage")
    @Cacheable(value = "cvapPercentage", key = "#stateAbbr")
    public double getCVAPPercentage(@PathVariable String stateAbbr) {
        var j = JURISDICTIONS;
        var c = CVAP;
        var av = ACTIVE_VOTERS;

        var record = this.dsl
            .select(
                sum(av.TOTAL_REGISTERED_VOTERS).as("total_registered_voters"),
                sum(c.CVAP_EST).as("total_cvap")
            )
            .from(j)
            .leftJoin(c)
            .on(j.FIPS_CODE.eq(c.FIPS_CODE))
            .and(j.YEAR.eq(c.YEAR))
            .and(c.CATEGORY_NUMBER.eq(1))
            .leftJoin(av)
            .on(j.FIPS_CODE.eq(av.FIPS_CODE))
            .and(j.YEAR.eq(av.YEAR))
            .where(j.STATE_ABBR.eq(stateAbbr))
            .and(j.YEAR.eq(2024))
            .and(j.BOUNDARIES.isNotNull())
            .fetchOne();

        if (record == null)
            return 0;

        Integer totalRegistered = record.get(0, Integer.class);
        Integer totalCvap       = record.get(1, Integer.class);

        if (totalRegistered == null || totalRegistered == 0)
            return 0;

        if (totalCvap == null || totalCvap == 0)
            return 0;

        return (double) totalRegistered / (double) totalCvap;
    }
}
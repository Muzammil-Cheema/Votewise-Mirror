package com.votewise.server.controllers;

import com.votewise.jooq.tables.daos.ProvisionalBallotsDao;
import com.votewise.jooq.tables.pojos.ProvisionalBallots;
import com.votewise.jooq.tables.daos.ActiveVotersDao;
import com.votewise.jooq.tables.pojos.ActiveVoters;
import com.votewise.jooq.tables.daos.PollbookDeletionsDao;
import com.votewise.jooq.tables.pojos.PollbookDeletions;
import com.votewise.jooq.tables.daos.MailBallotsRejectedDao;
import com.votewise.jooq.tables.pojos.MailBallotsRejected;

import org.jooq.DSLContext;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.GetMapping;

import java.util.List;

import static com.votewise.jooq.tables.ActiveVoters.ACTIVE_VOTERS;

@RestController
@RequestMapping("/State")
public class StateController {
    private final DSLContext dsl;
    private final ProvisionalBallotsDao provisionalBallotsDao;
    private final ActiveVotersDao activeVotersDao;
    private final PollbookDeletionsDao pollbookDeletionsDao;
    private final MailBallotsRejectedDao mailBallotsRejectedDao;

    public StateController(DSLContext dsl) {
        this.dsl = dsl;
        this.provisionalBallotsDao = new ProvisionalBallotsDao(dsl.configuration());
        this.activeVotersDao = new ActiveVotersDao(dsl.configuration());
        this.pollbookDeletionsDao = new PollbookDeletionsDao(dsl.configuration());
        this.mailBallotsRejectedDao = new MailBallotsRejectedDao(dsl.configuration());
    }

    @GetMapping("/{stateAbbr}/ProvisionalBallots")
    @Cacheable(value = "provisionalBallots", key="#stateAbbr")
    public List<ProvisionalBallots> getProvisionalBallots(
            @PathVariable String stateAbbr
    ) {
        return provisionalBallotsDao.fetchByStateAbbr(stateAbbr);
    }

    @GetMapping("/{stateAbbr}/ActiveVoters")
    @Cacheable(value = "activeVoters", key="#stateAbbr")
    public List<ActiveVoters> getAllActiveVoters(
            @PathVariable String stateAbbr
    ) {
        return activeVotersDao.fetchByStateAbbr(stateAbbr);
    }

    @GetMapping("/{stateAbbr}/ActiveVoters/{year}")
    @Cacheable(value = "activeVotersByYear", key="#stateAbbr + '_' + #year")
    public List<ActiveVoters> getActiveVotersByYear(
            @PathVariable String stateAbbr,
            @PathVariable Integer year
    ) {
        return dsl.selectFrom(ACTIVE_VOTERS)
                .where(ACTIVE_VOTERS.STATE_ABBR.eq(stateAbbr))
                .and(ACTIVE_VOTERS.YEAR.eq(year))
                .fetchInto(ActiveVoters.class);
    }

    @GetMapping("/{stateAbbr}/PollbookDeletions")
    @Cacheable(value = "pollbookDeletions", key="#stateAbbr")
    public List<PollbookDeletions> getPollbookDeletions(
            @PathVariable String stateAbbr
    ) {
        return pollbookDeletionsDao.fetchByStateAbbr(stateAbbr);
    }

    @GetMapping("/{stateAbbr}/MailBallotsRejected")
    @Cacheable(value = "mailBallotsRejected", key="#stateAbbr")
    public List<MailBallotsRejected> getMailBallotsRejected(
            @PathVariable String stateAbbr
    ) {
        return mailBallotsRejectedDao.fetchByStateAbbr(stateAbbr);
    }
}
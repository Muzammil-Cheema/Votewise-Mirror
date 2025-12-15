package com.votewise.server.dto;

import com.votewise.jooq.enums.FelonyVotingRightsEnum;
import com.votewise.jooq.tables.pojos.FelonyVotingRights;
import com.votewise.jooq.tables.pojos.GeneralStateComparison;

import java.math.BigDecimal;

public record GeneralStateComparisonDTO(
        String stateAbbr,
        BigDecimal mailVoterRate,
        BigDecimal dropBoxRate,
        FelonyVotingRightsEnum felonyVotingRights,
        Integer totalDisenfranchisedVoters
) {

    public static GeneralStateComparisonDTO from(
            GeneralStateComparison g,
            FelonyVotingRights f
    ) {
        return new GeneralStateComparisonDTO(
                g.getStateAbbr(),
                g.getMailVoterRate(),
                g.getDropBoxRate(),
                f.getFelonyVotingRights(),
                f.getTotalDisenfranchisedVoters()
        );
    }
}

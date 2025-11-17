package com.votewise.server.dto;

import com.votewise.jooq.tables.pojos.DropBoxStateComparison;
import com.votewise.jooq.tables.pojos.Jurisdictions;

import java.math.BigDecimal;

public record DropBoxStateComparisonDTO(
    String fipsCode,
    Integer year,
    String stateAbbr,
    String jurisdictionName,
    BigDecimal dropBoxVotingRate,
    BigDecimal republicanVotingRate
) {
    public static DropBoxStateComparisonDTO from(Jurisdictions j, DropBoxStateComparison db) {
        return new DropBoxStateComparisonDTO(
            j.getFipsCode(),
            j.getYear(),
            j.getStateAbbr(),
            j.getJurisdictionName(),
            db.getDropBoxVotingRate(),
            db.getRepublicanVotingRate()
        );
    }
}

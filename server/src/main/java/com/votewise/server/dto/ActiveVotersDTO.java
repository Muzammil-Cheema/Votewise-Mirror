package com.votewise.server.dto;

import com.votewise.jooq.tables.pojos.ActiveVoters;
import com.votewise.jooq.tables.pojos.Jurisdictions;

public record ActiveVotersDTO(
    String fipsCode,
    Integer year,
    String stateAbbr,
    String jurisdictionName,
    Integer totalRegisteredVoters,
    Integer totalActiveVoters,
    Integer totalInactiveVoters,
    Integer other
) {
    public static ActiveVotersDTO from(Jurisdictions j, ActiveVoters av) {
        return new ActiveVotersDTO(
            j.getFipsCode(),
            j.getYear(),
            j.getStateAbbr(),
            j.getJurisdictionName(),
            av.getTotalRegisteredVoters(),
            av.getTotalActiveVoters(),
            av.getTotalInactiveVoters(),
            av.getOther()
        );
    }
}

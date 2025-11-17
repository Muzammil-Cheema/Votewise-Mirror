package com.votewise.server.dto;

import com.votewise.jooq.tables.pojos.Jurisdictions;
import com.votewise.jooq.tables.pojos.PollbookDeletions;

public record PollbookDeletionsDTO(
    String fipsCode,
    Integer year,
    String stateAbbr,
    String jurisdictionName,
    Integer totalRemoved,
    Integer moved,
    Integer deceased,
    Integer felony,
    Integer failResponse,
    Integer incompetentToVote,
    Integer voterRequest,
    Integer duplicateRecords
) {
    public static PollbookDeletionsDTO from(Jurisdictions j, PollbookDeletions pd) {
        return new PollbookDeletionsDTO(
            j.getFipsCode(),
            j.getYear(),
            j.getStateAbbr(),
            j.getJurisdictionName(),
            pd.getTotalRemoved(),
            pd.getMoved(),
            pd.getDeceased(),
            pd.getFelony(),
            pd.getFailResponse(),
            pd.getIncompetentToVote(),
            pd.getVoterRequest(),
            pd.getDuplicateRecords()
        );
    }
}

package com.votewise.server.dto;

import com.votewise.jooq.tables.pojos.Jurisdictions;
import com.votewise.jooq.tables.pojos.ProvisionalBallots;

public record ProvisionalBallotDTO(
    String fipsCode,
    Integer year,
    String stateAbbr,
    String jurisdictionName,
    Integer totalCast,
    Integer fullyCounted,
    Integer partiallyCounted,
    Integer rejected,
    Integer other,
    Integer voterNotOnList,
    Integer voterLackedId,
    Integer electionOfficialChallengedEligibility,
    Integer anotherPersonChallengedEligibility,
    Integer voterNotResident,
    Integer voterRegistrationNotUpdated,
    Integer voterDidNotSurrenderMailBallot,
    Integer judgeExtendedVotingHours,
    Integer voterUsedSdr
) {
    public static ProvisionalBallotDTO from(Jurisdictions j, ProvisionalBallots pb) {
        return new ProvisionalBallotDTO(
            j.getFipsCode(),
            j.getYear(),
            j.getStateAbbr(),
            j.getJurisdictionName(),
            pb.getTotalCast(),
            pb.getFullyCounted(),
            pb.getPartiallyCounted(),
            pb.getRejected(),
            pb.getOther(),
            pb.getVoterNotOnList(),
            pb.getVoterLackedId(),
            pb.getElectionOfficialChallengedEligibility(),
            pb.getAnotherPersonChallengedEligibility(),
            pb.getVoterNotResident(),
            pb.getVoterRegistrationNotUpdated(),
            pb.getVoterDidNotSurrenderMailBallot(),
            pb.getJudgeExtendedVotingHours(),
            pb.getVoterUsedSdr()
        );
    }
}

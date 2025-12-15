package com.votewise.server.dto;

import com.votewise.jooq.tables.pojos.EarlyVotingStateComparison;
import com.votewise.jooq.tables.pojos.VoterRegistrationStateComparison;

import java.util.List;

public record StateComparisonDTO(
    List<EarlyVotingStateComparison> earlyVotingData,
    List<DropBoxStateComparisonDTO> dropBoxData,
    List<VoterRegistrationStateComparison> voterRegistration,
    List<GeneralStateComparisonDTO> generalComparison
) {}

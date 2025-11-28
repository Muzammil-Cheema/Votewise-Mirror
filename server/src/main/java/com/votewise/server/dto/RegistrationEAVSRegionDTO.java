package com.votewise.server.dto;

public record RegistrationEAVSRegionDTO(
    String fipsCode,
    String jurisdictionName,
    Integer totalVoters,
    Integer repCount,
    Integer demCount,
    Integer npaCount
) { }

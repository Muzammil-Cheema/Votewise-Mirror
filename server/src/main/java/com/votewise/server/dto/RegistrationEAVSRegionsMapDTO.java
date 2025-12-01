package com.votewise.server.dto;

public record RegistrationEAVSRegionsMapDTO(
    String fipsCode,
    String jurisdictionName,
    Integer registeredVoters,
    Integer cvapEst,
    Double ratio
) { }

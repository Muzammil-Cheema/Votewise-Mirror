package com.votewise.server.dto;

public record RegisteredVoterDTO(
    Integer id,
    String lastName,
    String suffix,
    String firstName,
    String middleName,
    String partyAffiliation
) { }

package com.votewise.server.dto;

import java.util.Map;

public record VoterRegistrationSummaryDTO (
    Integer registeredTotal,
    Map<String, Integer> registeredParties
) { }

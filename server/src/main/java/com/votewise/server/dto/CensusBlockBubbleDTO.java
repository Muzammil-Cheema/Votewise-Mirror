package com.votewise.server.dto;

import com.fasterxml.jackson.databind.JsonNode;

public record CensusBlockBubbleDTO(
    String geoid,
    Integer repCount,
    Integer demCount,
    JsonNode boundaries,
    Double centerLat,
    Double centerLng
) { }

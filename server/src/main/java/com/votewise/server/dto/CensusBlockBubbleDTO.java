package com.votewise.server.dto;

public record CensusBlockBubbleDTO(
    String geoid,
    Integer repCount,
    Integer demCount,
    Double centerLat,
    Double centerLng
) { }

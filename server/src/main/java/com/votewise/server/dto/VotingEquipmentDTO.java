package com.votewise.server.dto;

import com.votewise.jooq.tables.pojos.Jurisdictions;
import com.votewise.jooq.tables.pojos.VotingEquipment;

public record VotingEquipmentDTO(
    Integer id,
    String fipsCode,
    Integer year,
    String stateAbbr,
    String jurisdictionName,
    String type,
    String makeAndModel,
    Integer quantity
) {
    public static VotingEquipmentDTO from(Jurisdictions j, VotingEquipment ve) {
        return new VotingEquipmentDTO(
            ve.getId(),
            j.getFipsCode(),
            j.getYear(),
            j.getStateAbbr(),
            j.getJurisdictionName(),
            ve.getType(),
            ve.getMakeAndModel(),
            ve.getQuantity()
        );
    }
}

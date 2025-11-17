package com.votewise.server.dto;

import com.votewise.jooq.tables.pojos.Jurisdictions;
import com.votewise.jooq.tables.pojos.MailBallotsRejected;

public record MailBallotsRejectedDTO(
    String fipsCode,
    Integer year,
    String stateAbbr,
    String jurisdictionName,
    Integer totalCounted,
    Integer totalRejected,
    Integer late,
    Integer missingVoterSignature,
    Integer missingWitnessSignature,
    Integer nonMatchingVoterSignature,
    Integer unofficialEnvelope,
    Integer ballotMissingFromEnvelope,
    Integer noSecrecyEnvelope,
    Integer multipleBallotsInOneEnvelope,
    Integer envelopeNotSealed,
    Integer noPostmark,
    Integer noResidentAddressOnEnvelope,
    Integer voterDeceased,
    Integer voterAlreadyVoted,
    Integer missingDocumentation,
    Integer voterNotEligible,
    Integer noBallotApplication
) {
    public static MailBallotsRejectedDTO from(Jurisdictions j, MailBallotsRejected mbr) {
        return new MailBallotsRejectedDTO(
            j.getFipsCode(),
            j.getYear(),
            j.getStateAbbr(),
            j.getJurisdictionName(),
            mbr.getTotalCounted(),
            mbr.getTotalRejected(),
            mbr.getLate(),
            mbr.getMissingVoterSignature(),
            mbr.getMissingWitnessSignature(),
            mbr.getNonMatchingVoterSignature(),
            mbr.getUnofficialEnvelope(),
            mbr.getBallotMissingFromEnvelope(),
            mbr.getNoSecrecyEnvelope(),
            mbr.getMultipleBallotsInOneEnvelope(),
            mbr.getEnvelopeNotSealed(),
            mbr.getNoPostmark(),
            mbr.getNoResidentAddressOnEnvelope(),
            mbr.getVoterDeceased(),
            mbr.getVoterAlreadyVoted(),
            mbr.getMissingDocumentation(),
            mbr.getVoterNotEligible(),
            mbr.getNoBallotApplication()
        );
    }
}

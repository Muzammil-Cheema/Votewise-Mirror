package com.votewise.server.repositories;

import com.votewise.server.models.MailBallotsRejected;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MailBallotsRejectedRepository extends JpaRepository<MailBallotsRejected, Integer> {
    List<MailBallotsRejected> findByStateAbbr(String state_abbr);
}

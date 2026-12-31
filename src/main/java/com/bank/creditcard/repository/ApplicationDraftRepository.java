package com.bank.creditcard.repository;

import com.bank.creditcard.entity.ApplicationDraft;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ApplicationDraftRepository extends JpaRepository<ApplicationDraft, String> {
}

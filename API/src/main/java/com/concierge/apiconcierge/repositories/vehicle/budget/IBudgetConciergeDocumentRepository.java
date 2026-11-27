package com.concierge.apiconcierge.repositories.vehicle.budget;

import com.concierge.apiconcierge.models.vehicle.budget.BudgetConciergeDocument;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface IBudgetConciergeDocumentRepository extends JpaRepository<BudgetConciergeDocument, Integer> {

    List<BudgetConciergeDocument> findByCompanyIdAndResaleIdAndBudgetId(Integer companyId, Integer resaleId, Integer budgetId);

    Optional<BudgetConciergeDocument> findByCompanyIdAndResaleIdAndBudgetIdAndId(Integer companyId, Integer resaleId, Integer budgetId, Integer id);

    Optional<BudgetConciergeDocument> findByShareTokenHash(String hash);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select d from BudgetConciergeDocument d where d.shareTokenHash=:hash")
    Optional<BudgetConciergeDocument> lockForApproval(@Param("hash") String hash);

    interface ApprovalScope {
        Integer getCompanyId();

        Integer getResaleId();

        Integer getBudgetId();
    }

    @Query("select d.companyId as companyId,d.resaleId as resaleId,d.budgetId as budgetId from BudgetConciergeDocument d where d.shareTokenHash=:hash")
    Optional<ApprovalScope> shareScope(@Param("hash") String hash);

    boolean existsByBudgetId(Integer budgetId);
}

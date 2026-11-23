package com.concierge.apiconcierge.repositories.crm.visit;

import com.concierge.apiconcierge.models.crm.visit.CrmVisit;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ICrmVisitRepository extends JpaRepository<CrmVisit, Integer> {

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select v from CrmVisit v where v.companyId = :companyId and v.resaleId = :resaleId and v.id = :id")
    CrmVisit findForCompletion(@Param("companyId") Integer companyId, @Param("resaleId") Integer resaleId, @Param("id") Integer id);

    List<CrmVisit> findByCompanyIdAndResaleId(Integer companyId, Integer resaleId);

    List<CrmVisit> findByCompanyIdAndResaleIdAndSalespersonId(Integer companyId, Integer resaleId, Integer salespersonId);

    CrmVisit findByCompanyIdAndResaleIdAndId(Integer companyId, Integer resaleId, Integer id);
}

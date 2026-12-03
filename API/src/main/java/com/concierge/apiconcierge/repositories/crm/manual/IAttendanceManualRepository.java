package com.concierge.apiconcierge.repositories.crm.manual;

import com.concierge.apiconcierge.models.crm.manual.CrmAttendanceManual;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;

import java.util.List;
import java.util.Optional;

public interface IAttendanceManualRepository extends JpaRepository<CrmAttendanceManual, Integer> {


    List<CrmAttendanceManual> findAllByCompanyIdAndResaleIdOrderByIdDesc(Integer companyId, Integer resaleId);

    CrmAttendanceManual findByCompanyIdAndResaleIdAndId(Integer companyId, Integer resaleId, Integer id);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<CrmAttendanceManual> findOneByCompanyIdAndResaleIdAndId(Integer companyId, Integer resaleId, Integer id);
}

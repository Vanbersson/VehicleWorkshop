package com.concierge.apiconcierge.repositories.crm.attendance;

import com.concierge.apiconcierge.models.crm.attendance.AttendanceStatus;
import com.concierge.apiconcierge.models.crm.attendance.CrmAttendance;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface ICustomerAttendanceRepository extends JpaRepository<CrmAttendance, Integer> {
    @Query("select a from CrmAttendance a where a.companyId = :companyId and a.resaleId = :resaleId and (:salespersonId is null or a.salespersonId = :salespersonId) and ((:cancelled = true and a.status = :cancelledStatus) or (:cancelled = false and a.status <> :cancelledStatus)) and (:attendanceId is null or a.id = :attendanceId) and (:clientName = '' or locate(lower(:clientName), lower(a.clientName)) > 0) and (:salespersonName = '' or locate(lower(:salespersonName), lower(a.salespersonName)) > 0) order by a.dateCreated desc")
    List<CrmAttendance> search(@Param("companyId") Integer companyId,
                               @Param("resaleId") Integer resaleId,
                               @Param("salespersonId") Integer salespersonId,
                               @Param("cancelledStatus") AttendanceStatus cancelledStatus,
                               @Param("cancelled") boolean cancelled,
                               @Param("attendanceId") Integer attendanceId,
                               @Param("clientName") String clientName,
                               @Param("salespersonName") String salespersonName);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select a from CrmAttendance a where a.companyId = :companyId and a.resaleId = :resaleId and a.id = :id")
    CrmAttendance findForQuote(@Param("companyId") Integer companyId, @Param("resaleId") Integer resaleId, @Param("id") Integer id);

    Optional<CrmAttendance> findByVisitId(Integer visitId);

    Optional<CrmAttendance> findByCompanyIdAndResaleIdAndId(Integer companyId, Integer resaleId, Integer id);

    List<CrmAttendance> findByCompanyIdAndResaleIdOrderByDateCreatedDesc(Integer companyId, Integer resaleId);
}

package com.concierge.apiconcierge.services.crm.visit;

import com.concierge.apiconcierge.dtos.crm.agenda.SalespersonVisitAgendaNewDto;
import com.concierge.apiconcierge.dtos.crm.agenda.SalespersonVisitAgendaResponseDto;
import com.concierge.apiconcierge.dtos.crm.agenda.SalespersonVisitAgendaUpdateDto;
import com.concierge.apiconcierge.dtos.crm.attendance.AttendanceResponseDto;
import com.concierge.apiconcierge.dtos.crm.visit.CrmVisitReportDto;
import com.concierge.apiconcierge.dtos.crm.visit.CrmVisitResponseDto;
import com.concierge.apiconcierge.dtos.crm.visit.VisitSalespersonOptionDto;
import com.concierge.apiconcierge.dtos.crm.visit.VisitfiltersReportDto;
import com.concierge.apiconcierge.models.crm.visit.CrmVisit;
import com.concierge.apiconcierge.models.message.MessageResponse;

import java.util.List;

public interface ICrmVisitService {

    List<VisitSalespersonOptionDto> creation(boolean agenda, String emailUser);

    CrmVisit registerNew(CrmVisit v, String emailUser);

    CrmVisit registerUpdate(CrmVisit v, String emailUser);

    AttendanceResponseDto generateAttendance(Integer id, String emailUser);

    CrmVisit filterVisit(Integer id, String emailUser);

    MessageResponse agendaNew(SalespersonVisitAgendaNewDto v, String emailUser);

    MessageResponse agendaUpdate(SalespersonVisitAgendaUpdateDto v, String emailUser);

    List<CrmVisitResponseDto> listAll(String emailUser);

    List<CrmVisitReportDto> report(VisitfiltersReportDto data,String emailUser);

    List<SalespersonVisitAgendaResponseDto> listAllAgenda(String day, String emailUser);

    List<SalespersonVisitAgendaResponseDto> listOverdueAgenda(String emailUser);


}

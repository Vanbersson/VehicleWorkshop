package com.concierge.apiconcierge.dtos.crm.attendance;
import com.concierge.apiconcierge.models.crm.visit.CrmVisit;
public record AttendanceDetailDto(AttendanceResponseDto attendance, CrmVisit visit) {}

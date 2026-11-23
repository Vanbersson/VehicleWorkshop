package com.concierge.apiconcierge.dtos.crm.visit;

import com.concierge.apiconcierge.models.crm.visit.StatusVisitEnum;

import java.util.Date;

public record CrmVisitResponseDto(
        Integer id,
        String salespersonName,
        StatusVisitEnum status,
        Date dateRegister,
        Date dateVisit,
        Date agendaDate,
        String clientName) {
}

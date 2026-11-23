package com.concierge.apiconcierge.dtos.crm.visit;

import com.concierge.apiconcierge.models.crm.visit.StatusVisitEnum;

import java.util.Date;

public record CrmVisitReportDto(
        Integer id,
        Integer clientId,
        String clientName,
        String salespersonName,
        StatusVisitEnum status,
        Date dateVisit) {
}

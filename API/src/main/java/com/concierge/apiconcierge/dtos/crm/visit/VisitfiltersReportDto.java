package com.concierge.apiconcierge.dtos.crm.visit;

import com.concierge.apiconcierge.models.crm.visit.StatusVisitEnum;

import java.util.Date;

public record VisitfiltersReportDto(
        Integer companyId,
        Integer resaleId,
        Integer id,
        Integer clientId,
        String clientName,
        Date dateVisitEnd,
        Date dateVisitStart,
        Integer salespersonId,
        StatusVisitEnum status
) {
}

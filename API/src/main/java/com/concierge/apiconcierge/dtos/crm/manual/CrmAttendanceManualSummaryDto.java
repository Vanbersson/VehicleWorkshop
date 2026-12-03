package com.concierge.apiconcierge.dtos.crm.manual;

import com.concierge.apiconcierge.models.crm.manual.StatusManualEnum;

import java.math.BigDecimal;

public record CrmAttendanceManualSummaryDto(Integer id, StatusManualEnum status, String clientName, String sellerName,
                                         String product, BigDecimal total, Integer clientId, String date) {
}

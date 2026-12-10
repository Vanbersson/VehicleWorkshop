package com.concierge.apiconcierge.dtos.clientcompany.client;

import com.concierge.apiconcierge.models.enums.StatusEnableDisable;

public record ClientCompanySummaryDto(
        Integer id,
        StatusEnableDisable status,
        String name,
        String fantasia,
        String cnpj,
        String cpf) {
}

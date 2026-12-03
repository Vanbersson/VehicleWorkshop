package com.concierge.apiconcierge.dtos.crm.manual;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.databind.JsonNode;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

@JsonIgnoreProperties("total")
public record CrmAttendanceManualNewDto(
        @NotNull(message = "Cliente obrigatório.") @Positive Integer clientId,
        @NotNull(message = "Vendedor obrigatório.") @Positive Integer salespersonId,
        @NotNull(message = "Dados do pedido obrigatórios.") @JsonAlias("date") JsonNode orderData) {
}

package com.concierge.apiconcierge.dtos.crm.manual;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

public record CrmAttendanceManualCancelDto(
        @NotNull(message = "Código obrigatório")
        @Positive Integer id,
        @NotBlank(message = "Motivo obrigatório")
        @Size(max = 2000) String cancellationReason
) {
}

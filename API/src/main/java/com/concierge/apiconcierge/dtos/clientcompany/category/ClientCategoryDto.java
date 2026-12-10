package com.concierge.apiconcierge.dtos.clientcompany.category;

import com.concierge.apiconcierge.models.enums.StatusEnableDisable;

public record ClientCategoryDto(
        Integer companyId,
        Integer resaleId,
        Integer id,
        StatusEnableDisable status,
        String description
) {
}

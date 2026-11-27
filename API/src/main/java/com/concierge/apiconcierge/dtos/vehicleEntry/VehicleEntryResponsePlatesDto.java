package com.concierge.apiconcierge.dtos.vehicleEntry;

import com.concierge.apiconcierge.models.enums.YesNot;

public record VehicleEntryResponsePlatesDto(
        Integer id,
        String vehiclePlate,
        String modelDescription,
        Integer clientCompanyId,
        String clientCompanyName,
        Integer salespersonId,
        String salespersonName,
        Integer salespersonUserId,
        YesNot vehicleServiceOrder) {
}

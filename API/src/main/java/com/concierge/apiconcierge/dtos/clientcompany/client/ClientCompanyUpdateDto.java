package com.concierge.apiconcierge.dtos.clientcompany.client;

import com.concierge.apiconcierge.models.clientcompany.CliFor;
import com.concierge.apiconcierge.models.clientcompany.FisJur;
import com.concierge.apiconcierge.models.enums.StatusEnableDisable;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.util.Date;

public record ClientCompanyUpdateDto(

        @NotNull(message = "Código obrigatório.")
        Integer id,
        @NotNull(message = "Status obrigatório.")
        StatusEnableDisable status,
        @NotBlank(message = "Nome obrigatório.")
        String name,
        String fantasia,
        @NotNull(message = "Categoria obrigatório.")
        Integer categoryId,
        @NotNull(message = "cliente/Fornecedor obrigatório.")
        CliFor clifor,
        @NotNull(message = "Tipo de pessoa obrigatório.")
        FisJur fisjur,
        String cnpj,
        String ie,
        String im,
        String cpf,
        String rg,
        String rgExpedidor,
        Date dateBirth,
        String emailHome,
        String emailWork,
        String dddCellphone,
        String cellphone,
        String dddPhone,
        String phone,
        Integer regionId,
        @NotBlank(message = "CEP obrigatório.")
        String zipCode,
        @NotBlank(message = "UF obrigatório.")
        String state,
        @NotBlank(message = "Cidade obrigatório.")
        String city,
        @NotBlank(message = "Bairro obrigatório.")
        String neighborhood,
        @NotBlank(message = "Logradouro obrigatório.")
        String address,
        String addressNumber,
        String addressComplement,
        String contactName,
        String contactEmail,
        String contactDDDPhone,
        String contactPhone,
        String contactDDDCellphone,
        String contactCellphone
) {
}

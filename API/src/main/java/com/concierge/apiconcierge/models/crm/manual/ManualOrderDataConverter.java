package com.concierge.apiconcierge.models.crm.manual;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

/** Binds JSON as text so MySQL and MariaDB can both validate it in the JSON column. */
@Converter
public class ManualOrderDataConverter implements AttributeConverter<JsonNode, String> {
    private static final ObjectMapper MAPPER = new ObjectMapper();

    @Override
    public String convertToDatabaseColumn(JsonNode data) {
        return data == null ? null : data.toString();
    }

    @Override
    public JsonNode convertToEntityAttribute(String data) {
        if (data == null) return null;
        try {
            return MAPPER.readTree(data);
        } catch (JsonProcessingException exception) {
            throw new IllegalArgumentException("Dados do pedido manual armazenados com JSON inválido.", exception);
        }
    }
}

package com.concierge.apiconcierge.models.crm.manual;

import com.fasterxml.jackson.databind.JsonNode;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Getter
@Setter
@Entity
@Table(name = "tb_crm_attendance_manual")
public class CrmAttendanceManual {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(name = "company_id", nullable = false)
    private Integer companyId;

    @Column(name = "resale_id", nullable = false)
    private Integer resaleId;

    // Persisted as 0=open, 1=close, 2=cancelled.
    @Enumerated(EnumType.ORDINAL)
    @Column(nullable = false)
    private StatusManualEnum status = StatusManualEnum.OPEN;

    @Column(name = "created_by_id", nullable = false)
    private Integer createdById;

    @Column(name = "created_by_name", length = 100, nullable = false)
    private String createdByName;

    @Column(name = "client_id", nullable = false)
    private Integer clientId;

    @Column(name = "salesperson_id", nullable = false)
    private Integer salespersonId;

    @Column(nullable = false, precision = 11, scale = 2)
    private BigDecimal total;

    @Convert(converter = ManualOrderDataConverter.class)
    @Column(name = "order_data", columnDefinition = "json")
    private JsonNode orderData;

    @Column(name = "cancellation_reason", length = 2000)
    private String cancellationReason;

    @Column(name = "cancelled_at")
    private LocalDateTime cancelledAt;

    @Column(name = "cancelled_by_id")
    private Integer cancelledById;

    @Column(name = "cancelled_by_name", length = 255)
    private String cancelledByName;


}

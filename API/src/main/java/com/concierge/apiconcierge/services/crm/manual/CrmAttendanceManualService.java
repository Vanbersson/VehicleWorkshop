package com.concierge.apiconcierge.services.crm.manual;

import com.concierge.apiconcierge.dtos.crm.manual.*;
import com.concierge.apiconcierge.exceptions.BusinessException;
import com.concierge.apiconcierge.exceptions.ResourcesNotFoundException;
import com.concierge.apiconcierge.models.clientcompany.ClientCompany;
import com.concierge.apiconcierge.models.crm.manual.CrmAttendanceManual;
import com.concierge.apiconcierge.models.crm.manual.StatusManualEnum;
import com.concierge.apiconcierge.models.enums.StatusEnableDisable;
import com.concierge.apiconcierge.models.permission.PermissionUser;
import com.concierge.apiconcierge.models.salesperson.Salesperson;
import com.concierge.apiconcierge.models.user.User;
import com.concierge.apiconcierge.models.user.UserRoleEnum;
import com.concierge.apiconcierge.repositories.clientcompany.IClientCompanyRepository;
import com.concierge.apiconcierge.repositories.crm.manual.IAttendanceManualRepository;
import com.concierge.apiconcierge.repositories.permission.IPermissionUserRepository;
import com.concierge.apiconcierge.repositories.salesperson.ISalespersonRepository;
import com.concierge.apiconcierge.repositories.user.IUserRepository;
import com.concierge.apiconcierge.services.crm.attendance.CustomerAttendanceService;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Objects;

import static com.concierge.apiconcierge.util.ConstantsPermission.CREATE_MANUAL_ALL_SALESPERSON;
import static com.concierge.apiconcierge.util.ConstantsPermission.LIST_MANUAL_ALL_SALESPERSON;

@Service
public class CrmAttendanceManualService implements ICrmAttendanceManualService {
    private final IAttendanceManualRepository repository;
    private final IClientCompanyRepository clients;
    private final CustomerAttendanceService attendanceService;
    private final ObjectMapper mapper;
    private final IPermissionUserRepository permissionUser;
    private final ISalespersonRepository salespersonRepository;

    public CrmAttendanceManualService(IAttendanceManualRepository repository,
                                      IClientCompanyRepository clients,
                                      CustomerAttendanceService attendanceService,
                                      ObjectMapper mapper,
                                      IPermissionUserRepository permissionUser,
                                      ISalespersonRepository salespersonRepository) {
        this.repository = repository;
        this.clients = clients;
        this.attendanceService = attendanceService;
        this.mapper = mapper;
        this.permissionUser = permissionUser;
        this.salespersonRepository = salespersonRepository;
    }

    @Override
    @Transactional
    public CrmAttendanceManual saveNew(CrmAttendanceManualNewDto request, User userAuth) {
        User user = requireUser(userAuth);
        var order = new CrmAttendanceManual();
        order.setCompanyId(user.getCompanyId());
        order.setResaleId(user.getResaleId());
        order.setCreatedById(user.getId());
        order.setCreatedByName(user.getName());
        applyData(order, request.clientId(), request.salespersonId(), request.orderData(), user);
        return repository.save(order);
    }

    @Override
    @Transactional
    public CrmAttendanceManual saveUpdate(CrmAttendanceManualUpdateDto request, User userAuth) {
        User user = requireUser(userAuth);
        CrmAttendanceManual order = findOpenForUpdate(request.id(), user);
        applyData(order, request.clientId(), request.salespersonId(), request.orderData(), user);
        return repository.save(order);
    }

    @Override
    @Transactional(readOnly = true)
    public CrmAttendanceManual filterId(Integer id, User userAuth) {
        User user = requireUser(userAuth);
        var order = repository.findByCompanyIdAndResaleIdAndId(user.getCompanyId(), user.getResaleId(), id);
        if (order == null) throw notFound();
        return order;
    }

    @Override
    @Transactional(readOnly = true)
    public List<CrmAttendanceManualSummaryDto> all(User userAuth) {
        User user = requireUser(userAuth);

        //Permissão para listar pedidos de todos os vendedores
        PermissionUser permission = this.permissionUser.findPermissionId(user.getCompanyId(), user.getResaleId(), user.getId(), LIST_MANUAL_ALL_SALESPERSON);
        //Buscar o cadastro do vendedor
        Salesperson salespersonResult = this.salespersonRepository.findByCompanyIdAndResaleIdAndUserId(user.getCompanyId(), user.getResaleId(), user.getId());

        if (salespersonResult != null) {
            if (salespersonResult.getStatus() == StatusEnableDisable.Desabilitado) {
                throw new BusinessException("Vendedor Bloqueado.");
            }
            if (permission == null) {
                //Não tem a permissão
                return repository.findAllByCompanyIdAndResaleIdOrderByIdDesc(user.getCompanyId(), user.getResaleId())
                        .stream()
                        .filter(order -> order.getSalespersonId() == salespersonResult.getId())
                        .map(order -> {
                            JsonNode data = order.getOrderData();
                            return new CrmAttendanceManualSummaryDto(order.getId(), order.getStatus(), text(data, "client"),
                                    text(data, "seller"), text(data, "product"), order.getTotal(), order.getClientId(), text(data, "date"));
                        }).toList();
            } else {
                //Tem a permissão
                return repository.findAllByCompanyIdAndResaleIdOrderByIdDesc(user.getCompanyId(), user.getResaleId())
                        .stream()
                        .map(order -> {
                            JsonNode data = order.getOrderData();
                            return new CrmAttendanceManualSummaryDto(order.getId(), order.getStatus(), text(data, "client"),
                                    text(data, "seller"), text(data, "product"), order.getTotal(), order.getClientId(), text(data, "date"));
                        }).toList();
            }
        } else {
            if (user.getRoleFunc() == UserRoleEnum.ADMIN || permission != null) {
                return repository.findAllByCompanyIdAndResaleIdOrderByIdDesc(user.getCompanyId(), user.getResaleId())
                        .stream()
                        .map(order -> {
                            JsonNode data = order.getOrderData();
                            return new CrmAttendanceManualSummaryDto(order.getId(), order.getStatus(), text(data, "client"),
                                    text(data, "seller"), text(data, "product"), order.getTotal(), order.getClientId(), text(data, "date"));
                        }).toList();
            }

        }
        return List.of();
    }

    @Override
    @Transactional
    public String cancel(CrmAttendanceManualCancelDto request, User userAuth) {
        User user = requireUser(userAuth);
        CrmAttendanceManual order = findOpenForUpdate(request.id(), user);
        order.setStatus(StatusManualEnum.CANCELLED);
        order.setCancellationReason(request.cancellationReason().trim());
        order.setCancelledAt(LocalDateTime.now());
        order.setCancelledById(user.getId());
        order.setCancelledByName(user.getName());
        repository.save(order);
        return "Cancelado com sucesso";
    }

    private User requireUser(User user) {
        if (user == null || user.getStatus() != StatusEnableDisable.Habilitado || user.getCompanyId() == null
                || user.getResaleId() == null || user.getId() == null || user.getName() == null) {
            throw new BusinessException("Usuário bloqueado ou indisponível.");
        }
        return user;
    }

    private CrmAttendanceManual findOpenForUpdate(Integer id, User user) {
        var order = repository.findOneByCompanyIdAndResaleIdAndId(user.getCompanyId(), user.getResaleId(), id)
                .orElseThrow(CrmAttendanceManualService::notFound);
        if (order.getStatus() != StatusManualEnum.OPEN) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Este pedido não está mais aberto.");
        }
        return order;
    }

    private static ResourcesNotFoundException notFound() {
        return new ResourcesNotFoundException("Pedido manual não encontrado.");
    }

    private void applyData(CrmAttendanceManual order, Integer clientId, Integer salespersonId, JsonNode data, User user) {
        ObjectNode values = parseOrderData(data);

        ClientCompany client = this.clients.findById(clientId)
                .orElseThrow(
                        () -> new ResourcesNotFoundException("cliente não encontrado.")
                );

        if (client == null || client.getStatus() != StatusEnableDisable.Habilitado) {
            throw invalid("Cliente indisponível para esta revenda.");
        }
        var seller = attendanceService.creationSalespersons(user.getEmail()).stream()
                .filter(person -> Objects.equals(person.id(), salespersonId))
                .findFirst()
                .orElseThrow(() -> invalid("Vendedor indisponível para este pedido."));
        values.put("client", client.getName());
        values.put("seller", seller.name());
        values.remove(List.of("contract", "clientId", "salespersonId", "total"));
        order.setTotal(calculateTotal(values));
        order.setClientId(clientId);
        order.setSalespersonId(salespersonId);
        order.setOrderData(values);
    }

    private ObjectNode parseOrderData(JsonNode data) {
        if (data != null && data.isTextual()) {
            try {
                data = mapper.readTree(data.textValue());
            } catch (JsonProcessingException exception) {
                throw invalid("Dados do pedido inválidos.");
            }
        }
        if (!(data instanceof ObjectNode values)) throw invalid("Dados do pedido inválidos.");
        return values.deepCopy();
    }

    private static BigDecimal calculateTotal(ObjectNode data) {
        for (String key : List.of("client", "seller", "product", "date")) {
            String value = text(data, key);
            if (value == null || value.isBlank())
                throw invalid("Preencha cliente, responsável pelas vendas, produto e data.");
        }
        for (JsonNode value : data) {
            if (!value.isNull() && !value.isTextual() && (!value.isNumber() || !Double.isFinite(value.doubleValue()) || value.doubleValue() < 0)) {
                throw invalid("Os campos do pedido devem conter texto ou valores não negativos.");
            }
        }
        BigDecimal subtotal = amount(data, "quantity").multiply(amount(data, "unitPrice")).setScale(2, RoundingMode.HALF_UP);
        BigDecimal discount = amount(data, "discount");
        if (discount.compareTo(subtotal) > 0) throw invalid("O desconto ultrapassa o valor do produto.");
        BigDecimal product = subtotal.subtract(discount.setScale(2, RoundingMode.HALF_UP));
        BigDecimal tires = amount(data, "tire1Quantity").multiply(amount(data, "tire1Price"))
                .add(amount(data, "tire2Quantity").multiply(amount(data, "tire2Price"))).setScale(2, RoundingMode.HALF_UP);
        BigDecimal total = product.add(tires);
        if (total.precision() > 11) throw invalid("O total do pedido excede o limite permitido.");
        return total;
    }

    private static BigDecimal amount(JsonNode data, String key) {
        JsonNode value = data.path(key);
        if (value.isNull() || value.isMissingNode()) return BigDecimal.ZERO;
        if (!value.isNumber()) throw invalid("Informe valores numéricos para os valores e quantidades do pedido.");
        return BigDecimal.valueOf(value.doubleValue());
    }

    private static String text(JsonNode data, String key) {
        return data == null ? null : data.path(key).textValue();
    }

    private static ResponseStatusException invalid(String message) {
        return new ResponseStatusException(HttpStatus.BAD_REQUEST, message);
    }
}

package com.concierge.apiconcierge.services.crm.attendance;

import com.concierge.apiconcierge.dtos.crm.attendance.*;
import com.concierge.apiconcierge.dtos.salesperson.ResponseSalespersonDto;
import com.concierge.apiconcierge.exceptions.BusinessException;
import com.concierge.apiconcierge.exceptions.ResourcesNotFoundException;
import com.concierge.apiconcierge.models.clientcompany.ClientCompany;
import com.concierge.apiconcierge.models.crm.attendance.AttendanceDocumentStage;
import com.concierge.apiconcierge.models.crm.attendance.AttendanceQuote;
import com.concierge.apiconcierge.models.crm.attendance.AttendanceStatus;
import com.concierge.apiconcierge.models.crm.attendance.CrmAttendance;
import com.concierge.apiconcierge.models.crm.visit.CrmVisit;
import com.concierge.apiconcierge.models.crm.visit.StatusVisitEnum;
import com.concierge.apiconcierge.models.enums.StatusEnableDisable;
import com.concierge.apiconcierge.models.salesperson.Salesperson;
import com.concierge.apiconcierge.models.user.User;
import com.concierge.apiconcierge.repositories.clientcompany.IClientCompanyRepository;
import com.concierge.apiconcierge.repositories.crm.attendance.IAttendanceDocumentRepository;
import com.concierge.apiconcierge.repositories.crm.attendance.IAttendanceLogRepository;
import com.concierge.apiconcierge.repositories.crm.attendance.IAttendanceQuoteRepository;
import com.concierge.apiconcierge.repositories.crm.manual.IAttendanceManualRepository;
import com.concierge.apiconcierge.repositories.crm.attendance.ICustomerAttendanceRepository;
import com.concierge.apiconcierge.repositories.crm.visit.ICrmVisitRepository;
import com.concierge.apiconcierge.repositories.permission.IPermissionUserRepository;
import com.concierge.apiconcierge.repositories.salesperson.ISalespersonRepository;
import com.concierge.apiconcierge.repositories.user.IUserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Date;
import java.util.List;
import java.util.Objects;

import static com.concierge.apiconcierge.util.ConstantsPermission.LIST_VISIT_ALL_SALESPERSON;
import static com.concierge.apiconcierge.util.ConstantsPermission.CREATE_ATTENDANCE_ALL_SALESPERSON;

@Service
public class CustomerAttendanceService {
    @Autowired
    private ICustomerAttendanceRepository repository;
    @Autowired
    private IAttendanceManualRepository attendanceManualRepository;
    @Autowired
    private IAttendanceLogRepository logRepository;
    @Autowired
    private IAttendanceDocumentRepository documentRepository;
    @Autowired
    private ICrmVisitRepository visitRepository;
    @Autowired
    private IAttendanceQuoteRepository quoteRepository;
    @Autowired
    private IClientCompanyRepository clientRepository;
    @Autowired
    private IUserRepository userRepository;
    @Autowired
    private ISalespersonRepository salespersonRepository;
    @Autowired
    private IPermissionUserRepository permissionRepository;

    @Transactional
    public AttendanceResponseDto create(AttendanceCreateDto data, String email) {
        if (data.clientId() == null || data.clientId() <= 0)
            throw new BusinessException("Selecione um cliente cadastrado para criar o atendimento. Somente visitas podem gerar atendimento sem cliente cadastrado.");
        User user = currentUser(email);
        Integer ownSalesperson = permittedCreationSalesperson(user);
        if (ownSalesperson != null && !Objects.equals(ownSalesperson, data.salespersonId()))
            throw new BusinessException("Voce nao tem permissao para criar atendimento para este vendedor.");
        Salesperson salesperson = salespersonRepository.findByCompanyIdAndResaleIdAndId(user.getCompanyId(), user.getResaleId(), data.salespersonId());
        if (salesperson == null || salesperson.getStatus() != StatusEnableDisable.Habilitado)
            throw new BusinessException("Selecione um vendedor habilitado nesta empresa e revenda.");
        // var client = clientRepository.filterId(user.getCompanyId(), user.getResaleId(), data.clientId());

        ClientCompany client = this.clientRepository.findById(data.clientId())
                .orElseThrow(
                        () -> new ResourcesNotFoundException("cliente não encontrado.")
                );

        if (client == null || client.getStatus() != StatusEnableDisable.Habilitado)
            throw new BusinessException("Selecione um cliente habilitado nesta empresa e revenda.");
        CrmAttendance attendance = new CrmAttendance();
        attendance.setCompanyId(user.getCompanyId());
        attendance.setResaleId(user.getResaleId());
        attendance.setClientId(client.getId());
        attendance.setClientName(client.getName());
        attendance.setSalespersonId(salesperson.getId());
        attendance.setSalespersonName(salesperson.getName());
        attendance.setDateCreated(new Date());
        attendance.setStatus(AttendanceStatus.COMMERCIAL_PROPOSAL);
        attendance.setNotes(data.notes() == null ? "" : data.notes().trim());
        return AttendanceResponseDto.from(repository.saveAndFlush(attendance));
    }

    // Called while the originating visit is locked by the completion transaction.
    @Transactional
    public CrmAttendance createForVisit(CrmVisit visit) {
        if (visit.getId() == null || visit.getStatus() != StatusVisitEnum.concluído) {
            throw new BusinessException("Conclua a visita antes de gerar o atendimento.");
        }
        return repository.findByVisitId(visit.getId()).orElseGet(() -> {
            CrmAttendance attendance = new CrmAttendance();
            attendance.setCompanyId(visit.getCompanyId());
            attendance.setResaleId(visit.getResaleId());
            attendance.setVisitId(visit.getId());
            attendance.setClientId(visit.getClientId());
            attendance.setClientName(visit.getClientName());
            attendance.setSalespersonId(visit.getSalespersonId());
            attendance.setSalespersonName(visit.getSalespersonName());
            attendance.setDateCreated(new Date());
            attendance.setDateVisit(visit.getDateVisit());
            return repository.saveAndFlush(attendance);
        });
    }

    @Transactional(readOnly = true)
    public List<AttendanceResponseDto> list(String email) {
        return search(new AttendanceSearchDto(null, "", ""), false, email);
    }

    @Transactional(readOnly = true)
    public List<AttendanceResponseDto> search(AttendanceSearchDto data, boolean cancelled, String email) {
        String client = data.clientName() == null ? "" : data.clientName().trim();
        String salesperson = data.salespersonName() == null ? "" : data.salespersonName().trim();
        if (cancelled && data.id() == null && client.isBlank() && salesperson.isBlank())
            throw new BusinessException("Informe o código do atendimento, cliente ou vendedor para consultar cancelados.");
        User user = currentUser(email);
        Integer ownSalesperson = permittedSalesperson(user);
        List<CrmAttendance> attendances = repository.search(user.getCompanyId(), user.getResaleId(), ownSalesperson, AttendanceStatus.CANCELLED, cancelled, data.id(), client, salesperson).stream()
                .filter(a -> ownSalesperson == null || Objects.equals(a.getSalespersonId(), ownSalesperson)).toList();
        if (attendances.isEmpty()) return List.of();
        java.util.Map<Integer, java.math.BigDecimal> totals = quoteRepository.findTotals(user.getCompanyId(), user.getResaleId(), attendances.stream().map(CrmAttendance::getId).toList()).stream()
                .collect(java.util.stream.Collectors.toMap(QuoteTotalDto::attendanceId, QuoteTotalDto::total));
        var paymentTotals = paymentTotals(attendances.stream().map(CrmAttendance::getId).toList());
        return attendances.stream().map(a -> AttendanceResponseDto.from(a, totals.get(a.getId()), paymentTotals.getOrDefault(a.getId(), java.math.BigDecimal.ZERO))).toList();
    }

    @Transactional
    public AttendanceResponseDto update(AttendanceUpdateDto data, String email) {
        User user = currentUser(email);
        Integer ownSalesperson = permittedSalesperson(user);
        CrmAttendance attendance = repository.findByCompanyIdAndResaleIdAndId(user.getCompanyId(), user.getResaleId(), data.id())
                .orElseThrow(() -> new ResourcesNotFoundException("Atendimento não encontrado."));
        if (ownSalesperson != null && !Objects.equals(attendance.getSalespersonId(), ownSalesperson)) {
            throw new BusinessException("Você não tem permissão para alterar este atendimento.");
        }
        if (!Objects.equals(attendance.getVersion(), data.version())) {
            throw new BusinessException("Este atendimento foi alterado. Atualize a lista antes de tentar novamente.");
        }
        attendance = repository.findForQuote(user.getCompanyId(), user.getResaleId(), data.id());
        if (attendance == null) throw new ResourcesNotFoundException("Atendimento não encontrado.");
        if (!Objects.equals(attendance.getVersion(), data.version()))
            throw new BusinessException("Este atendimento foi alterado. Atualize a lista antes de tentar novamente.");
        if (attendance.getStatus() == AttendanceStatus.COMPLETED)
            throw new BusinessException("O atendimento concluído está disponível apenas para consulta.");
        if (attendance.getStatus() == com.concierge.apiconcierge.models.crm.attendance.AttendanceStatus.CANCELLED)
            throw new BusinessException("O atendimento está cancelado e não pode ser alterado.");
        if (data.status() == com.concierge.apiconcierge.models.crm.attendance.AttendanceStatus.CANCELLED)
            throw new BusinessException("Use a ação de cancelamento e informe o motivo.");
        Integer effectiveClientId = data.clientId() != null ? data.clientId() : attendance.getClientId();
        if (effectiveClientId == null || effectiveClientId <= 0)
            throw new BusinessException("Selecione um cliente cadastrado antes de salvar a etapa do atendimento.");
        if (data.salespersonId() != null && !Objects.equals(data.salespersonId(), attendance.getSalespersonId())) {
            Integer allowedSalesperson = permittedCreationSalesperson(user);
            if (allowedSalesperson != null && !Objects.equals(allowedSalesperson, data.salespersonId()))
                throw new BusinessException("Voce nao tem permissao para atribuir este atendimento a outro vendedor.");
            Salesperson salesperson = salespersonRepository.findByCompanyIdAndResaleIdAndId(user.getCompanyId(), user.getResaleId(), data.salespersonId());
            if (salesperson == null || salesperson.getStatus() != StatusEnableDisable.Habilitado)
                throw new BusinessException("Selecione um vendedor habilitado nesta empresa e revenda.");
            attendance.setSalespersonId(salesperson.getId());
            attendance.setSalespersonName(salesperson.getName());
        }
        if (data.attendanceManualId() != null) {
            var manualOrder = attendanceManualRepository
                    .findOneByCompanyIdAndResaleIdAndId(user.getCompanyId(), user.getResaleId(), data.attendanceManualId())
                    .orElseThrow(() -> new BusinessException("Pedido manual não encontrado nesta empresa e revenda."));
            if (!Objects.equals(manualOrder.getClientId(), effectiveClientId))
                throw new BusinessException("Selecione um pedido manual do cliente deste atendimento.");
            attendance.setAttendanceManualId(manualOrder.getId());
        } else if (Boolean.TRUE.equals(data.clearAttendanceManual()) || !Objects.equals(effectiveClientId, attendance.getClientId())) {
            attendance.setAttendanceManualId(null);
        }
        if (data.clientId() != null && !Objects.equals(data.clientId(), attendance.getClientId())) {

            ClientCompany client = this.clientRepository.findById(data.clientId())
                    .orElseThrow(
                            () -> new ResourcesNotFoundException("cliente não encontrado.")
                    );

            if (client == null) throw new ResourcesNotFoundException("Cliente nao encontrado nesta empresa e revenda.");
            if (client.getStatus() != StatusEnableDisable.Habilitado)
                throw new BusinessException("Selecione um cliente habilitado.");
            attendance.setClientId(client.getId());
            attendance.setClientName(client.getName());
        }
        if (data.status() == AttendanceStatus.APPROVAL_PENDING && attendance.getStatus() != data.status())
            attendance.setApprovalRequestedAt(new Date());
        if (data.status() == AttendanceStatus.COMPLETED && attendance.getStatus() != data.status())
            attendance.setCompletedAt(new Date());
        if (data.status() != AttendanceStatus.COMPLETED)
            attendance.setCompletedAt(null);
        if (data.documentsNotes() != null) attendance.setDocumentsNotes(data.documentsNotes().trim());
        if (data.proposalNotes() != null) attendance.setProposalNotes(data.proposalNotes().trim());
        attendance.setExpectedDeliveryDate(data.expectedDeliveryDate());
        attendance.setScheduledDeliveryDate(data.scheduledDeliveryDate());
        attendance.setPickupDate(data.pickupDate());
        attendance.setStatus(data.status());
        attendance.setNotes(data.notes() == null ? "" : data.notes().trim());
        CrmAttendance saved = repository.saveAndFlush(attendance);
        java.math.BigDecimal total = quoteRepository.findByCompanyIdAndResaleIdAndAttendanceId(saved.getCompanyId(), saved.getResaleId(), saved.getId()).map(AttendanceQuote::getTotal).orElse(null);
        return AttendanceResponseDto.from(saved, total, paymentTotals(List.of(saved.getId())).getOrDefault(saved.getId(), java.math.BigDecimal.ZERO));
    }

    @Transactional
    public AttendanceResponseDto cancel(AttendanceCancelDto data, String email) {
        if (data.reason() == null || data.reason().isBlank() || data.reason().trim().length() > 2000)
            throw new BusinessException("Informe o motivo do cancelamento, com até 2000 caracteres.");
        CrmAttendance scope = authorizedAttendance(data.id(), email);
        CrmAttendance attendance = repository.findForQuote(scope.getCompanyId(), scope.getResaleId(), scope.getId());
        if (attendance == null) throw new ResourcesNotFoundException("Atendimento não encontrado.");
        if (attendance.getStatus() == AttendanceStatus.COMPLETED)
            throw new BusinessException("O atendimento concluído não pode ser cancelado.");
        if (attendance.getStatus() == AttendanceStatus.CANCELLED)
            throw new BusinessException("Este atendimento já está cancelado.");
        if (!Objects.equals(attendance.getVersion(), data.version()))
            throw new BusinessException("Este atendimento foi alterado. Atualize a lista antes de cancelar.");
        User user = currentUser(email);
        attendance.setStatus(AttendanceStatus.CANCELLED);
        attendance.setCancellationReason(data.reason().trim());
        attendance.setCancelledAt(new Date());
        attendance.setCancelledById(user.getId());
        attendance.setCancelledByName(user.getName());
        CrmAttendance saved = repository.saveAndFlush(attendance);
        java.math.BigDecimal total = quoteRepository.findByCompanyIdAndResaleIdAndAttendanceId(saved.getCompanyId(), saved.getResaleId(), saved.getId()).map(AttendanceQuote::getTotal).orElse(null);
        return AttendanceResponseDto.from(saved, total, paymentTotals(List.of(saved.getId())).getOrDefault(saved.getId(), java.math.BigDecimal.ZERO));
    }

    @Transactional(readOnly = true)
    public AttendanceDetailDto detail(Integer id, String email) {
        CrmAttendance attendance = authorizedAttendance(id, email);
        CrmVisit visit = attendance.getVisitId() == null ? null : visitRepository.findByCompanyIdAndResaleIdAndId(attendance.getCompanyId(), attendance.getResaleId(), attendance.getVisitId());
        if (attendance.getVisitId() != null && visit == null)
            throw new ResourcesNotFoundException("Visita de origem não encontrada.");
        java.math.BigDecimal total = quoteRepository.findByCompanyIdAndResaleIdAndAttendanceId(attendance.getCompanyId(), attendance.getResaleId(), attendance.getId()).map(AttendanceQuote::getTotal).orElse(null);
        return new AttendanceDetailDto(AttendanceResponseDto.from(attendance, total, paymentTotals(List.of(attendance.getId())).getOrDefault(attendance.getId(), java.math.BigDecimal.ZERO)), visit);
    }

    @Transactional(readOnly = true)
    public List<AttendanceLogDto> logs(Integer id, String email) {
        CrmAttendance attendance = authorizedAttendance(id, email);
        return logRepository.findByCompanyIdAndResaleIdAndAttendanceIdOrderByOccurredAtDescIdDesc(attendance.getCompanyId(), attendance.getResaleId(), id).stream()
                .map(AttendanceLogDto::from).toList();
    }

    private java.util.Map<Integer, java.math.BigDecimal> paymentTotals(List<Integer> ids) {
        return documentRepository.findReceiptTotals(ids, AttendanceDocumentStage.PAYMENT).stream()
                .collect(java.util.stream.Collectors.toMap(QuoteTotalDto::attendanceId, value -> value.total() == null ? java.math.BigDecimal.ZERO : value.total()));
    }

    @Transactional(readOnly = true)
    public CrmAttendance authorizedAttendance(Integer id, String email) {
        User user = currentUser(email);
        Integer ownSalesperson = permittedSalesperson(user);
        CrmAttendance a = repository.findByCompanyIdAndResaleIdAndId(user.getCompanyId(), user.getResaleId(), id).orElseThrow(() -> new ResourcesNotFoundException("Atendimento não encontrado."));
        if (ownSalesperson != null && !Objects.equals(a.getSalespersonId(), ownSalesperson))
            throw new BusinessException("Você não tem permissão para acessar este atendimento.");
        return a;
    }

    private User currentUser(String email) {
        User user = userRepository.loginEmail(email);
        if (user == null || user.getStatus() == StatusEnableDisable.Desabilitado)
            throw new BusinessException("Usuário Bloqueado.");
        return user;
    }

    @Transactional(readOnly = true)
    public List<ResponseSalespersonDto> creationSalespersons(String email) {
        User user = currentUser(email);
        Integer ownSalesperson = permittedCreationSalesperson(user);
        return salespersonRepository.findByCompanyIdAndResaleId(user.getCompanyId(), user.getResaleId()).stream()
                .filter(person -> person.getStatus() == StatusEnableDisable.Habilitado)
                .filter(person -> ownSalesperson == null || Objects.equals(person.getId(), ownSalesperson))
                .map(person -> new ResponseSalespersonDto(person.getId(), person.getStatus(), person.getName()))
                .toList();
    }

    private Integer permittedCreationSalesperson(User user) {
        if (permissionRepository.findPermissionId(user.getCompanyId(), user.getResaleId(), user.getId(), CREATE_ATTENDANCE_ALL_SALESPERSON) != null)
            return null;
        Salesperson salesperson = salespersonRepository.findByCompanyIdAndResaleIdAndUserId(user.getCompanyId(), user.getResaleId(), user.getId());
        if (salesperson == null || salesperson.getStatus() != StatusEnableDisable.Habilitado)
            throw new BusinessException("Vendedor nao habilitado.");
        return salesperson.getId();
    }

    private Integer permittedSalesperson(User user) {
        if (permissionRepository.findPermissionId(user.getCompanyId(), user.getResaleId(), user.getId(), LIST_VISIT_ALL_SALESPERSON) != null)
            return null;
        Salesperson salesperson = salespersonRepository.findByCompanyIdAndResaleIdAndUserId(user.getCompanyId(), user.getResaleId(), user.getId());
        if (salesperson == null || salesperson.getStatus() == StatusEnableDisable.Desabilitado)
            throw new BusinessException("Vendedor não habilitado.");
        return salesperson.getId();
    }
}

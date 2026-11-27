package com.concierge.apiconcierge.controllers.crm.visit;

import com.concierge.apiconcierge.dtos.crm.agenda.SalespersonVisitAgendaDayDto;
import com.concierge.apiconcierge.dtos.crm.agenda.SalespersonVisitAgendaNewDto;
import com.concierge.apiconcierge.dtos.crm.agenda.SalespersonVisitAgendaResponseDto;
import com.concierge.apiconcierge.dtos.crm.agenda.SalespersonVisitAgendaUpdateDto;
import com.concierge.apiconcierge.dtos.crm.attendance.AttendanceResponseDto;
import com.concierge.apiconcierge.dtos.crm.visit.*;
import com.concierge.apiconcierge.models.crm.visit.CrmVisit;
import com.concierge.apiconcierge.models.message.MessageResponse;
import com.concierge.apiconcierge.services.auth.TokenService;
import com.concierge.apiconcierge.services.crm.visit.ICrmVisitService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.beans.BeanUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/crm/visit")
public class CrmVisitController {
    @Autowired
    private TokenService tokenService;

    @Autowired
    private ICrmVisitService service;

    @GetMapping("/agenda")
    public ResponseEntity<List<VisitSalespersonOptionDto>> agenda(HttpServletRequest request) {
        String emailUser = getEmail(request);
        List<VisitSalespersonOptionDto> response = service.creation(true, emailUser);
        return ResponseEntity.status(HttpStatus.OK).body(response);
    }

    @PostMapping("/agenda/new")
    public ResponseEntity<MessageResponse> agendaNew(@Valid @RequestBody SalespersonVisitAgendaNewDto data, HttpServletRequest request) {
        String emailUser = this.getEmail(request);
        MessageResponse response = this.service.agendaNew(data, emailUser);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PostMapping("/agenda/update")
    public ResponseEntity<MessageResponse> agendaUpdate(@Valid @RequestBody SalespersonVisitAgendaUpdateDto data, HttpServletRequest request) {
        String emailUser = this.getEmail(request);
        MessageResponse response = this.service.agendaUpdate(data, emailUser);
        return ResponseEntity.status(HttpStatus.OK).body(response);
    }

    @PostMapping("/agenda/day")
    public ResponseEntity<List<SalespersonVisitAgendaResponseDto>> listAllAgenda(@RequestBody SalespersonVisitAgendaDayDto data, HttpServletRequest request) {
        String emailUser = this.getEmail(request);
        List<SalespersonVisitAgendaResponseDto> response = this.service.listAllAgenda(data.day(), emailUser);
        return ResponseEntity.status(HttpStatus.OK).body(response);
    }

    @GetMapping("/agenda/overdue")
    public ResponseEntity<List<SalespersonVisitAgendaResponseDto>> listOverdueAgenda(HttpServletRequest request) {
        return ResponseEntity.ok(this.service.listOverdueAgenda(this.getEmail(request)));
    }

    //Visit
    @GetMapping("/register")
    public ResponseEntity<List<VisitSalespersonOptionDto>> register(HttpServletRequest request) {
        String emailUser = getEmail(request);
        List<VisitSalespersonOptionDto> response = service.creation(false, emailUser);
        return ResponseEntity.status(HttpStatus.OK).body(response);
    }

    @PostMapping("/register/new")
    public ResponseEntity<CrmVisit> registerNew(@Valid @RequestBody CrmVisitRegisterNewDto data, HttpServletRequest request) {
        String emailUser = this.getEmail(request);
        CrmVisit visit = new CrmVisit();
        BeanUtils.copyProperties(data, visit);
        CrmVisit response = this.service.registerNew(visit, emailUser);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PostMapping("/register/update")
    public ResponseEntity<CrmVisit> registerUpdate(@Valid @RequestBody CrmVisitRegisterUpdateDto data, HttpServletRequest request) {
        String emailUser = this.getEmail(request);
        CrmVisit visit = new CrmVisit();
        BeanUtils.copyProperties(data, visit);
        CrmVisit response = this.service.registerUpdate(visit, emailUser);
        return ResponseEntity.status(HttpStatus.OK).body(response);
    }


    @PostMapping("/register/{id}/attendance")
    public AttendanceResponseDto generateAttendance(@PathVariable Integer id, HttpServletRequest request) {
        return service.generateAttendance(id, getEmail(request));
    }

    @GetMapping("/id/{id}")
    public ResponseEntity<CrmVisit> filterVisit(@PathVariable(name = "id") Integer id, HttpServletRequest request) {
        String emailUser = this.getEmail(request);
        CrmVisit response = this.service.filterVisit(id, emailUser);
        return ResponseEntity.status(HttpStatus.OK).body(response);
    }

    @PostMapping("/report")
    public ResponseEntity<List<CrmVisitReportDto>> report(@RequestBody VisitfiltersReportDto data, HttpServletRequest request) {
        return ResponseEntity.ok(this.service.report(data, this.getEmail(request)));
    }

    @GetMapping("/all")
    public ResponseEntity<List<CrmVisitResponseDto>> listAll(HttpServletRequest request) {
        String emailUser = this.getEmail(request);
        List<CrmVisitResponseDto> response = this.service.listAll(emailUser);
        return ResponseEntity.status(HttpStatus.OK).body(response);
    }


    private String getEmail(HttpServletRequest request) {
        String token = request.getHeader("Authorization").replace("Bearer ", "");
        return this.tokenService.validToken(token);
    }
}

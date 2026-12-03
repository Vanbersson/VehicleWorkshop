package com.concierge.apiconcierge.controllers.crm.manual;

import com.concierge.apiconcierge.dtos.crm.manual.*;
import com.concierge.apiconcierge.models.crm.manual.CrmAttendanceManual;
import com.concierge.apiconcierge.models.user.User;
import com.concierge.apiconcierge.services.crm.manual.ICrmAttendanceManualService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("crm/attendance/manual")
public class CrmAttendanceManualController {

    private final ICrmAttendanceManualService service;

    public CrmAttendanceManualController(ICrmAttendanceManualService service) {
        this.service = service;
    }

    @PostMapping("/new")
    @ResponseStatus(HttpStatus.CREATED)
    public CrmAttendanceManual saveNew(@Valid @RequestBody CrmAttendanceManualNewDto data, @AuthenticationPrincipal User user) {
        return service.saveNew(data, user.getEmail());
    }

    @PostMapping("/update")
    public CrmAttendanceManual saveUpdate(@Valid @RequestBody CrmAttendanceManualUpdateDto data, @AuthenticationPrincipal User user) {
        return service.saveUpdate(data, user.getEmail());
    }

    @GetMapping("/filter/id/{id}")
    public CrmAttendanceManual filterId(@PathVariable Integer id, @AuthenticationPrincipal User user) {
        return service.filterId(id, user.getEmail());
    }

    @GetMapping("/all")
    public List<CrmAttendanceManualSummaryDto> all(@AuthenticationPrincipal User user) {
        return service.all(user.getEmail());
    }

    @PostMapping("/cancel")
    public ResponseEntity<String> cancel(@Valid @RequestBody CrmAttendanceManualCancelDto data, @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(service.cancel(data, user.getEmail()));
    }
}

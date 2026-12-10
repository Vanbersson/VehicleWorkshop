package com.concierge.apiconcierge.controllers.clientcompany;

import com.concierge.apiconcierge.dtos.clientcompany.client.ClientCompanyNewDto;
import com.concierge.apiconcierge.dtos.clientcompany.client.ClientCompanySummaryDto;
import com.concierge.apiconcierge.dtos.message.MessageResponseDto;
import com.concierge.apiconcierge.dtos.clientcompany.client.ClientCompanyUpdateDto;
import com.concierge.apiconcierge.models.clientcompany.ClientCompany;
import com.concierge.apiconcierge.models.message.MessageResponse;
import com.concierge.apiconcierge.models.user.User;
import com.concierge.apiconcierge.services.clientcompany.IClientCompanyService;
import jakarta.validation.Valid;
import org.springframework.beans.BeanUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/client")
public class ClientCompanyController {

    @Autowired
    private IClientCompanyService service;

    @PostMapping("/save")
    public ResponseEntity<ClientCompany> save(@Valid @RequestBody ClientCompanyNewDto data, @AuthenticationPrincipal User user) {
        ClientCompany clientCompany = new ClientCompany();
        BeanUtils.copyProperties(data, clientCompany);
        ClientCompany response = this.service.save(clientCompany, user);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PostMapping("/update")
    public ResponseEntity<ClientCompany> update(@Valid @RequestBody ClientCompanyUpdateDto data, @AuthenticationPrincipal User user) {
        ClientCompany clientCompany = new ClientCompany();
        BeanUtils.copyProperties(data, clientCompany);
        ClientCompany response = this.service.update(clientCompany, user);
        return ResponseEntity.status(HttpStatus.OK).body(response);
    }

    @GetMapping("/all")
    public ResponseEntity<List<ClientCompanySummaryDto>> all(@AuthenticationPrincipal User user) {
        List<ClientCompanySummaryDto> response = this.service.listAll(user);
        return ResponseEntity.status(HttpStatus.OK).body(response);
    }

    @GetMapping("/filter/id/{id}")
    public ResponseEntity<ClientCompany> filterId(@PathVariable(name = "id") Integer clientId, @AuthenticationPrincipal User user) {
        ClientCompany response = this.service.filterId(clientId, user);
        return ResponseEntity.status(HttpStatus.OK).body(response);
    }

    @GetMapping("/filter/j/fantasia/{fantasia}")
    public ResponseEntity<List<ClientCompany>> getJFantasia(@PathVariable(name = "fantasia") String fantasia, @AuthenticationPrincipal User user) {
        List<ClientCompany> response = this.service.filterJFantasia(fantasia, user);
        return ResponseEntity.status(HttpStatus.OK).body(response);
    }

    @GetMapping("/filter/f/fantasia/{fantasia}")
    public ResponseEntity<List<ClientCompany>> getFFantasia(@PathVariable(name = "fantasia") String fantasia, @AuthenticationPrincipal User user) {
        List<ClientCompany> response = this.service.filterFFantasia(fantasia, user);
        return ResponseEntity.status(HttpStatus.OK).body(response);
    }

    @GetMapping("/filter/j/name/{name}")
    public ResponseEntity<List<ClientCompany>> getJName(@PathVariable(name = "name") String name, @AuthenticationPrincipal User user) {
        List<ClientCompany> response = this.service.filterJNome(name, user);
        return ResponseEntity.status(HttpStatus.OK).body(response);
    }

    @GetMapping("/filter/f/name/{name}")
    public ResponseEntity<List<ClientCompany>> getFName(@PathVariable(name = "name") String name, @AuthenticationPrincipal User user) {
        List<ClientCompany> response = this.service.filterFNome(name, user);
        return ResponseEntity.status(HttpStatus.OK).body(response);
    }

    @GetMapping("/filter/cnpj/{cnpj}")
    public ResponseEntity<ClientCompany> getCnpj(@PathVariable(name = "cnpj") String cnpj, @AuthenticationPrincipal User user) {
        ClientCompany response = this.service.filterCNPJ(cnpj, user);
        return ResponseEntity.status(HttpStatus.OK).body(response);
    }

    @GetMapping("/filter/cpf/{cpf}")
    public ResponseEntity<ClientCompany> getCpf(@PathVariable(name = "cpf") String cpf, @AuthenticationPrincipal User user) {
        ClientCompany response = this.service.filterCPF(cpf, user);
        return ResponseEntity.status(HttpStatus.OK).body(response);
    }

}

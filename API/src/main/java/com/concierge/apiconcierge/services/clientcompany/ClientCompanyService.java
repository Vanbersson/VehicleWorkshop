package com.concierge.apiconcierge.services.clientcompany;

import com.concierge.apiconcierge.dtos.clientcompany.client.ClientCompanySummaryDto;
import com.concierge.apiconcierge.exceptions.BusinessException;
import com.concierge.apiconcierge.exceptions.ResourcesNotFoundException;
import com.concierge.apiconcierge.exceptions.clientcompany.ClientCompanyException;
import com.concierge.apiconcierge.models.clientcompany.ClientCompany;
import com.concierge.apiconcierge.models.clientcompany.FisJur;
import com.concierge.apiconcierge.models.enums.StatusEnableDisable;
import com.concierge.apiconcierge.models.message.MessageResponse;
import com.concierge.apiconcierge.models.user.User;
import com.concierge.apiconcierge.repositories.clientcompany.IClientCompanyRepository;
import com.concierge.apiconcierge.util.ConstantsMessage;
import com.concierge.apiconcierge.validation.clientcompany.IClientCompanyValidation;
import lombok.SneakyThrows;
import org.springframework.beans.BeanUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.*;

@Service
public class ClientCompanyService implements IClientCompanyService {
    @Autowired
    private IClientCompanyRepository repository;

    @Autowired
    private IClientCompanyValidation validation;

    @Override
    public ClientCompany save(ClientCompany client, User user) {
        if (user.getStatus() == StatusEnableDisable.Desabilitado) {
            throw new BusinessException("Usúario bloqueado.");
        }

        boolean valid = this.validation.save(client);
        if (!valid) {
            throw new BusinessException("Erro ao validar cliente.");
        }
        client.setCompanyId(user.getCompanyId());
        client.setDateRegister(new Date());
        if (client.getFisjur() == FisJur.Física) {
            client.setCnpj("");
            client.setIe("");
            client.setIm("");
        } else {
            client.setCpf("");
            client.setRg("");
        }
        return this.repository.save(client);
    }

    @Override
    public ClientCompany update(ClientCompany client, User user) {
        if (user.getStatus() == StatusEnableDisable.Desabilitado) {
            throw new BusinessException("Usúario bloqueado.");
        }
        ClientCompany clientDatabase = this.repository.findById(client.getId())
                .orElseThrow(
                        () -> new ResourcesNotFoundException("cliente não encontrado.")
                );
        // Garante que o cliente pertence à empresa do usuário
        if (!clientDatabase.getCompanyId().equals(user.getCompanyId())) {
            throw new BusinessException("Cliente não pertence à sua empresa.");
        }
        boolean valid = this.validation.update(client);
        if (!valid) {
            throw new BusinessException("Erro ao validar cliente.");
        }
        clientDatabase.setName(client.getName());
        clientDatabase.setFantasia(client.getFantasia());
        clientDatabase.setStatus(client.getStatus());
        clientDatabase.setCategoryId(client.getCategoryId());
        clientDatabase.setClifor(client.getClifor());
        clientDatabase.setFisjur(client.getFisjur());
        clientDatabase.setCnpj(client.getCnpj());
        clientDatabase.setCpf(client.getCpf());
        clientDatabase.setIe(client.getIe());
        clientDatabase.setIm(client.getIm());
        clientDatabase.setRg(client.getRg());
        clientDatabase.setRgExpedidor(client.getRgExpedidor());
        clientDatabase.setDateBirth(client.getDateBirth());
        clientDatabase.setEmailHome(client.getEmailHome());
        clientDatabase.setEmailWork(client.getEmailWork());
        clientDatabase.setDddCellphone(client.getDddCellphone());
        clientDatabase.setCellphone(client.getCellphone());
        clientDatabase.setDddPhone(client.getDddPhone());
        clientDatabase.setPhone(client.getPhone());
        clientDatabase.setRegionId(client.getRegionId());
        clientDatabase.setZipCode(client.getZipCode());
        clientDatabase.setState(client.getState());
        clientDatabase.setCity(client.getCity());
        clientDatabase.setNeighborhood(client.getNeighborhood());
        clientDatabase.setAddress(client.getAddress());
        clientDatabase.setAddressNumber(client.getAddressNumber());
        clientDatabase.setAddressComplement(client.getAddressComplement());
        clientDatabase.setContactName(client.getContactName());
        clientDatabase.setContactEmail(client.getContactEmail());
        clientDatabase.setContactDDDPhone(client.getContactDDDPhone());
        clientDatabase.setContactPhone(client.getContactPhone());
        clientDatabase.setContactDDDCellphone(client.getContactDDDCellphone());
        clientDatabase.setContactCellphone(client.getContactCellphone());
        return this.repository.save(clientDatabase);
    }

    @Override
    public List<ClientCompanySummaryDto> listAll(User user) {
        if (user.getStatus() == StatusEnableDisable.Desabilitado) {
            throw new BusinessException("Usúario bloqueado.");
        }
        return this.repository.findAll()
                .stream()
                .map(c -> new ClientCompanySummaryDto(
                        c.getId(),
                        c.getStatus(),
                        c.getName(),
                        c.getFantasia(),
                        c.getCnpj(),
                        c.getCpf()
                ))
                .toList();
    }

    @Override
    public ClientCompany filterId(Integer clientId, User user) {
        if (user.getStatus() == StatusEnableDisable.Desabilitado) {
            throw new BusinessException("Usúario bloqueado.");
        }
        return this.repository.findById(clientId)
                .orElseThrow(
                        () -> new ResourcesNotFoundException("cliente não encontrado.")
                );
    }

    @Override
    public List<ClientCompany> filterJFantasia(String fantasia, User user) {
        if (user.getStatus() == StatusEnableDisable.Desabilitado) {
            throw new BusinessException("Usúario bloqueado.");
        }
        List<ClientCompany> response = this.repository.filterFantasia(FisJur.Jurídica, fantasia);
        if (response.isEmpty()) {
            throw new ResourcesNotFoundException("cliente não encontrado.");
        }
        return response;
    }

    @Override
    public List<ClientCompany> filterFFantasia(String fantasia, User user) {
        if (user.getStatus() == StatusEnableDisable.Desabilitado) {
            throw new BusinessException("Usúario bloqueado.");
        }
        List<ClientCompany> response = this.repository.filterFantasia(FisJur.Física, fantasia);
        if (response.isEmpty()) {
            throw new ResourcesNotFoundException("cliente não encontrado.");
        }
        return response;
    }

    @Override
    public List<ClientCompany> filterJNome(String name, User user) {
        if (user.getStatus() == StatusEnableDisable.Desabilitado) {
            throw new BusinessException("Usúario bloqueado.");
        }
        List<ClientCompany> response = this.repository.filterName(FisJur.Jurídica, name);
        if (response.isEmpty()) {
            throw new ResourcesNotFoundException("cliente não encontrado.");
        }
        return response;
    }

    @Override
    public List<ClientCompany> filterFNome(String name, User user) {
        if (user.getStatus() == StatusEnableDisable.Desabilitado) {
            throw new BusinessException("Usúario bloqueado.");
        }
        List<ClientCompany> response = this.repository.filterName(FisJur.Física, name);
        if (response.isEmpty()) {
            throw new ResourcesNotFoundException("cliente não encontrado.");
        }
        return response;
    }

    @Override
    public ClientCompany filterCNPJ(String cnpj, User user) {
        if (user.getStatus() == StatusEnableDisable.Desabilitado) {
            throw new BusinessException("Usúario bloqueado.");
        }
        return this.repository.filterCNPJ(cnpj)
                .orElseThrow(
                        () -> new ResourcesNotFoundException("cliente não encontrado.")
                );
    }

    @Override
    public ClientCompany filterCPF(String cpf, User user) {
        if (user.getStatus() == StatusEnableDisable.Desabilitado) {
            throw new BusinessException("Usúario bloqueado.");
        }
        return this.repository.filterCPF(cpf)
                .orElseThrow(
                        () -> new ResourcesNotFoundException("cliente não encontrado.")
                );
    }
}

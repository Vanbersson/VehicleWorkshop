package com.concierge.apiconcierge.validation.clientcompany;

import com.concierge.apiconcierge.exceptions.BusinessException;
import com.concierge.apiconcierge.models.clientcompany.ClientCompany;
import com.concierge.apiconcierge.models.clientcompany.FisJur;
import com.concierge.apiconcierge.models.message.MessageResponse;
import com.concierge.apiconcierge.repositories.clientcompany.IClientCompanyRepository;
import com.concierge.apiconcierge.util.ConstantsMessage;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
public class ClientCompanyValidation implements IClientCompanyValidation {

    @Autowired
    private IClientCompanyRepository repository;

    @Override
    public boolean save(ClientCompany client) {
        if (client.getFisjur() == FisJur.Física) {
            Optional<ClientCompany> clientResult = this.repository.filterCPF(client.getCpf());
            if (clientResult.isPresent()) {
                throw new BusinessException("Cliente já cadastrado.");
            }
        } else {
            Optional<ClientCompany> clientResult = this.repository.filterCNPJ(client.getCnpj());
            if (clientResult.isPresent()) {
                throw new BusinessException("Cliente já cadastrado.");
            }
        }
        return true;
    }

    @Override
    public boolean update(ClientCompany client) {
        if (client.getFisjur() == FisJur.Física) {
            Optional<ClientCompany> clientFilterCPF = this.repository.filterCPF(client.getCpf());
            if (clientFilterCPF.isPresent()) {
                if (!clientFilterCPF.get().getId().equals(client.getId())) {
                    throw new BusinessException("Cliente já cadastrado.");
                }
            }
        } else {
            Optional<ClientCompany> clientFilterCNPJ = this.repository.filterCNPJ(client.getCnpj());
            if (clientFilterCNPJ.isPresent()) {
                if (!clientFilterCNPJ.get().getId().equals(client.getId())) {
                    throw new BusinessException("Cliente já cadastrado.");
                }
            }
        }
        return true;
    }

}

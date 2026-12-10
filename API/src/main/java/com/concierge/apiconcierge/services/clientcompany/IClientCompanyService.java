package com.concierge.apiconcierge.services.clientcompany;

import com.concierge.apiconcierge.dtos.clientcompany.client.ClientCompanySummaryDto;
import com.concierge.apiconcierge.models.clientcompany.ClientCompany;
import com.concierge.apiconcierge.models.message.MessageResponse;
import com.concierge.apiconcierge.models.user.User;

import java.util.List;

public interface IClientCompanyService {

    ClientCompany save(ClientCompany client, User user);

    ClientCompany update(ClientCompany client, User user);

    List<ClientCompanySummaryDto> listAll(User user);

    ClientCompany filterId(Integer clientId, User user);

    List<ClientCompany> filterJFantasia(String fantasia, User user);

    List<ClientCompany> filterFFantasia(String fantasia, User user);

    List<ClientCompany> filterJNome(String name, User user);

    List<ClientCompany> filterFNome(String name, User user);

    ClientCompany filterCNPJ(String cnpj, User user);

    ClientCompany filterCPF(String cpf, User user);
}

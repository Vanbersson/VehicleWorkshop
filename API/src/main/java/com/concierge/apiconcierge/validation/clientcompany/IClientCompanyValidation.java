package com.concierge.apiconcierge.validation.clientcompany;

import com.concierge.apiconcierge.models.clientcompany.ClientCompany;
import com.concierge.apiconcierge.models.message.MessageResponse;

import java.util.List;

public interface IClientCompanyValidation {
     boolean save(ClientCompany client);

     boolean update(ClientCompany client);
}

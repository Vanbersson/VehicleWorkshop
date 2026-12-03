import { ClientCompany } from '@/app/models/client.company';
import type { ManualOrderValues } from '@/app/interfaces/crm/attendance.manual/manual.order.values';

export function manualOrderClientValues(client: ClientCompany): ManualOrderValues {
    return {
        client: client.name,
        phone: [client.dddPhone, client.phone].filter(Boolean).join(' '),
        cellphone: [client.dddCellphone, client.cellphone].filter(Boolean).join(' '),
        address: [client.address, client.addressNumber, client.addressComplement].filter(Boolean).join(', '),
        neighborhood: client.neighborhood,
        city: client.city,
        state: client.state,
        zip: client.zipCode,
        document: client.cnpj || client.cpf,
        registration: client.ie || client.rg,
        email: client.emailWork || client.emailHome || client.contactEmail,
        contact: client.contactName
    };
}

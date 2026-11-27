import { StatusVisitEnum } from "@/app/models/crm/visit/status.visit.enum";

export interface IVisitfilterReport {
    id?: number | null;
    status?: StatusVisitEnum | null;
    dateVisitStart?: string;
    dateVisitEnd?: string;
    salespersonId?: string;
    clientId?: number | null;
    clientName?: string;


}
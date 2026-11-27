import { StatusVisitEnum } from './status.visit.enum';

export interface VisitReport {
    id: number;
    dateVisit: string | null;
    clientName: string | null;
    salespersonName: string | null;
    status: StatusVisitEnum;
}

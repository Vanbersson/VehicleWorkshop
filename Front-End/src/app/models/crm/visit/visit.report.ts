import { Visit } from '@/app/models/crm/visit/visit';

export type VisitReport = Pick<Visit, 'id' | 'clientId' | 'clientName' | 'salespersonName' | 'status' | 'dateVisit'>;

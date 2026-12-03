import type { ManualOrderValues } from '@/app/interfaces/crm/attendance.manual/manual.order.values';

export interface IAttendanceManualDetail {
    id: number;
    companyId: number;
    resaleId: number;
    status: 'OPEN' | 'CLOSE' | 'CANCELLED';
    createdById: number;
    createdByName: string;
    clientId: number | null;
    salespersonId: number | null;
    total: number;
    orderData: ManualOrderValues | null;
    cancellationReason: string | null;
    cancelledAt: string | null;
    cancelledById: number | null;
    cancelledByName: string | null;
}

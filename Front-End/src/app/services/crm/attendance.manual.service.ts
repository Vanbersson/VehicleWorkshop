import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map } from 'rxjs';
import type { ManualOrderValues } from '@/app/interfaces/crm/attendance.manual/manual.order.values';
import { StorageService } from '@/app/services/storage/storage.service';
import { environment } from '@/environments/environment';
import { IAttendanceManualSummary } from '@/app/interfaces/crm/attendance.manual/i.attendance.manual.summary';
import { IAttendanceManualDetail } from '@/app/interfaces/crm/attendance.manual/i.attendance.manual.detail';

type ManualOrderSummaryResponse = Omit<IAttendanceManualSummary, 'status' | 'client' | 'seller'> & {
    status: IAttendanceManualDetail['status'];
    clientName: string | null;
    sellerName: string | null;
};

@Injectable({ providedIn: 'root' })
export class AttendanceManualService {
    private readonly http = inject(HttpClient);
    private readonly storage = inject(StorageService);
    private readonly url = `${environment.apiuUrl}/crm/attendance/manual`;

    list() {
        return this.http.get<ManualOrderSummaryResponse[]>(`${this.url}/all`, { headers: this.headers() }).pipe(
            map((orders) =>
                orders.map(({ status, clientName, sellerName, ...order }) => ({
                    ...order,
                    status: this.status(status),
                    client: clientName,
                    seller: sellerName
                }))
            )
        );
    }

    create(values: ManualOrderValues) {
        return this.http.post<IAttendanceManualDetail>(`${this.url}/new`, this.requestBody(values), { headers: this.headers() }).pipe(map((order) => this.summary(order)));
    }

    filterId(id: number) {
        return this.http.get<IAttendanceManualDetail>(`${this.url}/filter/id/${id}`, { headers: this.headers() });
    }

    update(id: number, values: ManualOrderValues) {
        return this.http.post<IAttendanceManualDetail>(`${this.url}/update`, { id, ...this.requestBody(values) }, { headers: this.headers() }).pipe(map((order) => this.summary(order)));
    }

    cancel(id: number, cancellationReason: string) {
        return this.http.post(`${this.url}/cancel`, { id, cancellationReason }, { headers: this.headers(), responseType: 'text' });
    }

    private requestBody(values: ManualOrderValues) {
        const { clientId, salespersonId, ...orderData } = values;
        return { clientId, salespersonId, orderData };
    }

    private summary(order: IAttendanceManualDetail): IAttendanceManualSummary {
        const text = (key: string) => {
            const value = order.orderData?.[key];
            return typeof value === 'string' ? value : null;
        };
        return {
            id: order.id,
            clientId: order.clientId,
            status: this.status(order.status),
            client: text('client'),
            seller: text('seller'),
            product: text('product'),
            date: text('date'),
            total: order.total
        };
    }

    private status(status: IAttendanceManualDetail['status']): IAttendanceManualSummary['status'] {
        return ({ OPEN: 'open', CLOSE: 'close', CANCELLED: 'cancelled' } as const)[status];
    }

    private headers(): HttpHeaders {
        return new HttpHeaders({ Authorization: `Bearer ${this.storage.token}` });
    }
}

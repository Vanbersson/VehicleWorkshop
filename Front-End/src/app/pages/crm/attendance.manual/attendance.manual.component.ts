import { Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { Table, TableModule } from 'primeng/table';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { TagModule } from 'primeng/tag';
import { TextareaModule } from 'primeng/textarea';
import { ManualOrderComponent } from '@/app/pages/crm/attendance.manual/manual.order/manual.order.component';
import type { ManualOrderValues } from '@/app/interfaces/crm/attendance.manual/manual.order.values';
import { AttendanceManualService } from '@/app/services/crm/attendance.manual.service';
import { IAttendanceManualSummary } from '@/app/interfaces/crm/attendance.manual/i.attendance.manual.summary';
import { IAttendanceManualDetail } from '@/app/interfaces/crm/attendance.manual/i.attendance.manual.detail';

@Component({
    selector: 'p-attendance-manual',
    standalone: true,
    imports: [ManualOrderComponent, ButtonModule, CurrencyPipe, ToastModule, DialogModule, FormsModule, IconFieldModule, InputIconModule, InputTextModule, SelectModule, TableModule, TagModule, TextareaModule],
    templateUrl: './attendance.manual.component.html',
    styleUrl: './attendance.manual.component.scss',
    providers: [MessageService]
})
export default class AttendanceManualComponent implements OnInit {
    private readonly service = inject(AttendanceManualService);
    private readonly destroyRef = inject(DestroyRef);
    private readonly messageService = inject(MessageService);
    readonly orders = signal<IAttendanceManualSummary[]>([]);
    readonly loading = signal(false);
    readonly dialogVisible = signal(false);
    readonly saving = signal(false);
    readonly saveError = signal('');
    readonly contractId = signal<number | null>(null);
    readonly selectedOrder = signal<IAttendanceManualDetail | null>(null);
    readonly openingOrder = signal(false);
    readonly orderError = signal('');
    readonly mode = signal<'create' | 'edit' | 'print'>('create');
    readonly cancellationVisible = signal(false);
    readonly cancelling = signal(false);
    readonly cancellationError = signal('');
    cancellationReason = '';
    readonly statusOptions: { value: IAttendanceManualSummary['status']; label: string; severity: 'success' | 'secondary' | 'danger' }[] = [
        { value: 'open', label: 'Aberto', severity: 'success' },
        { value: 'close', label: 'Fechado', severity: 'secondary' },
        { value: 'cancelled', label: 'Cancelado', severity: 'danger' }
    ];
    selectedStatus: IAttendanceManualSummary['status'] | null = null;

    statusPresentation(status: IAttendanceManualSummary['status']) {
        return this.statusOptions.find((option) => option.value === status);
    }

    clearFilters(table: Table, searchInput: HTMLInputElement): void {
        this.selectedStatus = null;
        searchInput.value = '';
        table.filter(null, 'status', 'equals');
        table.filterGlobal('', 'contains');
    }

    ngOnInit(): void {
        this.loadOrders();
    }

    loadOrders(): void {
        if (this.loading() || this.saving()) return;
        this.loading.set(true);
        this.service
            .list()
            .pipe(
                takeUntilDestroyed(this.destroyRef),
                finalize(() => this.loading.set(false))
            )
            .subscribe({
                next: (orders) => this.orders.set(orders),
                error: (error) => {
                    this.messageService.add({ severity: 'error', summary: 'Erro', detail: error.error.message, icon: 'pi pi-times', life: 3000 });
                }
            });
    }

    openDialog(): void {
        this.mode.set('create');
        this.selectedOrder.set(null);
        this.orderError.set('');
        this.saveError.set('');
        this.contractId.set(null);
        this.dialogVisible.set(true);
    }

    openOrder(id: number, mode: 'edit' | 'print'): void {
        if (this.loading() || this.openingOrder()) return;
        this.orderError.set('');
        this.openingOrder.set(true);
        this.service
            .filterId(id)
            .pipe(
                takeUntilDestroyed(this.destroyRef),
                finalize(() => this.openingOrder.set(false))
            )
            .subscribe({
                next: (order) => {
                    if (order.status !== 'OPEN') {
                        this.orderError.set('Este pedido não está mais aberto.');
                        this.loadOrders();
                        return;
                    }
                    this.selectedOrder.set(order);
                    this.mode.set(mode);
                    this.saveError.set('');
                    this.contractId.set(mode === 'print' ? order.id : null);
                    this.dialogVisible.set(true);
                },
                error: (error) => {
                    this.messageService.add({ severity: 'error', summary: 'Erro', detail: error.error.message, icon: 'pi pi-times', life: 3000 });
                    this.orderError.set(error.status === 409 ? 'Este pedido não está mais aberto.' : 'Não foi possível carregar o pedido.');
                    if (error.status === 409) this.loadOrders();
                }
            });
    }

    save(values: ManualOrderValues): void {
        if (this.saving() || this.loading() || this.contractId() !== null) return;
        this.saveError.set('');
        this.saving.set(true);
        const selectedOrder = this.selectedOrder();
        const request = selectedOrder ? this.service.update(selectedOrder.id, values) : this.service.create(values);
        request
            .pipe(
                takeUntilDestroyed(this.destroyRef),
                finalize(() => this.saving.set(false))
            )
            .subscribe({
                next: (order) => {
                    this.orders.update((orders) => (selectedOrder ? orders.map((item) => (item.id === order.id ? order : item)) : [order, ...orders]));
                    this.contractId.set(order.id);
                },
                error: (error) => this.saveError.set(error.status === 409 ? 'Este pedido não está mais aberto. As alterações não foram gravadas.' : 'Não foi possível salvar o pedido manual. Tente novamente.')
            });
    }

    openCancellation(): void {
        if (this.saving() || this.cancelling() || (this.contractId() ?? this.selectedOrder()?.id) == null) return;
        this.cancellationReason = '';
        this.cancellationError.set('');
        this.cancellationVisible.set(true);
    }

    cancelOrder(): void {
        const id = this.contractId() ?? this.selectedOrder()?.id;
        const reason = this.cancellationReason.trim();
        if (!this.cancellationVisible() || this.cancelling() || id == null || !reason || reason.length > 2000) return;
        this.cancellationError.set('');
        this.cancelling.set(true);
        this.service
            .cancel(id, reason)
            .pipe(
                takeUntilDestroyed(this.destroyRef),
                finalize(() => this.cancelling.set(false))
            )
            .subscribe({
                next: () => {
                    this.orders.update((orders) => orders.map((order) => (order.id === id ? { ...order, status: 'cancelled' } : order)));
                    this.cancellationVisible.set(false);
                    this.dialogVisible.set(false);
                },
                error: (error) => {
                    if (error.status === 409) {
                        this.cancellationVisible.set(false);
                        this.dialogVisible.set(false);
                        this.orderError.set('Este pedido não está mais aberto.');
                        this.loadOrders();
                        return;
                    }
                    this.cancellationError.set('Não foi possível cancelar o pedido. Tente novamente.');
                }
            });
    }
}

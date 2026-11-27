import { DOCUMENT, formatDate } from '@angular/common';
import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { StatusVisitEnum } from '@/app/models/crm/visit/status.visit.enum';
import { VisitService } from '@/app/services/crm/visit/visit.service';
import { ButtonModule } from 'primeng/button';
import { DatePickerModule } from 'primeng/datepicker';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { TableModule } from 'primeng/table';
import printJS from 'print-js';
import { finalize } from 'rxjs';
import { Salesperson } from '@/app/models/crm/salesperson';
import { VisitReport } from '@/app/models/crm/visit/visit.report';
import { IVisitfilterReport } from '@/app/interfaces/crm/i.visit.filter.report';

interface VisitReportDraft {
    id: number | null;
    clientId: number | null;
    clientName: string;
    salespersonId: number | null;
    status: StatusVisitEnum | null;
    start: Date | null;
    end: Date | null;
}

const DEFAULT_FILTERS: VisitReportDraft = {
    id: null,
    status: null,
    start: null,
    end: null,
    salespersonId: null,
    clientId: null,
    clientName: ''
};

@Component({
    selector: 'p-report-visit',
    standalone: true,
    imports: [FormsModule, ButtonModule, DialogModule, InputTextModule, SelectModule, TableModule, DatePickerModule],
    templateUrl: './report.visit.component.html',
    styleUrl: './report.visit.component.scss'
})
export default class ReportVisitComponent implements OnInit {
    private readonly visitService = inject(VisitService);
    private readonly visits = signal<VisitReport[]>([]);
    readonly salespeople = signal<Salesperson[]>([]);

    readonly loading = signal(false);
    readonly error = signal('');
    readonly filterError = signal('');

    private readonly destroyRef = inject(DestroyRef);
    private readonly document = inject(DOCUMENT);

    readonly printError = signal('');
    private readonly filters = signal<VisitReportDraft>(DEFAULT_FILTERS);
    private requestFilters: IVisitfilterReport = {};
    readonly dialogVisible = signal(false);
    draft: VisitReportDraft = { ...DEFAULT_FILTERS };
    readonly hasFilters = computed(() => Object.values(this.filters()).some((value) => value !== null));
    readonly statuses = [
        { value: StatusVisitEnum.AGENDA, label: 'Agendada' },
        { value: StatusVisitEnum.OPEN, label: 'Iniciada' },
        { value: StatusVisitEnum.CLOSE, label: 'Concluída' }
    ];
    readonly columns = ['Código da visita', 'Data da visita', 'Cliente', 'Vendedor', 'Situação'];
    readonly rows = computed(() =>
        this.visits().map((visit) => [
            String(visit.id),
            visit.dateVisit ? formatDate(visit.dateVisit, 'dd/MM/yyyy HH:mm', 'pt-BR') : '—',
            visit.clientName || '—',
            visit.salespersonName || '—',
            this.statuses.find(({ value }) => value === visit.status)?.label ?? visit.status
        ])
    );

    openFilters(): void {
        this.draft = { ...this.filters() };
        this.filterError.set('');
        this.dialogVisible.set(true);
    }

    clearDraft(): void {
        this.draft = { ...DEFAULT_FILTERS };
        this.filterError.set('');
    }

    ngOnInit(): void {
        this.visitService
            .registerSalespersons()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe({
                next: (salespeople) => this.salespeople.set(salespeople),
                error: () => this.salespeople.set([])
            });
    }

    searchVisits(): void {
        if (this.loading()) return;

        const { start, end, id, clientId, clientName, salespersonId, status } = this.draft;
        const dateVisitStart = start ? formatDate(start, 'yyyy-MM-dd', 'pt-BR') : undefined;
        const dateVisitEnd = end ? formatDate(end, 'yyyy-MM-dd', 'pt-BR') : undefined;
        if (dateVisitStart && dateVisitEnd && dateVisitStart > dateVisitEnd) {
            this.filterError.set('A data final deve ser igual ou posterior à data inicial.');
            return;
        }

        this.requestFilters = {
            id: id ?? undefined,
            clientId: clientId ?? undefined,
            clientName: clientName ?? '',
            salespersonId: salespersonId === null ? undefined : String(salespersonId),
            status: status ?? undefined,
            dateVisitStart,
            dateVisitEnd
        };
        this.filters.set({ ...this.draft });
        this.filterError.set('');
        this.dialogVisible.set(false);
        this.load();
    }

    load(): void {
        if (this.loading()) return;

        this.error.set('');
        this.loading.set(true);

        this.visitService
            .report(this.requestFilters)
            .pipe(
                takeUntilDestroyed(this.destroyRef),
                finalize(() => this.loading.set(false))
            )
            .subscribe({
                next: (visits) => this.visits.set(visits.body ?? []),
                error: () => this.error.set('Não foi possível carregar o relatório de visitas.')
            });
    }

    print(): void {
        this.printError.set('');
        const content = this.document.createElement('section');
        const title = this.document.createElement('h1');
        title.textContent = 'Relatório de visitas';
        content.append(title);

        const table = this.document.createElement('table');
        const header = table.createTHead().insertRow();
        for (const column of this.columns) {
            const cell = this.document.createElement('th');
            cell.scope = 'col';
            cell.textContent = column;
            header.append(cell);
        }
        const body = table.createTBody();
        for (const cells of this.rows()) {
            const row = body.insertRow();
            for (const value of cells) row.insertCell().textContent = value;
        }
        content.append(table);

        printJS({
            printable: content.outerHTML,
            type: 'raw-html',
            documentTitle: 'Relatório de visitas',
            style: 'table { width: 100%; border-collapse: collapse; } th, td { border: 1px solid #aaa; padding: 6px; text-align: left; } tr { break-inside: avoid; }',
            onError: () => this.printError.set('Não foi possível abrir a impressão do relatório.')
        });
    }
}

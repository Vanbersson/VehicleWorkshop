import { DOCUMENT, formatDate } from '@angular/common';
import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { StatusVisitEnum } from '@/app/models/crm/visit/status.visit.enum';
import { VisitReport } from '@/app/models/crm/visit/visit.report';
import { VisitService } from '@/app/services/crm/visit/visit.service';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { TableModule } from 'primeng/table';
import printJS from 'print-js';
import { finalize } from 'rxjs';

interface VisitReportFilters {
    start: string;
    end: string;
    clientSearch: string;
    visitCode: string;
    salesperson: string | null;
    status: StatusVisitEnum | null;
}

const DEFAULT_FILTERS: VisitReportFilters = { start: '', end: '', clientSearch: '', visitCode: '', salesperson: null, status: null };

@Component({
    selector: 'p-report-visit',
    standalone: true,
    imports: [FormsModule, ButtonModule, DialogModule, InputTextModule, SelectModule, TableModule],
    templateUrl: './report.visit.component.html',
    styleUrl: './report.visit.component.scss'
})
export default class ReportVisitComponent implements OnInit {
    private readonly visitService = inject(VisitService);
    private readonly destroyRef = inject(DestroyRef);
    private readonly document = inject(DOCUMENT);
    private readonly visits = signal<VisitReport[]>([]);

    readonly loading = signal(false);
    readonly error = signal('');
    readonly printError = signal('');
    private readonly filters = signal<VisitReportFilters>(DEFAULT_FILTERS);
    readonly dialogVisible = signal(false);
    readonly filterError = signal('');
    draft: VisitReportFilters = { ...DEFAULT_FILTERS };
    readonly hasFilters = computed(() => Object.values(this.filters()).some((value) => !!value));
    readonly statuses = [
        { value: StatusVisitEnum.AGENDA, label: 'Agendada' },
        { value: StatusVisitEnum.OPEN, label: 'Iniciada' },
        { value: StatusVisitEnum.CLOSE, label: 'Concluída' }
    ];
    readonly columns = ['Código da visita', 'Data da visita', 'Cliente', 'Vendedor', 'Situação'];
    readonly salespeople = computed(() =>
        [
            ...new Set(
                this.visits()
                    .map((visit) => visit.salespersonName)
                    .filter(Boolean)
            )
        ].sort((a, b) => a.localeCompare(b, 'pt-BR'))
    );
    readonly rows = computed(() => {
        const { start, end, salesperson, status, clientSearch, visitCode } = this.filters();
        const client = this.normalizeName(clientSearch);
        const clientCode = /^\d+$/.test(client) ? Number(client) : null;
        const code = visitCode.trim();

        return this.visits()
            .filter((visit) => (!salesperson || visit.salespersonName === salesperson) && (!status || visit.status === status))
            .filter((visit) => !code || (/^\d+$/.test(code) && visit.id === Number(code)))
            .filter((visit) => !client || (clientCode !== null && visit.clientId === clientCode) || this.normalizeName(visit.clientName).includes(client))
            .map((visit) => {
                const date = visit.dateVisit ? new Date(visit.dateVisit) : null;
                const validDate = date && !Number.isNaN(date.getTime());
                return {
                    day: validDate ? formatDate(date, 'yyyy-MM-dd', 'pt-BR') : '',
                    timestamp: validDate ? date.getTime() : Number.NEGATIVE_INFINITY,
                    cells: [String(visit.id ?? '—'), validDate ? formatDate(date, 'dd/MM/yyyy HH:mm', 'pt-BR') : '—', visit.clientName || '—', visit.salespersonName || '—', this.statuses.find((item) => item.value === visit.status)?.label ?? '—']
                };
            })
            .filter(({ day }) => (!start || day >= start) && (!end || (!!day && day <= end)))
            .sort((a, b) => b.timestamp - a.timestamp);
    });

    openFilters(): void {
        this.draft = { ...this.filters() };
        this.filterError.set('');
        this.dialogVisible.set(true);
    }

    clearDraft(): void {
        this.draft = { ...DEFAULT_FILTERS };
        this.filterError.set('');
    }

    applyFilters(): void {
        const { start, end } = this.draft;
        if (start && end && start > end) {
            this.filterError.set('A data final deve ser igual ou posterior à data inicial.');
            return;
        }

        this.filters.set({ ...this.draft, clientSearch: this.draft.clientSearch.trim(), visitCode: this.draft.visitCode.trim() });
        this.dialogVisible.set(false);
    }

    private normalizeName(value: string | null): string {
        return (value ?? '').trim().normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase('pt-BR');
    }

    ngOnInit(): void {
        this.load();
    }

    load(): void {
        if (this.loading()) return;

        this.error.set('');
        this.loading.set(true);
        this.visitService
            .report()
            .pipe(
                takeUntilDestroyed(this.destroyRef),
                finalize(() => this.loading.set(false))
            )
            .subscribe({
                next: (visits) => this.visits.set(visits),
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
        for (const { cells } of this.rows()) {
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

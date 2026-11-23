import { registerLocaleData } from '@angular/common';
import localePt from '@angular/common/locales/pt';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StatusVisitEnum } from '@/app/models/crm/visit/status.visit.enum';
import { VisitReport } from '@/app/models/crm/visit/visit.report';
import { VisitService } from '@/app/services/crm/visit/visit.service';
import { of } from 'rxjs';
import ReportVisitComponent from './report.visit.component';

describe('ReportVisitComponent', () => {
    const completed: VisitReport = { id: 12, clientId: 40, clientName: 'São José', salespersonName: 'Ana', status: StatusVisitEnum.CLOSE, dateVisit: new Date(2026, 10, 19, 12) };
    const open: VisitReport = { id: 13, clientId: null, clientName: 'São Paulo', salespersonName: 'Bruno', status: StatusVisitEnum.OPEN, dateVisit: null };
    let component: ReportVisitComponent;
    let fixture: ComponentFixture<ReportVisitComponent>;

    beforeEach(async () => {
        registerLocaleData(localePt);
        await TestBed.configureTestingModule({
            imports: [ReportVisitComponent],
            providers: [{ provide: VisitService, useValue: { report: () => of([completed, open]) } }]
        }).compileComponents();

        fixture = TestBed.createComponent(ReportVisitComponent);
        component = fixture.componentInstance;
        await fixture.whenStable();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('combines the visit date and client name or code with the other filters', () => {
        component.openFilters();
        component.draft.clientSearch = 'sao';
        component.applyFilters();
        expect(component.rows().length).toBe(2);

        component.openFilters();
        component.draft.end = '2026-11-19';
        component.applyFilters();
        expect(component.rows().map(({ cells }) => cells[0])).toEqual(['12']);

        component.openFilters();
        Object.assign(component.draft, { start: '2026-11-19', clientSearch: '40', salesperson: 'Ana', status: StatusVisitEnum.CLOSE, visitCode: '12' });
        component.applyFilters();
        expect(component.rows().map(({ cells }) => cells[0])).toEqual(['12']);

        component.openFilters();
        component.draft.visitCode = '13';
        component.applyFilters();
        expect(component.rows()).toEqual([]);
    });

    it('keeps the current results while editing, canceling or submitting an invalid period', () => {
        component.openFilters();
        component.draft.visitCode = '12';
        expect(component.rows().length).toBe(2);
        component.applyFilters();
        expect(component.dialogVisible()).toBeFalse();

        component.openFilters();
        component.clearDraft();
        Object.assign(component.draft, { start: '2026-11-20', end: '2026-11-19' });
        component.applyFilters();
        expect(component.dialogVisible()).toBeTrue();
        expect(component.filterError()).toBeTruthy();
        expect(component.rows().map(({ cells }) => cells[0])).toEqual(['12']);

        component.dialogVisible.set(false);
        component.openFilters();
        expect(component.draft.visitCode).toBe('12');
        expect(component.filterError()).toBe('');
    });
});

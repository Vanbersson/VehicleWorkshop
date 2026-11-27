import { registerLocaleData } from '@angular/common';
import { HttpResponse } from '@angular/common/http';
import localePt from '@angular/common/locales/pt';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StatusVisitEnum } from '@/app/models/crm/visit/status.visit.enum';
import { VisitReport } from '@/app/models/crm/visit/visit.report';
import { VisitService } from '@/app/services/crm/visit/visit.service';
import { of } from 'rxjs';
import ReportVisitComponent from './report.visit.component';

describe('ReportVisitComponent', () => {
    const completed: VisitReport = { id: 12, clientName: 'São José', salespersonName: 'Ana', status: StatusVisitEnum.CLOSE, dateVisit: null };
    let fixture: ComponentFixture<ReportVisitComponent>;
    let component: ReportVisitComponent;
    let report: jasmine.Spy<VisitService['report']>;

    beforeEach(async () => {
        registerLocaleData(localePt);
        report = jasmine.createSpy<VisitService['report']>('report').and.returnValue(of(new HttpResponse({ body: [completed] })));
        await TestBed.configureTestingModule({
            imports: [ReportVisitComponent],
            providers: [{ provide: VisitService, useValue: { report, registerSalespersons: () => of([]) } }]
        }).compileComponents();

        fixture = TestBed.createComponent(ReportVisitComponent);
        component = fixture.componentInstance;
        await fixture.whenStable();
    });

    it('sends the selected filters when the form is submitted and displays the returned visit', () => {
        expect(report).not.toHaveBeenCalled();
        component.openFilters();
        Object.assign(component.draft, {
            start: new Date(2026, 10, 19),
            end: new Date(2026, 10, 20),
            id: 12,
            clientId: 40,
            salespersonId: 7,
            status: StatusVisitEnum.CLOSE
        });
        fixture.detectChanges();
        const submit = (fixture.nativeElement as HTMLElement).querySelector<HTMLButtonElement>('button[type="submit"]');
        expect(submit).not.toBeNull();
        submit?.click();

        expect(report).toHaveBeenCalledOnceWith({
            dateVisitStart: '2026-11-19',
            dateVisitEnd: '2026-11-20',
            id: 12,
            clientId: 40,
            salespersonId: '7',
            status: StatusVisitEnum.CLOSE
        });
        expect(component.rows()).toEqual([['12', '—', 'São José', 'Ana', 'Concluída']]);
        expect(component.dialogVisible()).toBeFalse();
    });

    it('keeps the previous results and filters when an invalid period is submitted', () => {
        component.openFilters();
        component.draft.id = 12;
        component.searchVisits();

        component.openFilters();
        component.clearDraft();
        Object.assign(component.draft, { start: new Date(2026, 10, 20), end: new Date(2026, 10, 19) });
        component.searchVisits();
        expect(report).toHaveBeenCalledTimes(1);
        expect(component.dialogVisible()).toBeTrue();
        expect(component.filterError()).toBeTruthy();
        expect(component.rows().map((cells) => cells[0])).toEqual(['12']);

        component.openFilters();
        expect(component.draft.id).toBe(12);
        expect(component.filterError()).toBe('');
    });
});

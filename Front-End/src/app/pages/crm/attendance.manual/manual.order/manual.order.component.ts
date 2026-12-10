import type { ManualOrderValues } from '@/app/interfaces/crm/attendance.manual/manual.order.values';
import { Component, DestroyRef, inject, Input, OnInit, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MultiSelectModule } from 'primeng/multiselect';
import { finalize, lastValueFrom } from 'rxjs';
import { CustomerAttendanceService } from '@/app/services/crm/customer.attendance.service';

import { CompanyService } from '@/app/services/company.service';
import { BrandService } from '@/app/services/brand/brand.service';
import { StorageService } from '@/app/services/storage/storage.service';
import { ManualOrderBranding, manualOrderLogoUrl } from '@/app/pages/crm/attendance.manual/manual.order.print/manual.order.branding';
import { ClientCompany } from '@/app/models/client.company';
import { Salesperson } from '@/app/models/crm/salesperson';
import { FilterClientComponent } from '@/app/components/filter.client/filter.client.component';
import { manualOrderClientValues } from './manual.order.prefill';
import { ManualOrderPrintComponent } from '@/app/pages/crm/attendance.manual/manual.order.print/manual.order.print.component';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { SelectModule } from 'primeng/select';
import { TextareaModule } from 'primeng/textarea';
import { MANUAL_ORDER_SECTIONS } from './manual.order.fields';
import { manualOrderTotals } from '@/app/pages/crm/attendance.manual/manual.order.print/manual.order.print';
import { IAttendanceManualDetail } from '@/app/interfaces/crm/attendance.manual/i.attendance.manual.detail';
import { ISalespersonType } from '@/app/interfaces/salesperson/i.salesperson.type';
import { YesNotEnum } from '@/app/models/yes.not.enum';
import { SalespersonService } from '@/app/services/salesperson/salesperson.service';

@Component({
    selector: 'p-manual-order',
    standalone: true,
    imports: [ManualOrderPrintComponent, FilterClientComponent, CommonModule, ReactiveFormsModule, ButtonModule, InputTextModule, InputNumberModule, SelectModule, MultiSelectModule, TextareaModule],
    templateUrl: './manual.order.component.html',
    styleUrl: './manual.order.component.scss'
})
export class ManualOrderComponent implements OnInit {
    @Input() saving = false;
    @Input() contractId: number | null = null;
    @Input() initialOrder: IAttendanceManualDetail | null = null;
    readonly saveRequested = output<ManualOrderValues>();
    readonly closeRequested = output<void>();
    readonly cancelRequested = output<void>();
    selectedClientId: number | null = null;
    
    readonly sections = MANUAL_ORDER_SECTIONS;

    readonly requiredValidator = Validators.required;
    readonly supportControls: Record<string, FormControl<string[]>> = {
        tipperSupports: new FormControl<string[]>([], { nonNullable: true }),
        canvasSupports: new FormControl<string[]>([], { nonNullable: true }),
        aluminumSupports: new FormControl<string[]>([], { nonNullable: true })
    };
    readonly form = this.createForm();
    readonly salespersonSelection = new FormControl<Salesperson | null>(null);
    readonly salespersons = signal<Salesperson[]>([]);
    readonly loadingSalespersons = signal(false);
    readonly salespersonLoadError = signal(false);
    private readonly destroyRef = inject(DestroyRef);

    readonly printing = signal(false);
    readonly printError = signal('');

    constructor(
        private companyService: CompanyService,
        private brandService: BrandService,
        private storageService: StorageService,
        private salespersonService: SalespersonService
    ) {
        this.salespersonSelection.valueChanges.pipe(takeUntilDestroyed()).subscribe((salesperson) => {
            this.form.controls['seller'].setValue(salesperson?.name ?? '');
            this.form.controls['seller'].markAsUntouched();
        });
        for (const [key, control] of Object.entries(this.supportControls)) {
            control.valueChanges.pipe(takeUntilDestroyed()).subscribe((values) => {
                this.form.controls[key].setValue(values.join(', '));
                this.form.controls[key].markAsDirty();
            });
        }
    }

    private createForm(): FormGroup<Record<string, FormControl<string | number | null>>> {
        const controls: Record<string, FormControl<string | number | null>> = {};
        for (const section of this.sections) {
            for (const field of section.fields) {
                const validator = ['client', 'seller', 'product', 'date'].includes(field.key) ? Validators.required : field.numeric ? Validators.min(0) : null;
                controls[field.key] = new FormControl<string | number | null>(field.numeric ? null : '', validator);
            }
        }
        return new FormGroup(controls);
    }

    ngOnInit(): void {
        this.form.patchValue({ quantity: 1, date: new Date().toLocaleDateString('pt-BR') });
        if (this.initialOrder) {
            this.selectedClientId = this.initialOrder.clientId;
            const values = this.initialOrder.orderData ?? {};
            this.form.patchValue(values);
            for (const [key, control] of Object.entries(this.supportControls)) {
                const supports = String(values[key] ?? '')
                    .split(',')
                    .map((value) => value.trim())
                    .filter(Boolean);
                control.setValue(supports, { emitEvent: false });
            }
        }
        if (this.contractId === null) this.loadSalespersons();
    }

    loadSalespersons(): void {
        if (this.loadingSalespersons()) return;
        this.salespersonLoadError.set(false);
        this.loadingSalespersons.set(true);
        const types: ISalespersonType = { typeSalesPart: YesNotEnum.NOT, typeSalesService: YesNotEnum.NOT, typeSalesVehicle: YesNotEnum.YES };
        this.salespersonService
            .filterType(types)
            .pipe(
                takeUntilDestroyed(this.destroyRef),
                finalize(() => this.loadingSalespersons.set(false))
            )
            .subscribe({
                next: (salespersons) => {
                    this.salespersons.set(salespersons);
                    const selected = salespersons.find((person) => person.id === this.initialOrder?.salespersonId);
                    if (selected) this.salespersonSelection.setValue(selected);
                },
                error: () => this.salespersonLoadError.set(true)
            });
    }

    get totals(): ReturnType<typeof manualOrderTotals> {
        return manualOrderTotals(this.form.getRawValue());
    }

    private async loadBranding(): Promise<ManualOrderBranding> {
        const companyId = this.storageService.companyId;
        const resaleId = this.storageService.resaleId;
        if (!companyId || !resaleId) throw new Error('Não foi possível identificar a revenda do atendimento.');
        const resales = await lastValueFrom(this.companyService.resales(companyId));
        const resale = resales.find((item) => item.id === resaleId && item.companyId === companyId);
        if (!resale) throw new Error('Não foi possível localizar a revenda do atendimento.');
        const brands = resale.brandId != null ? await lastValueFrom(this.brandService.listAll()) : [];
        const brand = brands.find((item) => item.id === resale.brandId);
        if (resale.brandId != null && !brand) throw new Error('Não foi possível localizar a marca vinculada à revenda.');
        return { resaleName: resale.name, resaleLogo: manualOrderLogoUrl(resale.logoUrl), brandName: brand?.name, brandLogo: manualOrderLogoUrl(brand?.logoUrl) };
    }

    selectClient(client: ClientCompany): void {
        this.selectedClientId = client.id;
        this.form.patchValue(manualOrderClientValues(client));
    }

    save(): void {
        if (this.saving || this.printing() || this.contractId !== null) return;
        const salespersonId = this.salespersonSelection.value?.id;
        if (!this.selectedClientId || !salespersonId) {
            this.printError.set('Selecione um cliente e um vendedor cadastrados.');
            return;
        }
        if (!this.validate()) return;
        const values = this.form.getRawValue();
        delete values['contract'];
        this.saveRequested.emit({ ...values, clientId: this.selectedClientId, salespersonId });
    }

    async print(printer: ManualOrderPrintComponent): Promise<void> {
        const contractId = this.contractId ?? this.initialOrder?.id;
        if (this.saving || this.printing() || contractId == null) return;
        if (!this.initialOrder && !this.validate()) return;
        const values = this.contractId === null ? (this.initialOrder?.orderData ?? {}) : this.form.getRawValue();
        this.printError.set('');
        this.printing.set(true);
        try {
            const branding = await this.loadBranding();
            await printer.print({ ...values, contract: contractId }, branding);
        } catch (error: unknown) {
            this.printError.set(error instanceof Error ? error.message : 'Não foi possível preparar a impressão. Tente novamente.');
        } finally {
            this.printing.set(false);
        }
    }

    private validate(): boolean {
        this.form.markAllAsTouched();
        this.printError.set('');
        if (this.form.invalid || ['client', 'seller', 'product', 'date'].some((key) => !String(this.form.controls[key].value ?? '').trim())) {
            this.printError.set('Preencha cliente, responsável pelas vendas, produto e data. Os valores não podem ser negativos.');
            return false;
        }
        const values = this.form.getRawValue();
        const subtotal = Number(values['quantity']) * Number(values['unitPrice']);
        if (Number(values['discount']) > Math.round(subtotal * 100) / 100) {
            this.printError.set('Informe o produto e um desconto que não ultrapasse o valor de cada item.');
            return false;
        }
        return true;
    }
}

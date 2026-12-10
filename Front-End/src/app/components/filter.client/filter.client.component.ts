import { Component, EventEmitter, Input, Output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormGroup, FormControl, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { HttpResponse } from '@angular/common/http';
import { lastValueFrom } from 'rxjs';
//PrimeNG
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { TableModule } from 'primeng/table';
import { InputTextModule } from 'primeng/inputtext';
import { InputGroupModule } from 'primeng/inputgroup';
import { DialogModule } from 'primeng/dialog';
import { InputMaskModule } from 'primeng/inputmask';
import { InputNumberModule } from 'primeng/inputnumber';
import { RadioButtonModule } from 'primeng/radiobutton';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { ClientCompany } from '@/app/models/client.company';
import { StatusEnabDisabEnum } from '@/app/models/status-enab-disab-enum';
import { ClientCompanyService } from '@/app/services/client/client.company.service';
import { StatusSuccessError } from '@/app/models/status-suc-err';



@Component({
    selector: 'app-filterclient',
    standalone: true,
    imports: [TagModule, CommonModule, DialogModule, ButtonModule, ToastModule,
        TableModule, InputTextModule, InputGroupModule, ReactiveFormsModule,
        FormsModule, InputMaskModule, InputNumberModule, RadioButtonModule, InputIconModule, IconFieldModule],
    templateUrl: './filter.client.component.html',
    styleUrl: './filter.client.component.scss',
    providers: [MessageService]
})
export class FilterClientComponent {
    @Output() public outputClient = new EventEmitter<ClientCompany>();
    @Input() isDisabled: boolean = false;
    @Input() buttonLabel = '';
    @Input() highlighted = false;

    readonly loading = signal(false);
    readonly searched = signal(false);
    resultQuery = '';
    enabled = StatusEnabDisabEnum.ENABLED;
    disabled = StatusEnabDisabEnum.DISABLED;

    //Filter Client
    listClientFilter = signal<ClientCompany[]>([]);

    dialogSelectClientCompany: ClientCompany | null = null;
    dialogVisibleClientCompany: boolean = false;
    formClientCompanyFilter = new FormGroup({
        clientCompanyId: new FormControl<number | null>(null),
        clientCompanyFantasia: new FormControl<string>(''),
        clientCompanyName: new FormControl<string>(''),
        clientCompanyCnpj: new FormControl<string>(''),
        clientCompanyCpf: new FormControl<string>(''),
        clientCompanyRg: new FormControl<string | null>(null),
        clientCompanyTipo: new FormControl<string>('j')
    });

    constructor(
        private clientService: ClientCompanyService,
        private messageService: MessageService,
    ) { }

    //Filter Client
    public showDialogFilterClientCompany() {
        if (this.isDisabled) return;
        this.dialogVisibleClientCompany = true;
        this.cleanAll();
        this.dialogSelectClientCompany = null;
    }

    public hideDialogFilterClientCompany() {
        this.dialogVisibleClientCompany = false;
        this.loading.set(false);
    }

    public async selectClientCompany() {
        if (this.isDisabled || this.loading()) return;
        if (this.dialogSelectClientCompany) {
            if (this.dialogSelectClientCompany.status == this.enabled) {
                this.outputClient.emit(this.dialogSelectClientCompany);
                this.dialogVisibleClientCompany = false;
            }
        }
    }

    maskCNPJ(cnpj: string): string {
        if (cnpj == '') return '';
        const CNPJ = cnpj.substring(0, 2) + '.' + cnpj.substring(2, 5) + '.' + cnpj.substring(5, 8) + '/' + cnpj.substring(8, 12) + '-' + cnpj.substring(12, 14);
        return CNPJ;
    }

    maskCPF(cpf: string): string {
        if (cpf == '') return '';
        const CPF = cpf.substring(0, 3) + '.' + cpf.substring(3, 6) + '.' + cpf.substring(6, 9) + '-' + cpf.substring(9, 11);
        return CPF;
    }

    cleanAll() {
        this.resultQuery = '';
        this.loading.set(false);
        this.searched.set(false);
        this.dialogSelectClientCompany = null;
        this.formClientCompanyFilter.patchValue({
            clientCompanyId: null,
            clientCompanyFantasia: '',
            clientCompanyName: '',
            clientCompanyCnpj: '',
            clientCompanyCpf: '',
            clientCompanyRg: null,
            clientCompanyTipo: 'j'
        });
        this.listClientFilter.set([]);
    }

    public async filterClientCompany(): Promise<void> {
        if (this.loading() || this.isDisabled) return;

        this.dialogSelectClientCompany = null;
        this.resultQuery = '';
        this.listClientFilter.set([]);
        
        const value = this.formClientCompanyFilter.getRawValue();

        const hasId = value.clientCompanyId;
        const type = value.clientCompanyTipo === 'j';
        const name = value.clientCompanyName?.trim();
        const fantasia = value.clientCompanyFantasia?.trim();
        const document = type ? value.clientCompanyCnpj : value.clientCompanyCpf;

        if (!hasId && !fantasia && !name && !document) {
            this.messageService.add({ severity: 'error', summary: 'Erro', detail: 'Informe um código, nome, fantasia ou documento para pesquisar.', icon: 'pi pi-times' });
            return;
        }
        this.loading.set(true);
        this.searched.set(true);

        if (hasId) {
            const result = await this.filterId(hasId);
            this.listClientFilter.set(result.body ? [result.body] : []);
        } else if (fantasia) {
            const result = type ? await this.filterJFantasia(fantasia) : await this.filterFFantasia(fantasia);
            this.listClientFilter.set(result);
        } else if (name) {
            const result = type ? await this.filterJName(name) : await this.filterFName(name);
            this.listClientFilter.set(result);
        } else if (document) {
            const result = type ? await this.filterCNPJ(document!) : await this.filterCPF(document!);
            this.listClientFilter.set(result.body ? [result.body] : []);
        }
        this.loading.set(false);
        this.searched.set(false);
    }

    private async filterId(id: number): Promise<HttpResponse<ClientCompany>> {
        try {
            return await lastValueFrom(this.clientService.filterId(id));
        } catch (error: any) {
            this.messageService.add({ severity: 'error', summary: 'Erro', detail: error.error.message, icon: 'pi pi-times' });
            return error;
        }
    }
    private async filterJFantasia(fantasia: string): Promise<ClientCompany[]> {
        try {
            return await lastValueFrom(this.clientService.filterJFantasia(fantasia));
        } catch (error: any) {
            this.messageService.add({ severity: 'error', summary: 'Erro', detail: error.error.message, icon: 'pi pi-times' });
            return error;
        }
    }
    private async filterFFantasia(fantasia: string): Promise<ClientCompany[]> {
        try {
            return await lastValueFrom(this.clientService.filterFFantasia(fantasia));
        } catch (error: any) {
            this.messageService.add({ severity: 'error', summary: 'Erro', detail: error.error.message, icon: 'pi pi-times' });
            return [];
        }
    }
    private async filterJName(name: string): Promise<ClientCompany[]> {
        try {
            return await lastValueFrom(this.clientService.filterJName(name));
        } catch (error: any) {
            this.messageService.add({ severity: 'error', summary: 'Erro', detail: error.error.message, icon: 'pi pi-times' });
            return [];
        }
    }
    private async filterFName(name: string): Promise<ClientCompany[]> {
        try {
            return await lastValueFrom(this.clientService.filterFName(name));
        } catch (error: any) {
            this.messageService.add({ severity: 'error', summary: 'Erro', detail: error.error.message, icon: 'pi pi-times' });
            return [];
        }
    }
    private async filterCNPJ(cnpj: string): Promise<HttpResponse<ClientCompany>> {
        try {
            return await lastValueFrom(this.clientService.filterCNPJ(cnpj));
        } catch (error: any) {
            this.messageService.add({ severity: 'error', summary: 'Erro', detail: error.error.message, icon: 'pi pi-times' });
            return error;
        }
    }
    private async filterCPF(cpf: string): Promise<HttpResponse<ClientCompany>> {
        try {
            return await lastValueFrom(this.clientService.filterCPF(cpf));
        } catch (error: any) {
            this.messageService.add({ severity: 'error', summary: 'Erro', detail: error.error.message, icon: 'pi pi-times' });
            return error;
        }
    }
}

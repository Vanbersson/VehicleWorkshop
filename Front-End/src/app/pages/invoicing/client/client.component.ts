import { Component, DoCheck, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpResponse } from '@angular/common/http';
import { lastValueFrom } from 'rxjs';

import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { InputMaskModule } from 'primeng/inputmask';
import { InputGroupModule } from 'primeng/inputgroup';
import { InputGroupAddonModule } from 'primeng/inputgroupaddon';
import { InputIconModule } from 'primeng/inputicon';
import { ButtonModule } from 'primeng/button';
import { Table, TableModule } from 'primeng/table';
import { IconFieldModule } from 'primeng/iconfield';
import { DialogModule } from 'primeng/dialog';
import { SelectModule } from 'primeng/select';
import { MultiSelectModule } from 'primeng/multiselect';
import { TabsModule } from 'primeng/tabs';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ToastModule } from 'primeng/toast';
import { ConfirmationService, MessageService } from 'primeng/api';
import { RadioButtonModule } from 'primeng/radiobutton';
import { DatePickerModule } from 'primeng/datepicker';
import { TagModule } from 'primeng/tag';

import { ClientCompany } from '@/app/models/client.company';
import { ClientCategory } from '@/app/models/client.category';
import { StatusEnabDisabEnum } from '@/app/models/status-enab-disab-enum';
import { FisJurEnum } from '@/app/models/fis.jur.enum';
import { ITypeClient } from '@/app/interfaces/i.type.client';
import { CEPService } from '@/app/services/cep/cep.service';
import { LoadingService } from '@/app/services/loading/loading.service';
import { ClientCompanyService } from '@/app/services/client/client.company.service';
import { CliForEnum } from '@/app/models/cli.for.enum';
import { MessageResponse } from '@/app/models/message-response';
import { ClientCategoryService } from '@/app/services/client/client.category.service';
import { FilterClientApolloComponent } from '@/app/components/filter.client.apollo/filter.client.apollo.component';
import { ClientCompanyRegion } from '@/app/models/client.company.region';
import { ClientCompanyRegionService } from '@/app/services/client/client.company.region';
import { SalespersonService } from '@/app/services/salesperson/salesperson.service';
import { Salesperson } from '@/app/models/crm/salesperson';
import { YesNotEnum } from '@/app/models/yes.not.enum';
import { ISalespersonType } from '@/app/interfaces/salesperson/i.salesperson.type';
import { CNPJService } from '@/app/services/cnpj/cnpj.service';

@Component({
    selector: 'app-client',
    standalone: true,
    imports: [
        FormsModule,
        TagModule,
        CommonModule,
        TabsModule,
        ButtonModule,
        InputTextModule,
        TableModule,
        DatePickerModule,
        FilterClientApolloComponent,
        SelectModule,
        InputNumberModule,
        MultiSelectModule,
        IconFieldModule,
        InputIconModule,
        DialogModule,
        InputMaskModule,
        InputGroupModule,
        InputGroupAddonModule,
        ConfirmDialogModule,
        ToastModule,
        RadioButtonModule,
        ReactiveFormsModule
    ],
    templateUrl: './client.component.html',
    styleUrl: './client.component.scss',
    providers: [ConfirmationService, MessageService]
})
export default class ClientComponent implements OnInit {
    activeTab: number = 0;
    categories = signal<ClientCategory[]>([]);
    clients = signal<ClientCompany[]>([]);
    client!: ClientCompany;
    isClientNew = signal(true);
    readonly loadingSearchCNPJ = signal(false);
    readonly loadingSearchCEP = signal(false);

    enabled = StatusEnabDisabEnum.ENABLED;
    disabled = StatusEnabDisabEnum.DISABLED;
    readonly loadingClients = signal(false);
    readonly loadError = signal('');
    selectedStatus: StatusEnabDisabEnum | null = null;
    readonly statusOptions = [
        { label: 'Habilitado', value: StatusEnabDisabEnum.ENABLED },
        { label: 'Desabilitado', value: StatusEnabDisabEnum.DISABLED }
    ];
    clifor: ITypeClient[] = [];

    fisica = FisJurEnum.FISICA;
    juridica = FisJurEnum.JURIDICA;
    outras = FisJurEnum.OUTRAS;

    formClient = new FormGroup({
        id: new FormControl<number | null>({ value: null, disabled: true }),
        status: new FormControl<StatusEnabDisabEnum>(StatusEnabDisabEnum.ENABLED, Validators.required),
        fantasia: new FormControl<string>(''),
        region: new FormControl<ClientCompanyRegion | null>(null),
        name: new FormControl<string>('', Validators.required),
        category: new FormControl<ClientCategory | null>(null, Validators.required),
        clifor: new FormControl<ITypeClient | null>(null, Validators.required),
        fisjur: new FormControl<string>(FisJurEnum.FISICA),
        cnpj: new FormControl<string>(''),
        searchCNPJ: new FormControl<string>(''),
        ie: new FormControl<string>(''),
        im: new FormControl<string>(''),
        cpf: new FormControl<string>(''),
        rg: new FormControl<string | null>(null),
        rgExpedidor: new FormControl<string>(''),
        dateBirth: new FormControl<Date | string>(''),
        dddPhone: new FormControl<string | null>(null),
        phone: new FormControl<string | null>(null),
        dddCellphone: new FormControl<string | null>(null),
        cellphone: new FormControl<string | null>(null),
        emailHome: new FormControl<string>(''),
        emailWork: new FormControl<string>(''),
        zipCode: new FormControl<string>('', Validators.required),
        address: new FormControl<string>('', Validators.required),
        addressNumber: new FormControl<string | null>(null),
        state: new FormControl<string>('', Validators.required),
        city: new FormControl<string>('', Validators.required),
        neighborhood: new FormControl<string>('', Validators.required),
        addressComplement: new FormControl<string>(''),
        contactName: new FormControl<string>(''),
        contactEmail: new FormControl<string>(''),
        contactDDDPhone: new FormControl<string | null>(null),
        contactPhone: new FormControl<string | null>(null),
        contactDDDCellphone: new FormControl<string | null>(null),
        contactCellphone: new FormControl<string | null>(null)
    });

    //Dialog edit
    visibleDialog: boolean = false;
    showJuridica = signal(false);
    showFisica = signal(false);
    editCNPJCPF = signal(true);

    regions = signal<ClientCompanyRegion[]>([]);
    salespersons = signal<Salesperson[]>([]);

    constructor(
        private salespersonService: SalespersonService,
        private loadingService: LoadingService,
        private categoryService: ClientCategoryService,
        private cepService: CEPService,
        private confirmationService: ConfirmationService,
        private messageService: MessageService,
        private cnpjService: CNPJService,
        private clientService: ClientCompanyService,
        private regionService: ClientCompanyRegionService
    ) { }
   
    ngOnInit(): void {
        this.clifor = [
            { type: CliForEnum.CLIENTE, value: CliForEnum.CLIENTE },
            { type: CliForEnum.FORNECEDOR, value: CliForEnum.FORNECEDOR },
            { type: CliForEnum.AMBOS, value: CliForEnum.AMBOS }
        ];
        this.init();
    }

    changeTabs(index: any) {
        this.activeTab = index as number;
    }

    private async init() {
        //List all client
        await this.loadClients()

        const resultCate = await this.listAllCategories();
        this.categories.set(resultCate.body?.data);

        this.regions.set(await this.listAllRegions());
        this.salespersons.set(await this.loadSalespersons());
    }

    private async loadSalespersons(): Promise<Salesperson[]> {
        try {
            const types: ISalespersonType = { typeSalesPart: YesNotEnum.YES, typeSalesService: YesNotEnum.YES, typeSalesVehicle: YesNotEnum.YES };
            return await lastValueFrom(this.salespersonService.filterType(types));

        } catch (error: any) {
            return []
        }
    }

    changeType() {
        this.activeTab = 0;
        if (this.formClient.value.fisjur == FisJurEnum.JURIDICA) {
            this.showJuridica.set(true);
            this.showFisica.set(false);
            this.addValidCNPJ();
            this.removeValidCPF();
            this.formClient.patchValue({ cnpj: '' });
        } else if (this.formClient.value.fisjur == FisJurEnum.FISICA) {
            this.showFisica.set(true);
            this.showJuridica.set(false);
            this.addValidCPF();
            this.removeValidCNPJ();
            this.formClient.patchValue({ cpf: '' });
        } else if (this.formClient.value.fisjur == FisJurEnum.OUTRAS) {
            this.showFisica.set(true);
            this.showJuridica.set(false);
            this.removeValidCNPJ();
            this.removeValidCPF();
            this.formClient.patchValue({ cpf: '00000000000' });
        }
    }

    async loadClients() {
        this.loadingClients.set(true);
        this.loadError.set('');
        try {
            const result = await lastValueFrom(this.clientService.listAll());
            this.clients.set(result);
        } catch (error: any) {
            this.messageService.add({ severity: 'error', summary: 'Erro', detail: error.error.message, icon: 'pi pi-times' });
        } finally {
            this.loadingClients.set(false);
        }
    }
    clearFilters(table: Table, search: HTMLInputElement): void {
        table.clear();
        search.value = '';
        this.selectedStatus = null;
    }

    private addValidCNPJ() {
        this.formClient.controls['cnpj'].addValidators(Validators.required);
        this.formClient.controls['cnpj'].updateValueAndValidity();
    }

    private removeValidCNPJ() {
        this.formClient.controls['cnpj'].removeValidators(Validators.required);
        this.formClient.controls['cnpj'].updateValueAndValidity();
    }

    private addValidCPF() {
        this.formClient.controls['cpf'].addValidators(Validators.required);
        this.formClient.controls['cpf'].updateValueAndValidity();
    }

    private removeValidCPF() {
        this.formClient.controls['cpf'].removeValidators(Validators.required);
        this.formClient.controls['cpf'].updateValueAndValidity();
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

    showDialog() {
        this.cleanFormClient();
        this.visibleDialog = true;
    }

    hideDialog() {
        this.visibleDialog = false;
    }

    newClient() {
        this.showDialog();
        this.activeTab = 0;
        this.enableClientCnpj();
        this.enableClientCpf();
        this.isClientNew.set(true);
        this.client = new ClientCompany();
        this.editCNPJCPF.set(true);
        //habilita o tipo de cliente
        this.formClient.get('fisjur')?.enable();

        //Começa na aba PF
        this.showFisica.set(true);
        this.showJuridica.set(false);
        this.addValidCPF();
        this.removeValidCNPJ();
    }

    save() {
        this.formClient.markAllAsTouched();
        if (this.formClient.invalid) {
            const generalFields = ['name', 'category', 'clifor', 'zipCode', 'address', 'state', 'city', 'neighborhood'];
            if (generalFields.some((field) => this.formClient.get(field)?.invalid)) this.activeTab = 0;
            else if (this.formClient.controls.cnpj.invalid && this.showJuridica()) this.activeTab = 2;
            else if (this.formClient.controls.cpf.invalid && this.showFisica()) this.activeTab = 3;
            return;
        }
        if (this.isClientNew()) {
            this.saveNewClient();
        } else {
            this.saveUpdateClient();
        }
    }

    private async saveNewClient() {
        const { value, valid } = this.formClient;
        if (!valid) {
            return;
        }

        this.client.status = value.status!;
        this.client.name = value.name?.trim().toLocaleLowerCase() ?? '';
        this.client.fantasia = value.fantasia?.trim().toLocaleLowerCase() ?? '';
        this.client.categoryId = value.category?.id ?? null;
        this.client.fisjur = this.getFisJur(value.fisjur!);
        this.client.clifor = this.getCliFor(value.clifor!.value);
        this.client.dddPhone = value?.dddPhone ?? '';
        this.client.phone = value?.phone ?? '';
        this.client.dddCellphone = value?.dddCellphone ?? '';
        this.client.cellphone = value?.cellphone ?? '';
        this.client.emailHome = value.emailHome?.trim().toLocaleLowerCase() ?? '';
        this.client.emailWork = value.emailWork?.trim().toLocaleLowerCase() ?? '';
        this.client.zipCode = value.zipCode!;
        this.client.regionId = value.region?.id ?? null;
        this.client.address = value.address!.trim().toLocaleLowerCase();
        this.client.addressNumber = value?.addressNumber ?? '';
        this.client.city = value.city!.trim().toLocaleLowerCase();
        this.client.state = value.state!.trim().toLocaleLowerCase();
        this.client.neighborhood = value.neighborhood?.trim().toLocaleLowerCase() ?? '';
        this.client.addressComplement = value.addressComplement?.trim().toLocaleLowerCase() ?? '';
        this.client.cnpj = value?.cnpj ?? '';
        this.client.ie = value?.ie ?? '';
        this.client.im = value?.im ?? '';
        this.client.cpf = value?.cpf ?? '';
        this.client.rg = value?.rg ?? '';
        this.client.rgExpedidor = value?.rgExpedidor?.trim().toLocaleLowerCase() ?? '';
        this.client.dateBirth = value?.dateBirth ?? '';
        this.client.contactName = value.contactName?.trim().toLocaleLowerCase() ?? '';
        this.client.contactEmail = value.contactEmail?.trim().toLocaleLowerCase() ?? '';
        this.client.contactDDDPhone = value?.contactDDDPhone ?? '';
        this.client.contactPhone = value?.contactPhone ?? '';
        this.client.contactDDDCellphone = value?.contactDDDCellphone ?? '';
        this.client.contactCellphone = value?.contactCellphone ?? '';

        const result = await this.saveClient(this.client);
        if (result.status == 201) {
            this.client = result.body!;
            this.formClient.get('id')?.setValue(this.client.id);
            //desabilita o tipo de cliente
            this.formClient.get('fisjur')?.disable();
            //alterar para cliente existente
            this.isClientNew.set(false);
            this.messageService.add({ severity: 'success', summary: 'Cliente', detail: 'Cliente criado com sucesso!', icon: 'pi pi-check' });
            //lista os clientes novamente
            await this.loadClients();
        }

    }
    async importEditClient(cli: ClientCompany) {
        this.isClientNew.set(true);
        this.client = new ClientCompany();
        this.disableClientId();
        this.editCNPJCPF.set(true);
        this.activeTab = 0;
        //habilita o tipo de cliente
        this.formClient.get('fisjur')?.enable();
        this.showDialog();

        if (cli.fisjur == FisJurEnum.JURIDICA) {
            this.showJuridica.set(true);
            this.showFisica.set(false);
            this.addValidCNPJ();
            this.removeValidCPF();
            this.formClient.get('cnpj')?.enable();
        } else if (cli.fisjur == FisJurEnum.FISICA) {
            this.showFisica.set(true);
            this.showJuridica.set(false);
            this.addValidCPF();
            this.removeValidCNPJ();
            this.formClient.get('cpf')?.enable();
        } else if (cli.fisjur == FisJurEnum.OUTRAS) {
            this.showFisica.set(true);
            this.showJuridica.set(false);
            this.removeValidCNPJ();
            this.removeValidCPF();
        }

        this.formClient.patchValue({
            fantasia: cli.fantasia,
            name: cli.name,
            category: null,
            clifor: { type: cli.clifor, value: cli.clifor },
            fisjur: cli.fisjur,
            cnpj: cli.cnpj != undefined ? cli.cnpj : '',
            ie: cli.ie != undefined ? cli.ie : '',
            im: cli.im != undefined ? cli.im : '',
            cpf: cli.cpf != undefined ? cli.cpf : '',
            rg: cli.rg != '' ? cli.rg : null,
            rgExpedidor: cli.rgExpedidor != undefined ? cli.rgExpedidor : '',
            dateBirth: cli.dateBirth != undefined ? new Date(cli.dateBirth) : null,
            dddPhone: cli.dddPhone != '' ? cli.dddPhone : null,
            phone: cli.phone != '' ? cli.phone : null,
            dddCellphone: cli.dddCellphone != undefined ? cli.dddCellphone : '',
            cellphone: cli.cellphone != undefined ? cli.cellphone : '',
            emailHome: cli.emailHome,
            emailWork: cli.emailWork,
            zipCode: cli.zipCode,
            address: cli.address,
            addressNumber: cli.addressNumber != undefined ? cli.addressNumber : null,
            state: cli.state,
            city: cli.city,
            neighborhood: cli.neighborhood,
            addressComplement: cli.addressComplement,
            contactName: cli.contactName != undefined ? cli.contactName : '',
            contactEmail: cli.contactEmail != undefined ? cli.contactEmail : '',
            contactDDDPhone: cli.contactDDDPhone != undefined ? cli.contactDDDPhone : '',
            contactPhone: cli.contactPhone != undefined ? cli.contactPhone : '',
            contactDDDCellphone: cli.contactDDDCellphone != undefined ? cli.contactDDDCellphone : '',
            contactCellphone: cli.contactCellphone != undefined ? cli.contactCellphone : ''
        });
    }
    async editClient(id: number) {
        const resultFilter = await this.filterIdClient(id);
        if (resultFilter.status != 200) {
            return;
        }
        this.disableClientId();
        this.disableClientCnpj();
        this.disableClientCpf();

        this.activeTab = 0;
        this.showDialog();

        this.isClientNew.set(false);
        this.editCNPJCPF.set(false);

        this.client = resultFilter.body!;
        //desabilita o tipo de cliente
        this.formClient.get('fisjur')?.disable();

        if (this.client.fisjur == FisJurEnum.JURIDICA) {
            this.showJuridica.set(true);
            this.showFisica.set(false);
            this.addValidCNPJ();
            this.removeValidCPF();
        } else if (this.client.fisjur == FisJurEnum.FISICA) {
            this.showFisica.set(true);
            this.showJuridica.set(false);
            this.addValidCPF();
            this.removeValidCNPJ();
        } else if (this.client.fisjur == FisJurEnum.OUTRAS) {
            this.showFisica.set(true);
            this.showJuridica.set(false);
            this.removeValidCNPJ();
            this.removeValidCPF();
        }

        this.formClient.patchValue({
            status: this.client.status,
            id: this.client.id,
            fantasia: this.client.fantasia,
            name: this.client.name,
            category: this.categories().find((c) => c.id === this.client.categoryId) ?? null,
            clifor: { type: this.client.clifor, value: this.client.clifor },
            fisjur: this.client.fisjur,
            cnpj: this.client.cnpj,
            ie: this.client.ie,
            im: this.client.im,
            cpf: this.client.cpf,
            rg: this.client.rg != '' ? this.client.rg : null,
            rgExpedidor: this.client.rgExpedidor,
            dateBirth: this.client.dateBirth != null ? new Date(this.client.dateBirth) : null,
            dddPhone: this.client.dddPhone != '' ? this.client.dddPhone : null,
            phone: this.client.phone != '' ? this.client.phone : null,
            dddCellphone: this.client.dddCellphone != '' ? this.client.dddCellphone : null,
            cellphone: this.client.cellphone != '' ? this.client.cellphone : null,
            emailHome: this.client.emailHome,
            emailWork: this.client.emailWork,
            region: this.regions().find((r) => r.id == this.client.regionId) ?? null,
            zipCode: this.client.zipCode,
            address: this.client.address,
            addressNumber: this.client.addressNumber != '' ? this.client.addressNumber : null,
            state: this.client.state,
            city: this.client.city,
            neighborhood: this.client.neighborhood,
            addressComplement: this.client.addressComplement,
            contactName: this.client.contactName,
            contactEmail: this.client.contactEmail,
            contactDDDPhone: this.client.contactDDDPhone != '' ? this.client.contactDDDPhone : null,
            contactPhone: this.client.contactPhone != '' ? this.client.contactPhone : null,
            contactDDDCellphone: this.client.contactDDDCellphone != '' ? this.client.contactDDDCellphone : null,
            contactCellphone: this.client.contactCellphone != '' ? this.client.contactCellphone : null
        });
    }

    async saveUpdateClient() {
        this.enableClientCnpj();
        this.enableClientCpf();

        const { value, valid } = this.formClient;
        if (!valid) {
            this.disableClientCnpj();
            this.disableClientCpf();
            return;
        }

        this.client.status = value.status!;
        this.client.name = value.name?.trim().toLocaleLowerCase() ?? '';
        this.client.fantasia = value.fantasia?.trim().toLocaleLowerCase() ?? '';
        this.client.categoryId = value.category?.id ?? null;
        this.client.clifor = this.getCliFor(value.clifor!.value);
        this.client.dddPhone = value?.dddPhone ?? '';
        this.client.phone = value?.phone ?? '';
        this.client.dddCellphone = value?.dddCellphone ?? '';
        this.client.cellphone = value?.cellphone ?? '';
        this.client.emailHome = value.emailHome?.trim().toLocaleLowerCase() ?? '';
        this.client.emailWork = value.emailWork?.trim().toLocaleLowerCase() ?? '';
        this.client.zipCode = value.zipCode!;
        this.client.regionId = value.region?.id ?? null;
        this.client.address = value.address!.trim().toLocaleLowerCase();
        this.client.addressNumber = value?.addressNumber ?? '';
        this.client.city = value.city!.trim().toLocaleLowerCase();
        this.client.state = value.state!.trim().toLocaleLowerCase();
        this.client.neighborhood = value.neighborhood?.trim().toLocaleLowerCase() ?? '';
        this.client.addressComplement = value.addressComplement?.trim().toLocaleLowerCase() ?? '';
        this.client.cnpj = value?.cnpj ?? '';
        this.client.ie = value?.ie ?? '';
        this.client.im = value?.im ?? '';
        this.client.cpf = value?.cpf ?? '';
        this.client.rg = value?.rg ?? '';
        this.client.rgExpedidor = value?.rgExpedidor?.trim().toLocaleLowerCase() ?? '';
        this.client.dateBirth = value?.dateBirth ?? '';
        this.client.contactName = value.contactName?.trim().toLocaleLowerCase() ?? '';
        this.client.contactEmail = value.contactEmail?.trim().toLocaleLowerCase() ?? '';
        this.client.contactDDDPhone = value?.contactDDDPhone ?? '';
        this.client.contactPhone = value?.contactPhone ?? '';
        this.client.contactDDDCellphone = value?.contactDDDCellphone ?? '';
        this.client.contactCellphone = value?.contactCellphone ?? '';
        //Show load
        this.loadingService.show();
        const resultClient = await this.updateClient(this.client);
        if (resultClient.status == 200) {
            this.messageService.add({ severity: 'success', summary: 'Cliente', detail: 'Cliente atualizado com sucesso!', icon: 'pi pi-check' });
            //lista os clientes novamente
            await this.loadClients();
        }
        //close load
        this.loadingService.hide();

        this.disableClientCnpj();
        this.disableClientCpf();
        this.editCNPJCPF.set(false);
    }

    private async saveClient(client: ClientCompany): Promise<HttpResponse<ClientCompany>> {
        try {
            return await lastValueFrom(this.clientService.save(client));
        } catch (error: any) {
            this.messageService.add({ severity: 'error', summary: 'Erro', detail: error.error.message, icon: 'pi pi-times' });
            return error;
        }
    }

    private async filterIdClient(id: number): Promise<HttpResponse<ClientCompany>> {
        try {
            return await lastValueFrom(this.clientService.filterId(id));
        } catch (error: any) {
            this.messageService.add({ severity: 'error', summary: 'Erro', detail: error.error.message, icon: 'pi pi-times' });
            return error;
        }
    }

    private async updateClient(client: ClientCompany): Promise<HttpResponse<ClientCompany>> {
        try {
            return await lastValueFrom(this.clientService.update(client));
        } catch (error: any) {
            this.messageService.add({ severity: 'error', summary: 'Erro', detail: error.error.message, icon: 'pi pi-times' });
            return error;
        }
    }

    private cleanFormClient() {
        this.formClient.markAsPristine();
        this.formClient.markAsUntouched();
        this.formClient.patchValue({
            status: this.enabled,
            id: null,
            name: '',
            fantasia: '',
            region: null,
            category: null,
            clifor: null,
            fisjur: FisJurEnum.FISICA,
            cnpj: '',
            cpf: '',
            ie: '',
            im: '',
            rg: null,
            rgExpedidor: '',
            dateBirth: '',
            dddPhone: null,
            phone: null,
            dddCellphone: null,
            cellphone: null,
            emailHome: '',
            emailWork: '',
            zipCode: null,
            address: '',
            addressNumber: null,
            state: '',
            city: '',
            neighborhood: '',
            addressComplement: '',
            contactName: '',
            contactEmail: '',
            contactDDDPhone: null,
            contactPhone: null,
            contactDDDCellphone: null,
            contactCellphone: null
        });
    }

    confirm(value: string) {
        this.confirmationService.confirm({
            header: 'Alterar ' + value + '?',
            message: 'Por favor comfirme para alterar.',
            acceptLabel: 'Comfirmar',
            accept: () => {
                if (value == 'CNPJ') {
                    this.enableClientCnpj();
                }
                if (value == 'CPF') {
                    this.enableClientCpf();
                }
                this.enableClientCpf();
                this.editCNPJCPF.set(true);
            }
        });
    }

    disableClientId() {
        this.formClient.get('id')?.disable();
    }
    enableClientCnpj() {
        this.formClient.get('cnpj')?.enable();
    }
    disableClientCnpj() {
        this.formClient.get('cnpj')?.disable();
    }
    enableClientCpf() {
        this.formClient.get('cpf')?.enable();
    }
    disableClientCpf() {
        this.formClient.get('cpf')?.disable();
    }

    public async searchCNPJ() {
        const cnpj = this.formClient.get('searchCNPJ')?.value ?? '';
        if (!cnpj) {
            return;
        }
        this.loadingSearchCNPJ.set(true);
        this.cnpjService.searchCnpj(cnpj).subscribe({
            next: (result) => {
                this.loadingSearchCNPJ.set(false);
                this.cleanFormClient();
                this.formClient.patchValue({
                    fisjur: FisJurEnum.JURIDICA,
                    fantasia: result.body['nome_fantasia'],
                    name: result.body['razao_social'],
                    cnpj: cnpj,
                    zipCode: result.body['cep'],
                    address: result.body['logradouro'],
                    addressNumber: result.body['numero'],
                    state: result.body['uf'],
                    city: result.body['municipio'],
                    neighborhood: result.body['bairro'],
                    addressComplement: result.body['complemento']
                });
            },
            error: (error) => {
                this.loadingSearchCNPJ.set(false);
                if (error.status === 400) {
                    this.messageService.add({
                        severity: 'info',
                        summary: 'CNPJ inválido',
                        detail: 'CNPJ inválido.', icon: 'pi pi-info-circle'
                    });
                } else {
                    this.messageService.add({
                        severity: 'info',
                        summary: 'Limite de consultas',
                        detail: 'Muitas consultas realizadas. Tente novamente mais tarde.', icon: 'pi pi-info-circle'
                    });
                }
            }
        });
    }

    public async searchCEP() {
        if (!this.formClient.get('zipCode')?.value) {
            return;
        }
        this.loadingSearchCEP.set(true);
        const result = await this.cep(this.formClient.get('zipCode')?.value!);
        this.loadingSearchCEP.set(false);
        if (result.status == 200) {
            this.formClient.patchValue({
                address: result.body.logradouro,
                addressComplement: result.body.complemento,
                state: result.body.uf,
                city: result.body.localidade,
                neighborhood: result.body.bairro
            });
        }
    }

    private async cep(cep: string): Promise<HttpResponse<any>> {
        try {
            return await lastValueFrom(this.cepService.search(cep));
        } catch (error: any) {
            return error;
        }
    }

    private async listAllRegions(): Promise<ClientCompanyRegion[]> {
        try {
            return await lastValueFrom(this.regionService.listAll());
        } catch (error: any) {
            this.messageService.add({ severity: 'error', summary: 'Erro', detail: error.error.message, icon: 'pi pi-times' });
            return [];
        }
    }

    private async listAllCategories(): Promise<HttpResponse<MessageResponse>> {
        try {
            return await lastValueFrom(this.categoryService.listAllEnabled());
        } catch (error: any) {
            this.messageService.add({ severity: 'error', summary: 'Erro', detail: error.error.message, icon: 'pi pi-times' });
            return error;
        }
    }

    private getCliFor(value: string): CliForEnum {
        if (value == CliForEnum.CLIENTE) return CliForEnum.CLIENTE;
        if (value == CliForEnum.FORNECEDOR) return CliForEnum.FORNECEDOR;

        return CliForEnum.AMBOS;
    }

    private getFisJur(value: string): FisJurEnum {
        if (value == FisJurEnum.FISICA) return FisJurEnum.FISICA;
        if (value == FisJurEnum.JURIDICA) return FisJurEnum.JURIDICA;

        return FisJurEnum.OUTRAS;
    }

    applyDateMask(event: any) {
        let value = event.target.value.replace(/\D/g, '');

        if (value.length > 2) {
            value = value.replace(/^(\d{2})(\d)/, '$1/$2');
        }
        if (value.length > 5) {
            value = value.replace(/^(\d{2})\/(\d{2})(\d)/, '$1/$2/$3');
        }

        event.target.value = value;
    }
}

import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MenuItem } from 'primeng/api';
import { AppMenuitem } from './app.menuitem';
import { StorageService } from '@/app/services/storage/storage.service';

import { ButtonModule } from 'primeng/button';
import { StatusRoleFuncEnum } from '@/app/models/status-role-func-enum';

@Component({
    selector: 'app-menu',
    standalone: true,
    imports: [CommonModule, AppMenuitem, RouterModule, ButtonModule],
    template: `<ul class="layout-menu">
        @for (item of model; track item.label) {
            @if (!item.separator) {
                <li app-menuitem [item]="item" [root]="true"></li>
            } @else {
                <li class="menu-separator"></li>
            }
        }
    </ul> `
})
export class AppMenu {
    model: MenuItem[] = [];
    constructor(private storageService: StorageService) { }

    ngOnInit() {
        this.model = [
            {
                key: '0_0',
                visible: false,
                label: 'Início',
                items: [{ key: '0_0', visible: false, label: 'Dashboard', icon: 'pi pi-fw pi-home', routerLink: ['/'] }]
            },
            {
                key: '1_0',
                visible: false,
                label: 'Portaria',
                items: [
                    { key: '1_1', visible: false, label: 'Entrada de Veículo', icon: 'pi pi-fw pi-sign-in', routerLink: ['/concierge/vehicle/entry'] },
                    { key: '1_2', visible: false, label: 'Lista de Veículos', icon: 'pi pi-fw pi-car', routerLink: ['/concierge/vehicle/list'] },
                    { key: '1_5', visible: false, label: 'Saída de Veículos', icon: 'pi pi-fw pi-sign-out', class: 'rotated-icon', routerLink: ['/concierge/vehicle/exit'] },
                    { key: '1_3', visible: false, label: 'Cadastro de Motoristas', icon: 'pi pi-fw pi-id-card', routerLink: ['concierge/driver'] },
                    { key: '1_4', visible: false, label: 'Orçamentos', icon: 'pi pi-clipboard', routerLink: ['concierge/budget/list'] },
                    {
                        key: '1_99',
                        visible: false,
                        label: 'Cadastros',
                        path: '/cadastros',
                        items: [
                            { key: '1_99_0', visible: false, label: 'Cadastro de Modelos', routerLink: ['concierge/register/vehicle/model'] },
                            { key: '1_100', visible: false, label: 'Módulo', routerLink: ['concierge/register/module'] }
                        ]
                    }
                ]
            },
            {
                key: '2_0',
                visible: false,
                label: 'Peças',
                icon: 'pi pi-fw pi-briefcase',
                path: '/part',
                items: [
                    { key: '2_1', visible: false, label: 'Atendimento' },
                    {
                        key: '2_2',
                        visible: false,
                        label: 'Consultas',
                        path: '/consutas',
                        items: [{ key: '2_2_0', visible: false, label: 'Orçamentos' }]
                    },
                    {
                        key: '2_3',
                        visible: false,
                        label: 'Compras',
                        path: '/purchase',
                        items: [{ key: '2_3_0', visible: false, label: 'Pedidos de compra', routerLink: ['part/purchase/order'] }]
                    },
                    {
                        key: '2_99',
                        visible: false,
                        label: 'Cadastros',
                        path: '/register',
                        items: [
                            { key: '2_99_0', visible: false, label: 'Peças', routerLink: ['part/register/part'] },
                            { key: '2_99_1', visible: false, label: 'Grupo de Peças', routerLink: ['part/register/group'] },
                            { key: '2_99_2', visible: false, label: 'Categoria de Peças', routerLink: ['part/register/category'] },
                            { key: '2_99_3', visible: false, label: 'Unidades de Medida', routerLink: ['part/register/unit'] }
                        ]
                    },
                    { key: '2_100', visible: false, label: 'Módulo' }
                ]
            },
            {
                key: '3_0',
                visible: false,
                label: 'Oficina',
                path: '/workshop',
                items: [
                    { key: '3_1', visible: false, label: 'Atendimento Oficina' },
                    {
                        key: '3_2',
                        visible: false,
                        label: 'Controle de equipamentos',
                        path: '/control',
                        items: [
                            { key: '3_2_0', visible: false, label: 'Requisições', routerLink: ['workshop/equipment/request/material'] },
                            {
                                key: '3_2_1',
                                visible: false,
                                label: 'Cadastro',
                                path: '/retister',
                                items: [
                                    { key: '3_2_1_0', visible: false, label: 'Categoria', routerLink: ['workshop/equipment/register/category/material'] },
                                    { key: '3_2_1_1', visible: false, label: 'Material', routerLink: ['workshop/equipment/register/material'] }
                                ]
                            }
                        ]
                    },
                    { key: '3_3', visible: false, label: 'Orçamentos', routerLink: ['workshop/budget/list'] },
                    {
                        key: '3_99',
                        visible: false,
                        label: 'Cadastro',
                        path: '/register',
                        items: [
                            { key: '3_99_0', visible: false, label: 'Mecânicos', routerLink: ['workshop/register/mechanic'] },
                            { key: '3_99_1', visible: false, label: 'Cargos', routerLink: ['workshop/register/mechanic/department'] }
                        ]
                    }
                ]
            },
            {
                key: '4_0',
                visible: false,
                label: 'Faturamento',
                path: '/invoicing',
                items: [
                    { key: '4_1', visible: false, label: 'Cadastro de Clientes', routerLink: ['invoicing/client'] },
                    {
                        key: '4_99',
                        visible: false,
                        label: 'Cadastros',
                        path: '/register',
                        items: [
                            { key: '4_99_0', visible: false, label: 'Categoria de Clientes', routerLink: ['invoicing/register/category'] },
                            { key: '4_99_1', visible: false, label: 'Condição de pagamento', routerLink: ['invoicing/register/payment'] },
                            { key: '4_99_2', visible: false, label: 'Região', routerLink: ['invoicing/register/region'] }
                        ]
                    }
                ]
            },
            {
                key: '5_0',
                visible: false,
                label: 'CRM',
                path: '/crm',
                items: [
                    { key: '5_1', visible: false, label: 'Regiões', icon: 'pi pi-map', routerLink: ['crm/regions'] },
                    { key: '5_2', visible: false, label: 'Agenda de visitas', icon: 'pi pi-address-book', routerLink: ['crm/visit/schedule'] },
                    { key: '5_5', visible: false, label: 'Visitas', icon: 'pi pi-check-circle', routerLink: ['crm/visit'] },
                    { key: '5_6', visible: false, label: 'Pedido Manual', icon: 'pi pi-clipboard', routerLink: ['crm/attendance/manual'] },
                    { key: '5_3', visible: false, label: 'Atendimento', icon: 'pi pi-th-large', routerLink: ['crm/new/customer'] },
                    {
                        key: '5_4',
                        visible: false,
                        label: 'Relatórios',
                        icon: 'pi pi-clipboard',
                        path: '/report',
                        items: [
                            { key: '5_4_0', visible: false, label: 'Visitas', routerLink: ['crm/report/visit'] },
                            { key: '5_4_1', visible: false, label: 'Atendimentos', routerLink: ['crm/report/attendance'] }
                        ]
                    },
                    {
                        key: '5_99',
                        visible: false,
                        label: 'Cadastros',
                        path: '/register',
                        items: [{ key: '5_99_0', visible: false, label: 'Tipo Atendimento', routerLink: ['crm/register/type/customer'] }]
                    }
                ]
            },
            {
                key: '6_0',
                visible: false,
                label: 'Apoio',
                path: '/Apoio',
                items: [
                    { key: '6_1', visible: false, label: 'Despesas vendedores', icon: 'pi pi-receipt', routerLink: [''] },
                    { key: '6_2', visible: false, label: 'Pedido manual', icon: 'pi pi pi-clipboard', routerLink: [''] },
                ]
            },
            {
                key: '100_0',
                visible: false,
                label: 'Relatórios',
                path: '/report',
                items: [
                    { key: '100_1', visible: false, label: 'Portaria', path: '/concierge', items: [{ key: '100_1_0', visible: false, label: 'Entrada de Veículo', routerLink: ['report/concierge/vehicle/entry'] }] },
                    { key: '100_2', visible: false, label: 'Peças', path: '/part', items: [{ key: '100_2_0', visible: false, label: 'Pedidos de compra', routerLink: ['report/part/purchase/order'] }] },
                    {
                        key: '100_3', visible: false, label: 'Oficina', path: '/workshop',
                        items: [
                            {
                                key: '100_3_0',
                                visible: false,
                                label: 'Controle de equipamentos',
                                path: '/control',
                                items: [{ key: '100_3_1', visible: false, label: 'Requisições', routerLink: ['report/workshop/equipment/request/material'] }]
                            }
                        ]
                    },
                    {
                        key: '100_4', visible: false, label: 'Faturamento', path: '/invoicing', items: [
                            { key: '100_4_0', visible: false, label: 'Cadatro de clientes', icon: 'pi pi-users', routerLink: [''] },
                        ]
                    },
                ]
            },
            {
                key: '999_0',
                visible: false,
                label: 'Configuração',
                path: '/config',
                items: [
                    {
                        key: '999_2',
                        visible: false,
                        label: 'Cadastros',
                        path: '/register',
                        items: [
                            { key: '999_2_0', visible: false, label: 'Empresa', routerLink: '/config/register/company' },
                            { key: '999_2_1', visible: false, label: 'Usuários', routerLink: '/config/register/user' },
                            { key: '999_2_2', visible: false, label: 'Marcas', routerLink: '/config/register/brand' },
                            { key: '999_2_3', visible: false, label: 'Vendedores', routerLink: '/config/register/salesperson' },
                            { key: '999_2_4', visible: false, label: 'Grupo Vendedores', routerLink: '/config/register/salesperson/group' }
                        ]
                    }
                ]
            }
        ];

        // Converte a string em um array de keys
        const keysToShow = this.storageService.menus.split(',');
        this.model = this.model.map((item) => this.updateVisibility(item, keysToShow));
    }

    updateVisibility(item: MenuItem, keys: string[]): MenuItem {
        if (this.storageService.roleFunc == StatusRoleFuncEnum.ADMIN) {
            item.visible = true;
        }
        if (keys.includes(item['key'])) {
            item.visible = true;
        }
        if (item.items) {
            item.items = item.items.map((subItem) => this.updateVisibility(subItem, keys));
        }
        return item;
    }
}

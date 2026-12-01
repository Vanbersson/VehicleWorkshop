import { Routes } from '@angular/router';
import { AppLayout } from './app/layout/component/app.layout';

import { Notfound } from './app/pages/notfound/notfound';
import { authGuard } from './app/guards/auth/auth-guard';

export const appRoutes: Routes = [
    { path: 'public/concierge-budgets/:token', title: 'Aprovação do orçamento', loadComponent: () => import('@/app/pages/concierge/concierge.budget.approval/concierge.budget.approval.component').then((m) => m.ConciergeBudgetApprovalComponent) },
    { path: 'public/proposals/:token', title: 'Aprovação da proposta', data: { kind: 'proposals' }, loadComponent: () => import('@/app/pages/crm/approvalpage/approval.page.component') },
    { path: 'public/orders/:token', title: 'Aprovação do pedido', data: { kind: 'orders' }, loadComponent: () => import('@/app/pages/crm/approvalpage/approval.page.component') },
    {
        path: '',
        component: AppLayout,
        canActivate: [authGuard],
        children: [
            { path: '', loadComponent: () => import('./app/pages/dashboard/dashboard.component') },
            {
                path: 'concierge',
                children: [
                    { path: 'vehicle/entry', title: 'Entrada de veículos', loadComponent: () => import('./app/pages/concierge/vehicle.entry/vehicle.entry.component') },
                    { path: 'vehicle/list', title: 'Veículos', loadComponent: () => import('./app/pages/concierge/vehicle/vehicle.component') },
                    { path: 'vehicle/maintenance', title: 'Manuteção veículo', loadComponent: () => import('./app/pages/concierge/vehicle.maintenance/vehicle.maintenance.component') },
                    { path: 'vehicle/exit', title: 'Saída de veículos', loadComponent: () => import('./app/pages/concierge/vehicle.exit/vehicle.exit.component') },
                    { path: 'driver', title: 'Cadastro de Motorista', loadComponent: () => import('./app/pages/concierge/driver/driver.component') },
                    { path: 'budget/list', title: 'Orçamentos', loadComponent: () => import('./app/pages/concierge/concierge.budget/concierge.budget.component') },
                    { path: 'budget/maintenance', title: 'Manutenção Orçamento', loadComponent: () => import('./app/pages/concierge/concierge.budget.maintenance/concierge.budget.maintenance.component') },
                    {
                        path: 'register',
                        children: [
                            { path: 'vehicle/model', title: 'Modelo de veículo', loadComponent: () => import('./app/pages/concierge/register/vehicle.model/vehicle.model.component') },
                            { path: 'module', title: 'Modulo portaria', loadComponent: () => import('./app/pages/concierge/register/module/module.component') }
                        ]
                    }
                ]
            },
            {
                path: 'part',
                children: [
                    { path: 'purchase/order', title: 'Pedido de compra', loadComponent: () => import('./app/pages/parts/purchase.order/purchase.order.component') },
                    { path: 'purchase/order/maintenance/:id', title: 'Pedido de compra manuteção', loadComponent: () => import('./app/pages/parts/purchase.order.maintenance/purchase.order.maintenance.component') },
                    {
                        path: 'register',
                        children: [
                            { path: 'part', title: 'Peças', loadComponent: () => import('./app/pages/parts/register/parts/parts.component') },
                            { path: 'group', title: 'Grupo', loadComponent: () => import('./app/pages/parts/register/grouppart/grouppart.component') },
                            { path: 'category', title: 'Grupo', loadComponent: () => import('./app/pages/parts/register/category/category.component') },
                            { path: 'unit', title: 'Grupo', loadComponent: () => import('./app/pages/parts/register/unitmeasure/unitmeasure.component') }
                        ]
                    }
                ]
            },
            {
                path: 'workshop',
                children: [
                    {
                        path: 'equipment',
                        children: [
                            { path: 'request/material', title: 'Requisições', loadComponent: () => import('./app/pages/workshop/equipment/request.equipment/request.equipment.component') },
                            {
                                path: 'register',
                                children: [
                                    { path: 'category/material', title: 'Categoria', loadComponent: () => import('./app/pages/workshop/equipment/register/category/category.material.component') },
                                    { path: 'material', title: 'Material', loadComponent: () => import('./app/pages/workshop/equipment/register/material/material.component') }
                                ]
                            }
                        ]
                    },
                    { path: 'budget/list', title: 'Orçamento', loadComponent: () => import('./app/pages/workshop/budget/budget.component') },
                    {
                        path: 'register',
                        children: [
                            { path: 'mechanic', title: 'Cadastro de Mecânico', loadComponent: () => import('./app/pages/workshop/register/mechanic/mechanic.component') },
                            { path: 'mechanic/department', title: 'Cadastro de departamentos', loadComponent: () => import('./app/pages/workshop/register/mechanic.department/mechanic.department.component') }
                        ]
                    }
                ]
            },
            {
                path: 'invoicing',
                children: [
                    { path: 'client', title: 'Faturamento', loadComponent: () => import('./app/pages/invoicing/client/client.component') },
                    {
                        path: 'register',
                        children: [
                            { path: 'category', title: 'Categoria', loadComponent: () => import('./app/pages/invoicing/register/category/category.component') },
                            { path: 'payment', title: 'Pagamento', loadComponent: () => import('./app/pages/invoicing/register/type-payment/type-payment.component') },
                            { path: 'region', title: 'Região', loadComponent: () => import('./app/pages/invoicing/register/region/region.component') }
                        ]
                    }
                ]
            },
            {
                path: 'crm',
                children: [
                    { path: 'regions', title: 'Regiões', loadComponent: () => import('./app/pages/crm/regions/regions.component') },
                    { path: 'visit/schedule', title: 'Agenda', loadComponent: () => import('./app/pages/crm/visit.schedule/visit.schedule.component') },
                    { path: 'visit', title: 'Visita', loadComponent: () => import('./app/pages/crm/visit/visit.component') },
                    { path: 'attendance/manual', title: 'Pedido Manual', loadComponent: () => import('./app/pages/crm/attendance.manual/attendance.manual.component') },
                    { path: 'visit/maintenance', title: 'Registrar visita', loadComponent: () => import('./app/pages/crm/visit.maintenance/visit.maintenance.component') },
                    { path: 'new/customer/maintenance/:id', title: 'Atendimento do cliente', loadComponent: () => import('./app/pages/crm/new.customer/attendance.maintenance/attendance.maintenance.component') },
                    { path: 'new/customer', title: 'Atendimento', loadComponent: () => import('./app/pages/crm/new.customer/new.customer.component') },
                    {
                        path: 'report',
                        children: [
                            { path: 'visit', title: 'Visitas', loadComponent: () => import('./app/pages/crm/reports/report.visit/report.visit.component') },
                            { path: 'attendance', title: 'Atendimento', loadComponent: () => import('./app/pages/crm/reports/report.new.attendance/report.new.attendance.component') }
                        ]
                    },
                    {
                        path: 'register',
                        children: [{ path: 'type/customer', title: 'Tipo Atendimento', loadComponent: () => import('./app/pages/crm/register/type.customer/type.customer.component') }]
                    }
                ]
            },
            {
                path: 'report',
                children: [
                    {
                        path: 'concierge',
                        children: [{ path: 'vehicle/entry', title: 'Entrada de Veículos', loadComponent: () => import('./app/pages/reports/concierge/vehicle.entry/vehicle.entry.report.component') }]
                    },
                    {
                        path: 'part',
                        children: [{ path: 'purchase/order', title: 'Pedido de Comprar', loadComponent: () => import('./app/pages/reports/parts/purchase/purchase.report.component') }]
                    },
                    {
                        path: 'workshop',
                        children: [{ path: 'equipment/request/material', title: 'Requisições', loadComponent: () => import('./app/pages/reports/workshop/equipment/request.equipment.report/request.equipment.report.component') }]
                    }
                ]
            },

            {
                path: 'config',
                children: [
                    {
                        path: 'register',
                        children: [
                            { path: 'company', title: 'Empresa', loadComponent: () => import('./app/pages/settings/register/company/company.component') },
                            { path: 'user', title: 'Usuários', loadComponent: () => import('./app/pages/settings/register/user/user.component') },
                            { path: 'brand', title: 'Marcas', loadComponent: () => import('./app/pages/settings/register/brand/brand.component') },
                            { path: 'salesperson', title: 'Vendedores', loadComponent: () => import('./app/pages/settings/register/salesperson/salesperson.component') },
                            { path: 'salesperson/group', title: 'Grupo Vendedores', loadComponent: () => import('./app/pages/settings/register/salesperson.group/salesperson.group.component') }
                        ]
                    }
                ]
            }
        ]
    },
    { path: 'notfound', component: Notfound },
    { path: 'auth', loadComponent: () => import('./app/pages/login/login') },
    { path: '**', redirectTo: '/notfound' }
];

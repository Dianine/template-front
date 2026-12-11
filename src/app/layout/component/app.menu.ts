import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MenuItem } from 'primeng/api';
import { AppMenuitem } from './app.menuitem';
import { AuthService } from '../../core/services/auth.service';

@Component({
    selector: 'app-menu',
    standalone: true,
    imports: [CommonModule, AppMenuitem, RouterModule],
    template: `<ul class="layout-menu">
        @for (item of model; track item.label) {
            @if (!item.separator) {
                <li app-menuitem [item]="item" [root]="true"></li>
            } @else {
                <li class="menu-separator"></li>
            }
        }
    </ul> `,
})
export class AppMenu {
    model: MenuItem[] = [];

    constructor(private authService: AuthService) {}

    ngOnInit() {
        const gerenciamentoItems = [];
        
        if (this.authService.hasRole('ROLE_USERS_MENU')) {
            gerenciamentoItems.push({ label: 'Usuários', icon: 'pi pi-fw pi-users', routerLink: ['/app/gerenciamento/usuarios'] });
        }
        if (this.authService.hasRole('ROLE_PROFILES_MENU')) {
            gerenciamentoItems.push({ label: 'Perfis e Permissões', icon: 'pi pi-fw pi-id-card', routerLink: ['/app/gerenciamento/perfis'] });
        }
        if (this.authService.hasRole('ROLE_FUNCIONALIDADES_MENU')) {
            gerenciamentoItems.push({ label: 'Funcionalidades', icon: 'pi pi-fw pi-list', routerLink: ['/app/gerenciamento/funcionalidades'] });
        }
        if (this.authService.hasRole('ROLE_PARAMETROS_MENU')) {
            gerenciamentoItems.push({ label: 'Parâmetros', icon: 'pi pi-fw pi-cog', routerLink: ['/app/gerenciamento/parametros'] });
        }

        if (gerenciamentoItems.length > 0) {
            this.model.push({
                label: 'Gerenciamento',
                items: gerenciamentoItems
            });
        }

        this.model.push({
            label: 'Documentação',
            items: [
                { label: 'API (Swagger)', icon: 'pi pi-fw pi-book', url: 'http://localhost:8080/swagger-ui.html', target: '_blank' }
            ]
        });
    }
}

import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService, UserInfo } from '../../core/services/auth.service';

@Component({
    selector: 'app-dashboard',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './dashboard.html',
    styleUrl: './dashboard.css'
})
export class Dashboard implements OnInit {
    private authService = inject(AuthService);
    userName: string = '';

    ngOnInit(): void {
        const user: UserInfo | null = this.authService.getUser();
        this.userName = user?.name || user?.username || 'Usuário';
    }
}

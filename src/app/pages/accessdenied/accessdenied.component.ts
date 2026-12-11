import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { ButtonModule } from 'primeng/button';

@Component({
    selector: 'app-accessdenied',
    standalone: true,
    imports: [RouterModule, ButtonModule],
    templateUrl: './accessdenied.component.html',
    styleUrls: ['./accessdenied.component.css']
})
export class AccessDeniedComponent {}

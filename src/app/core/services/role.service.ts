import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Observable, map } from 'rxjs';
import { Role } from '../models/role.model';

@Injectable({
  providedIn: 'root'
})
export class RoleService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/api/roles`;

  getRoles(): Observable<Role[]> {
    return this.http.get<{data: Role[]}>(this.apiUrl).pipe(map(res => res.data));
  }
}

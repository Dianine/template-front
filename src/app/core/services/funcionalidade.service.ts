import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Observable, map } from 'rxjs';
import { Funcionalidade } from '../models/funcionalidade.model';

@Injectable({
  providedIn: 'root'
})
export class FuncionalidadeService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/api/funcionalidades`;

  getFuncionalidades(): Observable<Funcionalidade[]> {
    return this.http.get<{data: Funcionalidade[]}>(this.apiUrl).pipe(map(res => res.data));
  }

  getFuncionalidade(id: number): Observable<Funcionalidade> {
    return this.http.get<{data: Funcionalidade}>(`${this.apiUrl}/${id}`).pipe(map(res => res.data));
  }

  createFuncionalidade(funcionalidade: Funcionalidade): Observable<Funcionalidade> {
    return this.http.post<Funcionalidade>(this.apiUrl, funcionalidade);
  }

  updateFuncionalidade(id: number, funcionalidade: Funcionalidade): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/${id}`, funcionalidade);
  }

  deleteFuncionalidade(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}

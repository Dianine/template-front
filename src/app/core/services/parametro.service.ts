import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Observable, map } from 'rxjs';
import { Parametro } from '../models/parametro.model';

@Injectable({
  providedIn: 'root'
})
export class ParametroService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/api/parametros`;

  getParametrosByFuncionalidade(funcionalidadeId: number): Observable<Parametro[]> {
    return this.http.get<{data: Parametro[]}>(`${this.apiUrl}/funcionalidade/${funcionalidadeId}`).pipe(map(res => res.data));
  }

  getParametro(id: number): Observable<Parametro> {
    return this.http.get<{data: Parametro}>(`${this.apiUrl}/${id}`).pipe(map(res => res.data));
  }

  createParametro(parametro: Parametro): Observable<Parametro> {
    return this.http.post<Parametro>(this.apiUrl, parametro);
  }

  updateParametro(id: number, parametro: Parametro): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/${id}`, parametro);
  }

  deleteParametro(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}

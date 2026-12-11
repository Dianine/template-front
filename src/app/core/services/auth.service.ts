import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Observable, tap, switchMap } from 'rxjs';

export interface LoginResponse {
  timestamp: string;
  status: number;
  message: string;
  data: {
    token: string;
    type: string;
  };
}

export interface UserInfo {
  id: number;
  username: string;
  name: string;
  email: string;
  tel: string | null;
  roles: string[];
}

export interface MeResponse {
  timestamp: string;
  status: number;
  message: string;
  data: UserInfo;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/auth/login`;
  private meUrl = `${environment.apiUrl}/auth/me`;

  login(username: string, password: string): Observable<MeResponse> {
    return this.http.post<LoginResponse>(this.apiUrl, { username, password }).pipe(
      tap(response => {
        if (response && response.data && response.data.token) {
          localStorage.setItem('token', response.data.token);
        }
      }),
      switchMap(() => this.getMe()),
      tap(meResponse => {
        if (meResponse && meResponse.data) {
          localStorage.setItem('user', JSON.stringify(meResponse.data));
        }
      })
    );
  }

  getMe(): Observable<MeResponse> {
    return this.http.get<MeResponse>(this.meUrl);
  }

  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  getUser(): UserInfo | null {
    const userJson = localStorage.getItem('user');
    if (userJson) {
      try {
        return JSON.parse(userJson) as UserInfo;
      } catch (e) {
        console.error('Error parsing user from localStorage', e);
        return null;
      }
    }
    return null;
  }

  isAuthenticated(): boolean {
    const token = this.getToken();
    if (!token) {
      return false;
    }
    
    if (this.isTokenExpired(token)) {
      this.logout();
      return false;
    }
    
    return true;
  }

  private isTokenExpired(token: string): boolean {
    try {
      const payloadBase64 = token.split('.')[1];
      if (!payloadBase64) return true;
      
      const payload = JSON.parse(atob(payloadBase64));
      if (!payload.exp) return false;
      
      const expirationDate = payload.exp * 1000;
      return Date.now() >= expirationDate;
    } catch (e) {
      console.error('Error checking token expiration', e);
      return true;
    }
  }

  hasRole(role: string): boolean {
    const user = this.getUser();
    if (!user || !user.roles) {
      return false;
    }
    return user.roles.includes(role);
  }

  hasAnyRole(roles: string[]): boolean {
    const user = this.getUser();
    if (!user || !user.roles) {
      return false;
    }
    return roles.some(role => user.roles.includes(role));
  }
}


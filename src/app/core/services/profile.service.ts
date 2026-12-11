import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Observable, map } from 'rxjs';
import { Profile } from '../models/profile.model';
import { Role } from '../models/role.model';

@Injectable({
  providedIn: 'root'
})
export class ProfileService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/api/profiles`;

  getProfiles(): Observable<Profile[]> {
    return this.http.get<{data: Profile[]}>(this.apiUrl).pipe(map(res => res.data));
  }

  getProfile(id: number): Observable<Profile> {
    return this.http.get<{data: Profile}>(`${this.apiUrl}/${id}`).pipe(map(res => res.data));
  }

  createProfile(profile: Profile): Observable<Profile> {
    return this.http.post<{data: Profile}>(this.apiUrl, profile).pipe(map(res => res.data));
  }

  updateProfile(id: number, profile: Profile): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/${id}`, profile);
  }

  deleteProfile(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  getProfileRoles(profileId: number): Observable<Role[]> {
    return this.http.get<{data: Role[]}>(`${this.apiUrl}/${profileId}/roles`).pipe(map(res => res.data));
  }

  addRoleToProfile(profileId: number, roleId: number): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/${profileId}/roles/${roleId}`, {});
  }

  removeRoleFromProfile(profileId: number, roleId: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${profileId}/roles/${roleId}`);
  }
}

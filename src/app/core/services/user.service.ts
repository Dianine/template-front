import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Observable, map } from 'rxjs';
import { User } from '../models/user.model';
import { Profile } from '../models/profile.model';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/api/users`;

  getUsers(): Observable<User[]> {
    return this.http.get<{data: User[]}>(this.apiUrl).pipe(map(res => res.data));
  }

  getUser(id: number): Observable<User> {
    return this.http.get<{data: User}>(`${this.apiUrl}/${id}`).pipe(map(res => res.data));
  }

  createUser(user: User): Observable<User> {
    return this.http.post<User>(this.apiUrl, user);
  }

  updateUser(id: number, user: User): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/${id}`, user);
  }

  deleteUser(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  getUserProfiles(userId: number): Observable<Profile[]> {
    return this.http.get<{data: Profile[]}>(`${this.apiUrl}/${userId}/profiles`).pipe(map(res => res.data));
  }

  addProfileToUser(userId: number, profileId: number): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/${userId}/profiles/${profileId}`, {});
  }

  removeProfileFromUser(userId: number, profileId: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${userId}/profiles/${profileId}`);
  }
}

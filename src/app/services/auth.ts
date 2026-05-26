import { Injectable, signal } from '@angular/core';

import { HttpClient } from '@angular/common/http';

import { Router } from '@angular/router';

import { Observable, tap } from 'rxjs';

import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private apiUrl = `${environment.apiUrl}/Auth`;

  isAuthenticated = signal(false);

  constructor(
    private http: HttpClient,
    private router: Router
  ) {

    const token = localStorage.getItem('token');

    if(token){
      this.isAuthenticated.set(true);
    }

  }

  register(data:any): Observable<any>{

    return this.http.post(
      `${this.apiUrl}/register`,
      data
    );

  }

  login(data:any): Observable<any>{

    return this.http.post<any>(
      `${this.apiUrl}/login`,
      data
    ).pipe(

      tap((response)=>{

        localStorage.setItem(
          'token',
          response.token
        );

        localStorage.setItem(
          'usuario',
          JSON.stringify(response)
        );

        this.isAuthenticated.set(true);

      })

    );

  }

  logout(){

    localStorage.removeItem('token');

    localStorage.removeItem('usuario');

    this.isAuthenticated.set(false);

    this.router.navigate(['/login']);

  }

  getToken(): string | null {

    return localStorage.getItem('token');

  }

}
import { Injectable } from '@angular/core';

import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn:'root'
})
export class CategoriaService {

  private apiUrl =
    'https://localhost:7256/api/categorias';

  constructor(
    private http:HttpClient
  ){}

  getCategorias(){

    return this.http.get<any[]>(
      this.apiUrl
    );

  }

}
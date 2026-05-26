import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class MovimentacoesService {

  private apiUrl = 'https://localhost:7256/api/movimentacoes';

  constructor(
    private http: HttpClient
  ) {}

  // 1. Usado pelo seu Dashboard e outras partes do app
  getMovimentacoes() {
    return this.http.get<any[]>(
      this.apiUrl
    );
  }

  // 2. Usado pela tela de Financeiro (linha 49) para evitar o erro de compilação
  getAll() {
    return this.http.get<any[]>(
      this.apiUrl
    );
  }

  createMovimentacao(data: any) {
    return this.http.post(
      this.apiUrl,
      data
    );
  }

}
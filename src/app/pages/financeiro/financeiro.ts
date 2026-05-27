import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router'; 
import { MovimentacoesService } from '../../services/movimentacoes';
import { CategoriaService } from '../../services/categoria';

@Component({
  selector: 'app-financeiro',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule 
  ],
  templateUrl: './financeiro.html',
  styleUrl: './financeiro.css'
})
export class Financeiro implements OnInit {

  movimentacoes: any[] = [];
  categorias: any[] = [];
  categoriasFiltradas: any[] = [];
  showModal: boolean = false;

  totalReceitas: number = 0;
  totalDespesas: number = 0;
  saldoAtual: number = 0;

  getTodayDate(): string {
    return new Date().toISOString().split('T')[0];
  }

  formData: any = {
    titulo: '',
    descricao: '',
    valor: null,
    tipo: 'RECEITA',
    categoriaId: null,
    dataMovimentacao: this.getTodayDate()
  };

  constructor(
    private movimentacoesService: MovimentacoesService,
    private categoriaService: CategoriaService,
    private cdr: ChangeDetectorRef 
  ) {}

  ngOnInit(): void {
    this.loadCategorias();
    this.loadMovimentacoes(); // Carrega automaticamente ao entrar na tela
  }

  loadMovimentacoes(): void {
    this.movimentacoesService
      .getMovimentacoes()
      .subscribe({
        next: (response: any) => {
          this.movimentacoes = response || [];
          this.calcularResumo();
          this.cdr.detectChanges(); 
        },
        error: (err: any) => {
          console.error("Erro ao carregar movimentações:", err);
          alert("Não foi possível carregar os dados. Verifique a conexão com a API.");
        }
      });
  }

  loadCategorias(): void {
    this.categoriaService
      .getCategorias()
      .subscribe({
        next: (response: any) => {
          this.categorias = response;
          this.filterCategorias();
        },
        error: (err: any) => console.error(err)
      });
  }

  filterCategorias(): void {}

  calcularResumo(): void {
    if (!this.movimentacoes || this.movimentacoes.length === 0) {
      this.totalReceitas = 0;
      this.totalDespesas = 0;
      this.saldoAtual = 0;
      return;
    }

    this.totalReceitas = this.movimentacoes
      .filter(m => m.tipo === 'RECEITA')
      .reduce((total, item) => total + (Number(item.valor) || 0), 0);

    this.totalDespesas = this.movimentacoes
      .filter(m => m.tipo === 'DESPESA')
      .reduce((total, item) => total + (Number(item.valor) || 0), 0);

    this.saldoAtual = this.totalReceitas - this.totalDespesas;
  }

  openModal(): void {
    this.showModal = true;
  }

  closeModal(): void {
    this.showModal = false;
  }

  createMovimentacao(): void {
    let valorString = String(this.formData.valor).replace(',', '.');
    const valorCorrigido = parseFloat(valorString);

    if (isNaN(valorCorrigido) || valorCorrigido <= 0) {
      alert('Por favor, informe um valor financeiro válido e maior que zero.');
      return;
    }
    if (!this.formData.categoriaId) {
      alert('Por favor, selecione uma categoria.');
      return;
    }
    if (!this.formData.dataMovimentacao) {
      alert('Por favor, informe a data da movimentação.');
      return;
    }

    const payload = {
      titulo: this.formData.titulo || this.formData.descricao,
      descricao: this.formData.descricao,
      valor: valorCorrigido,
      tipo: this.formData.tipo.toUpperCase(),
      categoriaId: Number(this.formData.categoriaId),
      dataMovimentacao: this.formData.dataMovimentacao,
      usuarioId: 1 // Sincronizado com o Dashboard
    };

    this.movimentacoesService
      .createMovimentacao(payload)
      .subscribe({
        next: () => {
          this.loadMovimentacoes(); 
          this.closeModal();

          this.formData = {
            titulo: '',
            descricao: '',
            valor: null,
            tipo: 'RECEITA',
            categoriaId: null,
            dataMovimentacao: this.getTodayDate()
          };
        },
        error: (err: any) => {
          console.error('Erro na requisição:', err);
          alert('Erro ao salvar movimentação. Verifique a conexão com o banco ou API.');
        }
      });
  }
}
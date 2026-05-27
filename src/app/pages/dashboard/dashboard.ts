import { Component, OnInit, ChangeDetectorRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router'; // 🔥 Adicionado o Router aqui
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { AiChat } from '../../components/ai-chat/ai-chat'; 

// Declaração global para o Chart.js que está no seu index.html
declare var Chart: any;

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, AiChat],
  templateUrl: './dashboard.html', 
  styleUrl: './dashboard.css'       
})
export class DashboardComponent implements OnInit { 

  dashboard: any = {
    saldoTotal: 0,
    receitasMes: 0,
    despesasMes: 0,
    mediaMensal: 0,
    ultimasMovimentacoes: []
  }; 
  
  loading: boolean = false; 
  mostrarGraficos: boolean = false;
  
  // Array para gerenciar as instâncias dos gráficos e evitar bugs visuais
  graficosInstanciados: any[] = [];

  private http = inject(HttpClient);
  private cdr = inject(ChangeDetectorRef);
  private router = inject(Router); // 🔥 Injetado o serviço de rotas para o Logout

  ngOnInit(): void {
    this.carregarDadosDoFinanceiro();
  }

  carregarDadosDoFinanceiro(): void {
    this.loading = true; 
    // Consome diretamente a API de movimentações que já funciona no seu sistema!
    this.http.get<any[]>(`${environment.apiUrl}/Movimentacoes`).subscribe({
      next: (movimentacoes) => {
        if (movimentacoes && movimentacoes.length > 0) {
          let totalReceitas = 0;
          let totalDespesas = 0;
          const categoriesMap: { [key: string]: number } = {};

          // Processa os dados recebidos para calcular os totais do Dashboard
          movimentacoes.forEach(item => {
            if (item.tipo === 'RECEITA') {
              totalReceitas += item.valor;
            } else if (item.tipo === 'DESPESA') {
              totalDespesas += item.valor;
              // Agrupa por categoria para o gráfico de pizza
              categoriesMap[item.categoria] = (categoriesMap[item.categoria] || 0) + item.valor;
            }
          });

          this.dashboard.receitasMes = totalReceitas;
          this.dashboard.despesasMes = totalDespesas;
          this.dashboard.saldoTotal = totalReceitas - totalDespesas;
          this.dashboard.mediaMensal = movimentacoes.length > 0 ? (totalReceitas + totalDespesas) / 2 : 0;
          
          // Ordena por ID decrescente para pegar as últimas movimentações lançadas
          this.dashboard.ultimasMovimentacoes = [...movimentacoes]
            .sort((a, b) => b.id - a.id)
            .slice(0, 5);
        }
        this.loading = false; 
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error("Erro ao carregar movimentações no dashboard:", err);
        this.loading = false; 
        this.cdr.detectChanges();
      }
    });
  }

  toggleGraficos(): void {
    this.mostrarGraficos = !this.mostrarGraficos;
    this.cdr.detectChanges();

    if (this.mostrarGraficos) {
      // Aguarda um ciclo de renderização para garantir que os elementos <canvas> existam no HTML
      setTimeout(() => {
        this.inicializarGraficos();
      }, 100);
    }
  }

  inicializarGraficos(): void {
    // Limpa instâncias antigas antes de recriar os gráficos
    this.graficosInstanciados.forEach(g => g.destroy());
    this.graficosInstanciados = [];

    // 1. Gráfico de Receitas x Despesas (Donut)
    const ctxDonut = document.getElementById('graficoReceitasDespesas') as HTMLCanvasElement;
    if (ctxDonut) {
      const g1 = new Chart(ctxDonut, {
        type: 'doughnut',
        data: {
          labels: ['Receitas', 'Despesas'],
          datasets: [{
            data: [this.dashboard.receitasMes, this.dashboard.despesasMes],
            backgroundColor: ['#2ecc71', '#e74c3c']
          }]
        },
        options: { responsive: true, maintainAspectRatio: false }
      });
      this.graficosInstanciados.push(g1);
    }

    // 2. Gráfico de Gastos por Categoria (Pizza)
    const ctxPizza = document.getElementById('graficoPizza') as HTMLCanvasElement;
    if (ctxPizza) {
      const labels = Object.keys(this.dashboard.despesasMes > 0 ? this.getGastosPorCategoria(this.dashboard.ultimasMovimentacoes) : { "Sem despesas": 1 });
      const data = Object.values(this.dashboard.despesasMes > 0 ? this.getGastosPorCategoria(this.dashboard.ultimasMovimentacoes) : { "Sem despesas": 0 });
      const g2 = new Chart(ctxPizza, {
        type: 'pie',
        data: {
          labels: labels,
          datasets: [{
            data: data,
            backgroundColor: ['#3498db', '#9b59b6', '#f1c40f', '#e67e22', '#1abc9c']
          }]
        },
        options: { responsive: true, maintainAspectRatio: false }
      });
      this.graficosInstanciados.push(g2);
    }

    // 3. Gráfico de Evolução (Linha)
    const ctxLinha = document.getElementById('graficoLinha') as HTMLCanvasElement;
    if (ctxLinha) {
      const g3 = new Chart(ctxLinha, {
        type: 'line',
        data: {
          labels: ['Semana 1', 'Semana 2', 'Semana 3', 'Semana 4'],
          datasets: [{
            label: 'Saldo',
            data: [0, this.dashboard.saldoTotal * 0.4, this.dashboard.saldoTotal * 0.7, this.dashboard.saldoTotal],
            borderColor: '#9b59b6',
            fill: false
          }]
        },
        options: { responsive: true, maintainAspectRatio: false }
      });
      this.graficosInstanciados.push(g3);
    }

    // 4. Gráfico de Barras
    const ctxBarra = document.getElementById('graficoBarra') as HTMLCanvasElement;
    if (ctxBarra) {
      const g4 = new Chart(ctxBarra, {
        type: 'bar',
        data: {
          labels: ['Mês Atual'],
          datasets: [
            { label: 'Receitas', data: [this.dashboard.receitasMes], backgroundColor: '#2ecc71' },
            { label: 'Despesas', data: [this.dashboard.despesasMes], backgroundColor: '#e74c3c' }
          ]
        },
        options: { responsive: true, maintainAspectRatio: false }
      });
      this.graficosInstanciados.push(g4);
    }
  }

  private getGastosPorCategoria(movs: any[]): { [key: string]: number } {
    const map: { [key: string]: number } = {};
    movs.filter(m => m.tipo === 'DESPESA').forEach(m => {
      map[m.categoria] = (map[m.categoria] || 0) + m.valor;
    });
    return map;
  }

  // 🔥 Nova função de Logout adicionada!
  logout(): void {
    // Limpa os dados de autenticação armazenados no navegador
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    
    // Redireciona o usuário para a Landing Page (página inicial)
    this.router.navigate(['/login']);
  }
}
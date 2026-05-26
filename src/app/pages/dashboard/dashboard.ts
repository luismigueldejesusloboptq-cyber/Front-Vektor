import {
  Component,
  OnInit,
  ChangeDetectorRef,
  LOCALE_ID
} from '@angular/core';

import {
  CommonModule,
  CurrencyPipe,
  DatePipe,
  registerLocaleData
} from '@angular/common';

import localePt from '@angular/common/locales/pt';

import { DashboardService } from '../../services/dashboard';

import { RouterModule } from '@angular/router';

import Chart from 'chart.js/auto';

// 🔥 IMPORT DO CHAT IA
import { AiChat } from '../../components/ai-chat/ai-chat';

registerLocaleData(localePt);

@Component({
  selector: 'app-dashboard',
  standalone: true,

  imports: [
    CommonModule,
    RouterModule,

    // 🔥 IA
    AiChat
  ],

  providers: [
    { provide: LOCALE_ID, useValue: 'pt-BR' },
    CurrencyPipe,
    DatePipe
  ],

  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})

export class Dashboard implements OnInit {

  dashboard: any = null;

  loading = true;

  mostrarGraficos = false;

  chartReceitasDespesas: any;
  chartLinha: any;
  chartCategorias: any;
  chartBarra: any;

  private tooltipElegante = {

    backgroundColor:
      'rgba(15, 15, 15, 0.95)',

    titleColor: '#ffffff',

    bodyColor: '#cbd5e1',

    borderColor: '#262626',

    borderWidth: 1,

    padding: 12,

    cornerRadius: 10,

    displayColors: true,

    usePointStyle: true,

    boxPadding: 6,

    titleFont: {
      size: 13,
      weight: 'bold' as const
    }

  };

  constructor(
    private dashboardService: DashboardService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {

    this.loadDashboard();

  }

  loadDashboard(): void {

    this.dashboardService
      .getDashboard()
      .subscribe({

        next: (response: any) => {

          this.dashboard = response;

          this.loading = false;

          this.cdr.detectChanges();

        },

        error: (err: any) => {

          console.error(err);

          this.loading = false;

        }

      });

  }

  toggleGraficos(): void {

    this.mostrarGraficos =
      !this.mostrarGraficos;

    if (this.mostrarGraficos) {

      setTimeout(() => {

        this.renderizarGraficoReceitasDespesas();

        this.renderizarGraficoLinha();

        this.renderizarGraficoCategorias();

        this.renderizarGraficoBarra();

      }, 100);

    } else {

      this.destroyCharts();

    }

  }

  destroyCharts(): void {

    this.chartReceitasDespesas?.destroy();

    this.chartLinha?.destroy();

    this.chartCategorias?.destroy();

    this.chartBarra?.destroy();

  }

  renderizarGraficoReceitasDespesas(): void {

    const canvas =
      document.getElementById(
        'graficoReceitasDespesas'
      ) as HTMLCanvasElement;

    if (!canvas) return;

    this.chartReceitasDespesas?.destroy();

    this.chartReceitasDespesas =
      new Chart(canvas, {

        type: 'doughnut',

        data: {

          labels: [
            'Receitas',
            'Despesas'
          ],

          datasets: [{

            data: [

              this.dashboard.receitasMes,

              this.dashboard.despesasMes

            ],

            backgroundColor: [

              '#10b981',

              '#ef4444'

            ],

            borderColor: '#101010',

            borderWidth: 4,

            hoverOffset: 8

          }]

        },

        options: {

          responsive: true,

          maintainAspectRatio: false,

          cutout: '76%',

          animation: {

            duration: 1800,

            easing: 'easeOutQuart'

          },

          plugins: {

            tooltip: this.tooltipElegante,

            legend: {

              position: 'bottom',

              labels: {

                color: '#a1a1aa',

                usePointStyle: true,

                padding: 20,

                font: {

                  size: 13

                }

              }

            }

          }

        }

      });

  }

  renderizarGraficoLinha(): void {

    const canvas =
      document.getElementById(
        'graficoLinha'
      ) as HTMLCanvasElement;

    if (!canvas) return;

    this.chartLinha?.destroy();

    const dados =
      this.dashboard?.graficoFinanceiro ?? [];

    this.chartLinha =
      new Chart(canvas, {

        type: 'line',

        data: {

          labels: dados.map(
            (x: any) => x.mes
          ),

          datasets: [

            {

              label: 'Receitas',

              data: dados.map(
                (x: any) => x.receitas
              ),

              borderColor: '#10b981',

              backgroundColor:
                'rgba(16,185,129,.08)',

              fill: true,

              tension: 0.4,

              borderWidth: 3,

              pointRadius:
                dados.length === 1
                ? 5
                : 0,

              pointHoverRadius: 7,

              pointBackgroundColor:
                '#10b981',

              pointBorderWidth: 0

            },

            {

              label: 'Despesas',

              data: dados.map(
                (x: any) => x.despesas
              ),

              borderColor: '#ef4444',

              backgroundColor:
                'rgba(239,68,68,.06)',

              fill: true,

              tension: 0.4,

              borderWidth: 3,

              pointRadius:
                dados.length === 1
                ? 5
                : 0,

              pointHoverRadius: 7,

              pointBackgroundColor:
                '#ef4444',

              pointBorderWidth: 0

            }

          ]

        },

        options: {

          responsive: true,

          maintainAspectRatio: false,

          interaction: {

            mode: 'index',

            intersect: false

          },

          animation: {

            duration: 1800,

            easing: 'easeOutQuart'

          },

          plugins: {

            tooltip: this.tooltipElegante,

            legend: {

              display: false

            }

          },

          scales: {

            x: {

              ticks: {

                color: '#71717a'

              },

              grid: {

                display: false

              }

            },

            y: {

              ticks: {

                color: '#71717a'

              },

              border: {

                display: false

              },

              grid: {

                color:
                  'rgba(255,255,255,.04)'

              }

            }

          }

        }

      });

  }

  renderizarGraficoCategorias(): void {

    const canvas =
      document.getElementById(
        'graficoPizza'
      ) as HTMLCanvasElement;

    if (!canvas) return;

    this.chartCategorias?.destroy();

    const categorias =
      this.dashboard?.graficoCategorias ?? [];

    this.chartCategorias =
      new Chart(canvas, {

        type: 'pie',

        data: {

          labels: categorias.map(
            (x: any) => x.categoria
          ),

          datasets: [{

            data: categorias.map(
              (x: any) => x.valor
            ),

            backgroundColor: [

              '#8b5cf6',
              '#3b82f6',
              '#06b6d4',
              '#10b981',
              '#f59e0b',
              '#ef4444'

            ],

            borderColor: '#101010',

            borderWidth: 3,

            hoverOffset: 6

          }]

        },

        options: {

          responsive: true,

          maintainAspectRatio: false,

          animation: {

            duration: 1800

          },

          plugins: {

            tooltip: this.tooltipElegante,

            legend: {

              position: 'right',

              labels: {

                color: '#a1a1aa',

                usePointStyle: true,

                padding: 16,

                font: {

                  size: 12

                }

              }

            }

          }

        }

      });

  }

  renderizarGraficoBarra(): void {

    const canvas =
      document.getElementById(
        'graficoBarra'
      ) as HTMLCanvasElement;

    if (!canvas) return;

    this.chartBarra?.destroy();

    const dados =
      this.dashboard?.graficoFinanceiro ?? [];

    this.chartBarra =
      new Chart(canvas, {

        type: 'bar',

        data: {

          labels: dados.map(
            (x: any) => x.mes
          ),

          datasets: [

            {

              label: 'Receitas',

              data: dados.map(
                (x: any) => x.receitas
              ),

              backgroundColor:
                '#10b981',

              borderRadius: 6,

              borderSkipped: false,

              maxBarThickness: 16

            },

            {

              label: 'Despesas',

              data: dados.map(
                (x: any) => x.despesas
              ),

              backgroundColor:
                '#ef4444',

              borderRadius: 6,

              borderSkipped: false,

              maxBarThickness: 16

            }

          ]

        },

        options: {

          responsive: true,

          maintainAspectRatio: false,

          interaction: {

            mode: 'index',

            intersect: false

          },

          animation: {

            duration: 1800

          },

          plugins: {

            tooltip: this.tooltipElegante,

            legend: {

              position: 'top',

              align: 'end',

              labels: {

                color: '#a1a1aa',

                usePointStyle: true,

                boxWidth: 8

              }

            }

          },

          scales: {

            x: {

              ticks: {

                color: '#71717a'

              },

              grid: {

                display: false

              }

            },

            y: {

              ticks: {

                color: '#71717a'

              },

              border: {

                display: false

              },

              grid: {

                color:
                  'rgba(255,255,255,.04)'

              }

            }

          }

        }

      });

  }

}
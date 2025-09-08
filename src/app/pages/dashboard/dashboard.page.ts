import { Component, OnInit, OnDestroy, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CryptoService } from '../../services/crypto.service';
import { CryptoPrice } from '../../models/crypto-price';
import { Chart, registerables } from 'chart.js';
import { CryptoCardComponent } from '../../components/crypto-card/crypto-card.component';
import { LoadingSpinnerComponent } from '../../components/loading-spinner/loading-spinner.component';
import { firstValueFrom, Subject, takeUntil, debounceTime } from 'rxjs';

Chart.register(...registerables);

type ApiPrice = {
    createdAt: any;
    id: number;
    symbol: string;
    name: string;
    current_price: number;
    market_cap: number;
    price_change_24h: number;
    price_change_percentage_24h: number;
    last_updated: string;
};

@Component({
    selector: 'app-dashboard',
    standalone: true,
    imports: [CommonModule, FormsModule, CryptoCardComponent, LoadingSpinnerComponent],
    templateUrl: './dashboard.page.html',
    styleUrls: ['./dashboard.page.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class DashboardPage implements OnInit, OnDestroy {
    prices: CryptoPrice[] = [];
    priceHistory: { [symbol: string]: number[] } = {}; // Histórico do preço
    historyLength = 10; // últimos 10 pontos
    loading = false;
    updating = false;
    isRefreshing = false;
    error = '';
    selectedCoins = ['bitcoin', 'ethereum', 'cardano', 'solana', 'binancecoin'];
    chart: Chart | undefined;
    chartMarketCap: Chart | undefined;
    chartPriceHistory: Chart | undefined;

    private intervalId: any;
    private destroy$ = new Subject<void>();
    private chartUpdateInProgress = false;
    private refreshSubject = new Subject<void>();

    constructor(
        private cryptoService: CryptoService,
        private cdr: ChangeDetectorRef
    ) {}

    ngOnInit(): void {
        this.loadPrices();
        
        // Configura debounce para evitar múltiplas chamadas simultâneas
        this.refreshSubject.pipe(
        debounceTime(500),
        takeUntil(this.destroy$)
        ).subscribe(() => {
        this.refreshChartData();
        });
        
        // Intervalo de atualização aumentado para 30 segundos
        this.intervalId = setInterval(() => {
        this.refreshSubject.next();
        }, 10000);
    }

    ngOnDestroy(): void {
        this.destroy$.next();
        this.destroy$.complete();
        
        if (this.intervalId) {
        clearInterval(this.intervalId);
        }
        
        this.cleanupChart();
    }

    /** Carrega preços (primeira carga) */
    async loadPrices(): Promise<void> {
        this.loading = true;
        this.error = '';
        this.cdr.markForCheck();
        
        try {
        const apiPrices = await firstValueFrom(
            this.cryptoService.getPrices(this.selectedCoins).pipe(
            takeUntil(this.destroy$)
            )
        ) as unknown as ApiPrice[];
        
        this.mapApiPrices(apiPrices);
        this.updateChart();
                // Atualiza histórico e gráficos
        this.updatePriceHistory();
        this.updateMarketCapChart();
        this.updatePriceHistoryChart();
        } catch (err) {
        this.error = 'Erro ao carregar preços';
        console.error(err);
        } finally {
        this.loading = false;
        this.cdr.markForCheck();
        }
    }

    /** Atualiza preços manualmente */
    async updatePrices(): Promise<void> {
        if (this.updating) return;
        
        this.updating = true;
        this.error = '';
        this.cdr.markForCheck();
        
        try {
        await firstValueFrom(
            this.cryptoService.updatePrices(this.selectedCoins).pipe(
            takeUntil(this.destroy$)
            )
        );

        await this.refreshChartData(false);
        
        } catch (err) {
        this.error = 'Erro ao atualizar preços';
        console.error(err);
        } finally {
        this.updating = false;
        this.cdr.markForCheck();
        }
    }
    private updatePriceHistory(): void {
        this.prices.forEach(p => {
            if (!this.priceHistory[p.symbol]) this.priceHistory[p.symbol] = [];
            this.priceHistory[p.symbol].push(p.currentPrice);
            if (this.priceHistory[p.symbol].length > this.historyLength) {
            this.priceHistory[p.symbol].shift(); // remove o mais antigo
            }
        });
    }
    private updatePriceHistoryChart(): void {
        const canvas = document.getElementById('priceHistoryChart') as HTMLCanvasElement;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const labels = Array.from({length:this.historyLength}, (_,i) => i+1); // Ponto 1,2,...10
        const colors = ['rgba(13,110,253,1)','rgba(220,53,69,1)','rgba(255,193,7,1)','rgba(40,167,69,1)','rgba(23,162,184,1)'];

        const datasets = this.selectedCoins.map((symbol, idx) => ({
            label: symbol.toUpperCase(),
            data: this.priceHistory[symbol] || [],
            borderColor: colors[idx % colors.length],
            backgroundColor: colors[idx % colors.length].replace('1)','0.2)'),
            tension: 0.3,
            fill: false
        }));

        if (!this.chartPriceHistory) {
            this.chartPriceHistory = new Chart(ctx, {
            type: 'line',
            data: { labels, datasets },
            options: {
                responsive:true,
                maintainAspectRatio:false,
                plugins:{ legend:{ position:'top', labels:{ usePointStyle:true, padding:15 } } },
                scales:{ y:{ beginAtZero:false, ticks:{ callback:(v)=> '$'+v } } }
            }
            });
        } else {
            this.chartPriceHistory.data.datasets = datasets;
            requestAnimationFrame(()=>this.chartPriceHistory?.update('none'));
        }
    }

    private updateMarketCapChart(): void {
        const canvas = document.getElementById('marketCapChart') as HTMLCanvasElement;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const top5 = [...this.prices].sort((a,b) => b.marketCap - a.marketCap).slice(0,5);
        const labels = top5.map(p => p.symbol.toUpperCase());
        const data = top5.map(p => p.marketCap);
        const colors = ['rgba(13,110,253,0.8)','rgba(220,53,69,0.8)','rgba(255,193,7,0.8)','rgba(40,167,69,0.8)','rgba(23,162,184,0.8)'];

        if (!this.chartMarketCap) {
            this.chartMarketCap = new Chart(ctx, {
            type: 'bar',
            data: { labels, datasets: [{ label: 'Market Cap ($)', data, backgroundColor: colors }] },
            options: { responsive:true, maintainAspectRatio:false, scales:{y:{beginAtZero:true}} }
            });
        } else {
            this.chartMarketCap.data.labels = labels;
            this.chartMarketCap.data.datasets[0].data = data;
            requestAnimationFrame(() => this.chartMarketCap?.update('none'));
        }
    }

    /** Atualiza gráfico e dados sem bloquear a UI */
    private async refreshChartData(useLoading = false): Promise<void> {
        if (this.isRefreshing || this.chartUpdateInProgress) return;
        
        this.isRefreshing = true;
        this.chartUpdateInProgress = true;
        
        if (useLoading) {
        this.loading = true;
        this.cdr.markForCheck();
        }
        
        try {
        const apiPrices = await firstValueFrom(
            this.cryptoService.getPrices(this.selectedCoins).pipe(
            takeUntil(this.destroy$)
            )
        ) as unknown as ApiPrice[];
        
        this.mapApiPrices(apiPrices);
        await this.updateChart();
        
        // Atualiza histórico e gráficos
        this.updatePriceHistory();
        this.updateMarketCapChart();
        this.updatePriceHistoryChart();
        } catch (err) {
        console.error('Erro ao atualizar gráfico:', err);
        } finally {
        if (useLoading) {
            this.loading = false;
        }
        
        this.isRefreshing = false;
        this.chartUpdateInProgress = false;
        this.cdr.markForCheck();
        }
    }

    /** Mapeia API para modelo interno */
    private mapApiPrices(apiPrices: ApiPrice[]): void {
        this.prices = apiPrices.map(p => ({
        id: p.id,
        symbol: p.symbol,
        name: p.name,
        currentPrice: p.current_price,
        marketCap: p.market_cap,
        priceChange24h: p.price_change_24h,
        priceChangePercentage24h: p.price_change_percentage_24h,
        lastUpdated: p.last_updated,
        createdAt: p.createdAt
        }));
    }

    /** Cria ou atualiza o gráfico de forma otimizada */
    private updateChart(): void {
        if (!this.prices.length) return;

        const canvas = document.getElementById('cryptoChart') as HTMLCanvasElement;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const labels = this.prices.map(p => p.symbol.toUpperCase());

        const colors = [
            'rgba(13,110,253,1)',
            'rgba(220,53,69,1)',
            'rgba(255,193,7,1)',
            'rgba(40,167,69,1)',
            'rgba(23,162,184,1)'
        ];

        if (!this.chart) {
            this.chart = new Chart(ctx, {
                type: 'line',
                data: {
                    labels: [], // inicial vazio
                    datasets: this.prices.map((p, idx) => ({
                        label: p.symbol.toUpperCase(),
                        data: [], // acumulado vai aqui
                        borderColor: colors[idx % colors.length],
                        backgroundColor: colors[idx % colors.length].replace('1)', '0.2)'),
                        tension: 0.3,
                        fill: true
                    }))
                },
                options: {
                    responsive: true,
                    animation: { duration: 800, easing: 'easeOutQuart' },
                    plugins: {
                        legend: { position: 'top', labels: { usePointStyle: true, padding: 15 } }
                    },
                    scales: { 
                        y: { beginAtZero: false, ticks: { maxTicksLimit: 6, callback: (value) => '$' + value } },
                        x: { ticks: { maxTicksLimit: 8 } }
                    },
                    interaction: { intersect: false, mode: 'index' },
                    maintainAspectRatio: false
                }
            });
        }
        // Garante que labels exista
        if (!this.chart.data.labels) {
            this.chart.data.labels = [];
        }
        // Adiciona um novo ponto mantendo os antigos
        this.chart.data.labels.push(new Date().toLocaleTimeString()); // marca temporal
        this.chart.data.datasets.forEach((ds, idx) => {
            ds.data.push(this.prices[idx].currentPrice);
        });

        // Atualiza o gráfico
        requestAnimationFrame(() => this.chart?.update('none'));
    }



    /** Limpeza do gráfico para evitar memory leaks */
    private cleanupChart(): void {
        if (this.chart) {
        this.chart.destroy();
        this.chart = undefined;
        }
    }

    /** KPIs */
    getKpis() {
        return [
        { label: 'Total de Criptos', value: this.prices.length, icon: 'bi bi-currency-bitcoin', color: 'warning' },
        { label: 'Última Atualização', value: this.getLastUpdateTime(), icon: 'bi bi-clock-history', color: 'info' },
        { label: 'Top Performer', value: this.getTopPerformer()?.name || '-', icon: 'bi bi-graph-up-arrow', color: 'success' },
        { label: 'Pior Desempenho', value: this.getWorstPerformer()?.name || '-', icon: 'bi bi-graph-down-arrow', color: 'danger' },
        ];
    }

    getTopPerformer() {
        if (!this.prices.length) return null;
        return this.prices.reduce((prev, curr) => (curr.priceChange24h > prev.priceChange24h ? curr : prev));
    }

    getWorstPerformer() {
        if (!this.prices.length) return null;
        return this.prices.reduce((prev, curr) => (curr.priceChange24h < prev.priceChange24h ? curr : prev));
    }

    formatDate(dateString: string): string {
        const date = new Date(dateString);
        return isNaN(date.getTime()) ? '-' : date.toLocaleString('pt-BR');
    }

    getLastUpdateTime(): string {
        if (!this.prices.length) return 'Nunca';
        const lastUpdated = new Date(Math.max(...this.prices.map(p => new Date(p.lastUpdated).getTime())));
        return lastUpdated.toLocaleString('pt-BR');
    }

    formatPrice(price: number): string {
        return `$${price.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}`;
    }

    formatMarketCap(marketCap: number): string {
        if (marketCap >= 1_000_000_000) return `$${(marketCap / 1_000_000_000).toFixed(2)}B`;
        if (marketCap >= 1_000_000) return `$${(marketCap / 1_000_000).toFixed(2)}M`;
        return `$${marketCap.toFixed(2)}`;
    }
}
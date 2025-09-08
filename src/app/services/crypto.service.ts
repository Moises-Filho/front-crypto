import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { CryptoPrice, PriceFilter, PriceStatistics } from '../models/crypto-price';

@Injectable({
    providedIn: 'root'
})
export class CryptoService {
    private apiUrl = 'http://localhost:5273/api/crypto';

    constructor(private http: HttpClient) { }

    /**
     * Obtém os preços atuais das criptomoedas
     * @param coins Lista de IDs das criptomoedas
     */
    getPrices(coins: string[]): Observable<CryptoPrice[]> {
        let params = new HttpParams();
        coins.forEach(coin => {
            params = params.append('coins', coin);
        });
        return this.http.get<CryptoPrice[]>(`${this.apiUrl}/prices`, { params });
    }
    /**
     * Atualiza os preços no banco de dados
     * @param coins Lista de IDs das criptomoedas para atualizar
     */
    updatePrices(coins: string[]): Observable<{ message: string; count: number }> {
        let params = new HttpParams();
        coins.forEach(coin => {
            params = params.append('coins', coin);
        });
        return this.http.post<{ message: string; count: number }>(
            `${this.apiUrl}/update`,
            {},
            { params }
        );
    }

    /**
     * Obtém histórico de preços com filtros
     * @param filters Filtros para a consulta
     */
    getPriceHistory(filters: PriceFilter): Observable<CryptoPrice[]> {
        let params = new HttpParams();
        
        if (filters.symbols) {
        params = params.set('symbols', filters.symbols.join(','));
        }
        if (filters.fromDate) {
        params = params.set('fromDate', filters.fromDate);
        }
        if (filters.toDate) {
        params = params.set('toDate', filters.toDate);
        }
        if (filters.limit) {
        params = params.set('limit', filters.limit.toString());
        }
        if (filters.offset) {
        params = params.set('offset', filters.offset.toString());
        }

        return this.http.get<CryptoPrice[]>(`${this.apiUrl}/history`, { params });
    }

    /**
     * Obtém estatísticas dos preços
     * @param symbol Símbolo da criptomoeda (opcional)
     */
    getStatistics(symbol?: string): Observable<PriceStatistics> {
        let params = new HttpParams();
        if (symbol) {
        params = params.set('symbol', symbol);
        }
        
        return this.http.get<PriceStatistics>(`${this.apiUrl}/statistics`, { params });
    }

    /**
     * Obtém lista de criptomoedas disponíveis
     */
    getAvailableCoins(): Observable<{ symbol: string; name: string }[]> {
        return this.http.get<{ symbol: string; name: string }[]>(`${this.apiUrl}/coins`);
    }

    /**
     * Obtém detalhes de uma criptomoeda específica
     * @param symbol Símbolo da criptomoeda
     */
    getCoinDetails(symbol: string): Observable<CryptoPrice> {
        return this.http.get<CryptoPrice>(`${this.apiUrl}/coins/${symbol}`);
    }

    /**
     * Obtém preços em tempo real (WebSocket - mock para futuro)
     */
    getRealTimePrices(coins: string[]): Observable<CryptoPrice> {
        // Para implementação futura com WebSocket
        return new Observable<CryptoPrice>(observer => {
        // Simulação de stream de dados
        const interval = setInterval(() => {
            const mockPrice: CryptoPrice = {
            id: Math.random(),
            symbol: coins[0] || 'btc',
            name: coins[0] ? coins[0].charAt(0).toUpperCase() + coins[0].slice(1) : 'Bitcoin',
            currentPrice: 50000 + (Math.random() - 0.5) * 1000,
            marketCap: 1000000000000,
            priceChange24h: (Math.random() - 0.5) * 1000,
            priceChangePercentage24h: (Math.random() - 0.5) * 10,
            lastUpdated: new Date().toISOString(),
            createdAt: new Date().toISOString()
            };
            observer.next(mockPrice);
        }, 5000);

        return () => clearInterval(interval);
        });
    }
}
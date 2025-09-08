import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface HealthEntry {
    status: string;
    description?: string;
    duration: string;
    exception?: string;
    data?: { [key: string]: any };
    }

export interface HealthStatus {
    status: string;
    totalDuration: string;
    entries: { [key: string]: HealthEntry };
}

@Injectable({
    providedIn: 'root'
})
export class HealthService {
    private apiUrl = 'http://localhost:5273/api/Health';

    constructor(private http: HttpClient) { }

    /**
     * Verifica a saúde completa da API
     */
    checkHealth(): Observable<HealthStatus> {
        return this.http.get<HealthStatus>(this.apiUrl);
    }

    /**
     * Verificação simples de ping
     */
    ping(): Observable<{ status: string; message: string; timestamp: string }> {
        return this.http.get<{ status: string; message: string; timestamp: string }>(`${this.apiUrl}/ping`);
    }

    /**
     * Verifica a saúde do banco de dados
     */
    checkDatabase(): Observable<HealthEntry> {
        return this.http.get<HealthEntry>(`${this.apiUrl}/database`);
    }

    /**
     * Verifica a saúde da conexão com CoinGecko
     */
    checkCoinGecko(): Observable<HealthEntry> {
        return this.http.get<HealthEntry>(`${this.apiUrl}/coingecko`);
    }
}
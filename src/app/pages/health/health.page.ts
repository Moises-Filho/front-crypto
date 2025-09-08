import { Component, OnInit } from '@angular/core';
import { CommonModule, KeyValuePipe } from '@angular/common';
import { LoadingSpinnerComponent } from '../../components/loading-spinner/loading-spinner.component';
import { HealthService, HealthStatus } from '../../services/health.service';

@Component({
    selector: 'app-health',
    standalone: true,
    imports: [CommonModule, KeyValuePipe, LoadingSpinnerComponent],
    templateUrl: './health.page.html',
    styleUrls: ['./health.page.scss']
})
export class HealthPage implements OnInit {
    healthStatus: HealthStatus | null = null;
    loading = false;
    error = '';

    constructor(private healthService: HealthService) { }

    ngOnInit(): void {
        this.checkHealth();
    }

    checkHealth(): void {
        this.loading = true;
        this.error = '';
        
        this.healthService.checkHealth().subscribe({
        next: (status) => {
            this.healthStatus = status;
            this.loading = false;
        },
        error: (err) => {
            this.error = 'Erro ao verificar saúde da API';
            this.loading = false;
            console.error(err);
        }
        });
    }

    getStatusClass(status: string): string {
        const statusMap: { [key: string]: string } = {
        'Healthy': 'healthy',
        'Unhealthy': 'unhealthy',
        'Degraded': 'degraded'
        };
        return statusMap[status] || 'unhealthy';
    }
}
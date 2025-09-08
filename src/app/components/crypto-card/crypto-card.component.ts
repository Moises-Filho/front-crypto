import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CryptoPrice } from '../../models/crypto-price';

@Component({
    selector: 'app-crypto-card',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './crypto-card.component.html',
    styleUrls: ['./crypto-card.component.scss']
})
export class CryptoCardComponent {
    @Input({ required: true }) crypto!: CryptoPrice;

    getPriceChangeClass(change: number): string {
        return change >= 0 ? 'positive' : 'negative';
    }

    formatPrice(price: number): string {
        return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
        }).format(price);
    }

    formatMarketCap(marketCap: number): string {
        if (marketCap >= 1e9) {
        return '$' + (marketCap / 1e9).toFixed(2) + 'B';
        } else if (marketCap >= 1e6) {
        return '$' + (marketCap / 1e6).toFixed(2) + 'M';
        }
        return '$' + marketCap.toFixed(2);
    }
}
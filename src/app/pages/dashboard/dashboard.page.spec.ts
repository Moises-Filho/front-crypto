import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { DashboardPage } from './dashboard.page';
import { CryptoService } from '../../services/crypto.service';
import { of, throwError } from 'rxjs';
import { CryptoPrice } from '../../models/crypto-price';
import { By } from '@angular/platform-browser';

describe('DashboardPage', () => {
    let component: DashboardPage;
    let fixture: ComponentFixture<DashboardPage>;
    let cryptoService: jasmine.SpyObj<CryptoService>;

    const mockPrices: CryptoPrice[] = [
        {
        id: 1,
        symbol: 'btc',
        name: 'Bitcoin',
        currentPrice: 50000,
        marketCap: 1000000000000,
        priceChange24h: 1000,
        priceChangePercentage24h: 2.5,
        lastUpdated: new Date().toISOString(),
        createdAt: new Date().toISOString()
        },
        {
        id: 2,
        symbol: 'eth',
        name: 'Ethereum',
        currentPrice: 3000,
        marketCap: 300000000000,
        priceChange24h: -50,
        priceChangePercentage24h: -1.5,
        lastUpdated: new Date().toISOString(),
        createdAt: new Date().toISOString()
        }
    ];

    beforeEach(async () => {
        const cryptoServiceSpy = jasmine.createSpyObj('CryptoService', ['getPrices', 'updatePrices']);

        await TestBed.configureTestingModule({
        imports: [DashboardPage],
        providers: [
            { provide: CryptoService, useValue: cryptoServiceSpy }
        ]
        }).compileComponents();

        fixture = TestBed.createComponent(DashboardPage);
        component = fixture.componentInstance;
        cryptoService = TestBed.inject(CryptoService) as jasmine.SpyObj<CryptoService>;
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should load prices on init', fakeAsync(() => {
        cryptoService.getPrices.and.returnValue(of(mockPrices));
        
        component.ngOnInit();
        tick();
        
        expect(cryptoService.getPrices).toHaveBeenCalledWith(component.selectedCoins);
        expect(component.prices).toEqual(mockPrices);
        expect(component.loading).toBeFalse();
        expect(component.error).toBe('');
    }));

    it('should handle error when loading prices', fakeAsync(() => {
        const errorMessage = 'Network error';
        cryptoService.getPrices.and.returnValue(throwError(() => new Error(errorMessage)));
        
        component.loadPrices();
        tick();
        
        expect(component.error).toBe('Erro ao carregar preços');
        expect(component.loading).toBeFalse();
    }));

    it('should update prices successfully', fakeAsync(() => {
        cryptoService.updatePrices.and.returnValue(of({ message: 'Success', count: 2 }));
        cryptoService.getPrices.and.returnValue(of(mockPrices));
        
        component.updatePrices();
        tick();
        
        expect(cryptoService.updatePrices).toHaveBeenCalledWith(component.selectedCoins);
        expect(cryptoService.getPrices).toHaveBeenCalledWith(component.selectedCoins);
    }));

    it('should format price correctly', () => {
        const formatted = component.formatPrice(50000.5);
        expect(formatted).toBe('$50,000.50');
    });

    it('should format market cap correctly', () => {
        expect(component.formatMarketCap(1000000000)).toBe('$1.00B');
        expect(component.formatMarketCap(1000000)).toBe('$1.00M');
        expect(component.formatMarketCap(1000)).toBe('$1000.00');
    });

    it('should return correct price change class', () => {
        expect(component.getPriceChangeClass(100)).toBe('positive');
        expect(component.getPriceChangeClass(-50)).toBe('negative');
        expect(component.getPriceChangeClass(0)).toBe('positive');
    });

    it('should display loading state', () => {
        component.loading = true;
        fixture.detectChanges();
        
        const loadingElement = fixture.debugElement.query(By.css('.loading-state'));
        expect(loadingElement).toBeTruthy();
    });

    it('should display error state', () => {
        component.error = 'Test error';
        fixture.detectChanges();
        
        const errorElement = fixture.debugElement.query(By.css('.error-state'));
        expect(errorElement).toBeTruthy();
    });

    it('should display crypto cards when prices are available', () => {
        component.prices = mockPrices;
        component.loading = false;
        fixture.detectChanges();
        
        const cryptoCards = fixture.debugElement.queryAll(By.css('.crypto-card'));
        expect(cryptoCards.length).toBe(2);
    });
    
});
import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { HealthPage } from './health.page';
import { HealthService, HealthStatus, HealthEntry } from '../../services/health.service';
import { of, throwError } from 'rxjs';
import { By } from '@angular/platform-browser';
import { KeyValuePipe } from '@angular/common';
import { LoadingSpinnerComponent } from '../../components/loading-spinner/loading-spinner.component';

describe('HealthPage', () => {
  let component: HealthPage;
  let fixture: ComponentFixture<HealthPage>;
  let healthService: jasmine.SpyObj<HealthService>;

  const mockHealthStatus: HealthStatus = {
    status: 'Healthy',
    totalDuration: '00:00:01.2345678',
    entries: {
      'database': {
        status: 'Healthy',
        description: 'Database connection successful',
        duration: '00:00:00.1234567',
        exception: undefined,
        data: { connection: 'open' }
      },
      'coingecko': {
        status: 'Healthy',
        description: 'CoinGecko API responsive',
        duration: '00:00:00.4567890',
        exception: undefined,
        data: { ping: 'pong' }
      },
      'memory': {
        status: 'Degraded',
        description: 'High memory usage',
        duration: '00:00:00.7890123',
        exception: undefined,
        data: { usage: '85%' }
      }
    }
  };

  const mockUnhealthyStatus: HealthStatus = {
    status: 'Unhealthy',
    totalDuration: '00:00:01.0000000',
    entries: {
      'database': {
        status: 'Unhealthy',
        description: 'Database connection failed',
        duration: '00:00:00.1000000',
        exception: 'Connection timeout',
        data: { error: 'timeout' }
      }
    }
  };

  beforeEach(async () => {
    const healthServiceSpy = jasmine.createSpyObj('HealthService', ['checkHealth']);

    await TestBed.configureTestingModule({
      imports: [HealthPage, KeyValuePipe, LoadingSpinnerComponent],
      providers: [
        { provide: HealthService, useValue: healthServiceSpy }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(HealthPage);
    component = fixture.componentInstance;
    healthService = TestBed.inject(HealthService) as jasmine.SpyObj<HealthService>;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call checkHealth on init', fakeAsync(() => {
    healthService.checkHealth.and.returnValue(of(mockHealthStatus));
    
    component.ngOnInit();
    tick();
    
    expect(healthService.checkHealth).toHaveBeenCalled();
    expect(component.healthStatus).toEqual(mockHealthStatus);
    expect(component.loading).toBeFalse();
    expect(component.error).toBe('');
  }));

  it('should handle health check error', fakeAsync(() => {
    const errorMessage = 'Network error';
    healthService.checkHealth.and.returnValue(throwError(() => new Error(errorMessage)));
    
    component.checkHealth();
    tick();
    
    expect(component.error).toBe('Erro ao verificar saúde da API');
    expect(component.loading).toBeFalse();
    expect(component.healthStatus).toBeNull();
  }));

  it('should return correct status class', () => {
    expect(component.getStatusClass('Healthy')).toBe('healthy');
    expect(component.getStatusClass('Unhealthy')).toBe('unhealthy');
    expect(component.getStatusClass('Degraded')).toBe('degraded');
    expect(component.getStatusClass('Unknown')).toBe('unhealthy');
  });

  it('should display loading spinner when loading', () => {
    component.loading = true;
    fixture.detectChanges();
    
    const spinner = fixture.debugElement.query(By.css('app-loading-spinner'));
    expect(spinner).toBeTruthy();
  });

  it('should display error state when there is an error', () => {
    component.error = 'Test error message';
    component.loading = false;
    fixture.detectChanges();
    
    const errorElement = fixture.debugElement.query(By.css('.error-state'));
    const errorMessage = fixture.debugElement.query(By.css('.error-state p'));
    
    expect(errorElement).toBeTruthy();
    expect(errorMessage.nativeElement.textContent).toContain('Test error message');
  });

  it('should display health status when data is available', fakeAsync(() => {
    healthService.checkHealth.and.returnValue(of(mockHealthStatus));
    
    component.ngOnInit();
    tick();
    fixture.detectChanges();
    
    const healthContent = fixture.debugElement.query(By.css('.health-content'));
    const statusBadge = fixture.debugElement.query(By.css('.status-badge'));
    const serviceCards = fixture.debugElement.queryAll(By.css('.service-card'));
    
    expect(healthContent).toBeTruthy();
    expect(statusBadge.nativeElement.textContent).toContain('Healthy');
    expect(serviceCards.length).toBe(3);
  }));

  it('should display empty state when no data is available', () => {
    component.healthStatus = null;
    component.loading = false;
    component.error = '';
    fixture.detectChanges();
    
    const emptyState = fixture.debugElement.query(By.css('.empty-state'));
    expect(emptyState).toBeTruthy();
  });

  it('should call checkHealth when retry button is clicked', fakeAsync(() => {
    healthService.checkHealth.and.returnValue(of(mockHealthStatus));
    component.error = 'Test error';
    fixture.detectChanges();
    
    const retryButton = fixture.debugElement.query(By.css('.btn-retry'));
    retryButton.triggerEventHandler('click', null);
    tick();
    
    expect(healthService.checkHealth).toHaveBeenCalled();
  }));

  it('should display service details correctly', fakeAsync(() => {
    healthService.checkHealth.and.returnValue(of(mockHealthStatus));
    
    component.ngOnInit();
    tick();
    fixture.detectChanges();
    
    const serviceHeaders = fixture.debugElement.queryAll(By.css('.service-header h4'));
    const statusBadges = fixture.debugElement.queryAll(By.css('.status-badge'));
    const details = fixture.debugElement.queryAll(By.css('.service-details .detail'));
    
    expect(serviceHeaders.length).toBe(3);
    expect(statusBadges.length).toBe(4); // 1 geral + 3 serviços
    expect(details.length).toBeGreaterThan(0);
  }));

  it('should handle unhealthy status correctly', fakeAsync(() => {
    healthService.checkHealth.and.returnValue(of(mockUnhealthyStatus));
    
    component.ngOnInit();
    tick();
    fixture.detectChanges();
    
    const statusBadge = fixture.debugElement.query(By.css('.status-badge'));
    expect(statusBadge.nativeElement.textContent).toContain('Unhealthy');
    expect(statusBadge.nativeElement.classList).toContain('unhealthy');
  }));

  it('should display exception details when available', fakeAsync(() => {
    healthService.checkHealth.and.returnValue(of(mockUnhealthyStatus));
    
    component.ngOnInit();
    tick();
    fixture.detectChanges();
    
    const errorDetails = fixture.debugElement.queryAll(By.css('.detail.error'));
    expect(errorDetails.length).toBe(1);
    expect(errorDetails[0].nativeElement.textContent).toContain('Connection timeout');
  }));

  it('should disable button when loading', () => {
    component.loading = true;
    fixture.detectChanges();
    
    const button = fixture.debugElement.query(By.css('.btn-primary'));
    expect(button.nativeElement.disabled).toBeTrue();
  });

  it('should show correct button text when loading', () => {
    component.loading = true;
    fixture.detectChanges();
    
    const button = fixture.debugElement.query(By.css('.btn-primary'));
    expect(button.nativeElement.textContent).toContain('⏳ Verificando...');
  });

  it('should show correct button text when not loading', () => {
    component.loading = false;
    fixture.detectChanges();
    
    const button = fixture.debugElement.query(By.css('.btn-primary'));
    expect(button.nativeElement.textContent).toContain('🔄 Verificar Saúde');
  });
});
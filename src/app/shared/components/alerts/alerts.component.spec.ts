import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { AlertsComponent } from './alerts.component';
import { AlertsService } from './alerts.service';

describe('AlertsComponent', () => {
  let component: AlertsComponent;
  let fixture: ComponentFixture<AlertsComponent>;
  let alertsService: AlertsService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AlertsComponent],
      providers: [AlertsService],
    }).compileComponents();

    alertsService = TestBed.inject(AlertsService);
    fixture = TestBed.createComponent(AlertsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should not display alert initially when show is false', () => {
    const alertEl = fixture.nativeElement.querySelector('.alert-container');
    expect(alertEl).toBeNull();
  });

  it('should display alert when show is true', () => {
    alertsService.show({
      type: 'success',
      title: 'Salvo com sucesso',
      description: ['Registro atualizado no banco'],
      show: true,
      duration: 0,
    });
    fixture.detectChanges();

    const titleEl = fixture.nativeElement.querySelector('.alert-title');
    const descEl = fixture.nativeElement.querySelector('.alert-description');

    expect(titleEl).toBeTruthy();
    expect(titleEl.textContent.trim()).toBe('Salvo com sucesso');
    expect(descEl).toBeTruthy();
    expect(descEl.textContent.trim()).toBe('Registro atualizado no banco');
  });

  it('should apply correct variant classes for error and success', () => {
    alertsService.error('Erro de validação', ['Campo obrigatório']);
    fixture.detectChanges();

    let container = fixture.nativeElement.querySelector('.alert-container');
    expect(container.classList.contains('error')).toBeTrue();
    expect(component.containerVariantClass).toContain('border-rose-500');

    alertsService.success('Operação concluída');
    fixture.detectChanges();

    container = fixture.nativeElement.querySelector('.alert-container');
    expect(container.classList.contains('success')).toBeTrue();
    expect(component.containerVariantClass).toContain('border-emerald-500');
  });

  it('should call hide when close button is clicked', () => {
    alertsService.show({
      type: 'warning',
      title: 'Atenção',
      description: ['Verifique os dados'],
      show: true,
      duration: 0,
    });
    fixture.detectChanges();

    const closeBtn = fixture.nativeElement.querySelector('.close-button');
    expect(closeBtn).toBeTruthy();

    spyOn(component, 'hide').and.callThrough();
    closeBtn.click();
    fixture.detectChanges();

    expect(component.hide).toHaveBeenCalled();
  });

  it('should auto-dismiss when duration is reached', fakeAsync(() => {
    alertsService.show({
      type: 'info',
      title: 'Novidade',
      description: ['Versão atualizada'],
      show: true,
      duration: 3000,
    });
    fixture.detectChanges();

    expect(component.alert.show).toBeTrue();

    tick(3000);
    fixture.detectChanges();

    expect(component.alert.show).toBeFalse();
  }));

  it('should support AlertsService helper methods', () => {
    spyOn(alertsService, 'show').and.callThrough();

    alertsService.warning('Cuidado', 'Dado duplicado');
    expect(alertsService.show).toHaveBeenCalledWith(
      jasmine.objectContaining({
        type: 'warning',
        title: 'Cuidado',
        description: ['Dado duplicado'],
        show: true,
      })
    );

    alertsService.info('Informação', ['Item 1', 'Item 2']);
    expect(alertsService.show).toHaveBeenCalledWith(
      jasmine.objectContaining({
        type: 'info',
        title: 'Informação',
        description: ['Item 1', 'Item 2'],
      })
    );
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CustomFormComponent } from './custom-form.component';
import { CustomInputComponent } from '../custom-input/custom-input.component';
import { QueryList } from '@angular/core';

describe('CustomFormComponent', () => {
  let component: CustomFormComponent;
  let fixture: ComponentFixture<CustomFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CustomFormComponent, CustomInputComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(CustomFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render title and action buttons', () => {
    component.title = 'Criar Livro';
    component.saveText = 'Confirmar';
    component.cancelText = 'Descartar';
    fixture.detectChanges();

    const titleEl = fixture.nativeElement.querySelector('h1');
    const saveBtn = fixture.nativeElement.querySelector('#save-button');
    const cancelBtn = fixture.nativeElement.querySelector('#cancel-button');

    expect(titleEl.textContent.trim()).toBe('Criar Livro');
    expect(saveBtn.textContent.trim()).toContain('Confirmar');
    expect(cancelBtn.textContent.trim()).toContain('Descartar');
  });

  it('should emit cancelEmmitter when cancel button is clicked', () => {
    spyOn(component.cancelEmmitter, 'emit');

    const cancelBtn = fixture.nativeElement.querySelector('#cancel-button');
    cancelBtn.click();

    expect(component.cancelEmmitter.emit).toHaveBeenCalled();
  });

  it('should validate inputs and emit saveEmmitter if valid', () => {
    spyOn(component.saveEmmitter, 'emit');

    // Create a mock CustomInputComponent
    const mockInput = {
      validate: jasmine.createSpy('validate'),
      errorMessages: [],
    } as unknown as CustomInputComponent;

    const queryList = new QueryList<CustomInputComponent>();
    queryList.reset([mockInput]);
    component.inputs = queryList;

    component.onSave();

    expect(mockInput.validate).toHaveBeenCalled();
    expect(component.saveEmmitter.emit).toHaveBeenCalled();
  });

  it('should not emit saveEmmitter when an input has errors', () => {
    spyOn(component.saveEmmitter, 'emit');

    const mockInput = {
      validate: jasmine.createSpy('validate'),
      errorMessages: ['Campo obrigatório'],
    } as unknown as CustomInputComponent;

    const queryList = new QueryList<CustomInputComponent>();
    queryList.reset([mockInput]);
    component.inputs = queryList;

    component.onSave();

    expect(mockInput.validate).toHaveBeenCalled();
    expect(component.saveEmmitter.emit).not.toHaveBeenCalled();
  });

  it('should not emit saveEmmitter or cancelEmmitter when isSubmitting is true', () => {
    spyOn(component.saveEmmitter, 'emit');
    spyOn(component.cancelEmmitter, 'emit');

    component.isSubmitting = true;
    fixture.detectChanges();

    component.onSave();
    component.onCancel();

    expect(component.saveEmmitter.emit).not.toHaveBeenCalled();
    expect(component.cancelEmmitter.emit).not.toHaveBeenCalled();

    const saveBtn = fixture.nativeElement.querySelector('#save-button');
    expect(saveBtn.textContent.trim()).toContain('Salvando...');
    expect(saveBtn.disabled).toBeTrue();
  });

  it('should not emit saveEmmitter when disabled is true', () => {
    spyOn(component.saveEmmitter, 'emit');

    component.disabled = true;
    fixture.detectChanges();

    component.onSave();

    expect(component.saveEmmitter.emit).not.toHaveBeenCalled();
  });
});

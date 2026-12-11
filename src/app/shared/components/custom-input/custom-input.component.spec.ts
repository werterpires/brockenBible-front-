import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CustomInputComponent } from './custom-input.component';
import { required, minMaxLength } from './validators';

describe('CustomInputComponent', () => {
  let component: CustomInputComponent;
  let fixture: ComponentFixture<CustomInputComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CustomInputComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(CustomInputComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should write value via ControlValueAccessor', () => {
    component.writeValue('Novo Texto');
    expect(component.value).toBe('Novo Texto');
  });

  it('should notify onChange and onTouched when typing into text input', () => {
    const changeSpy = jasmine.createSpy('onChange');
    const touchSpy = jasmine.createSpy('onTouched');
    component.registerOnChange(changeSpy);
    component.registerOnTouched(touchSpy);

    component.inputType = 'text';
    fixture.detectChanges();

    const inputEl = fixture.nativeElement.querySelector('input[type="text"]');
    inputEl.value = 'Texto Digitado';
    inputEl.dispatchEvent(new Event('input'));
    inputEl.dispatchEvent(new Event('blur'));
    fixture.detectChanges();

    expect(component.value).toBe('Texto Digitado');
    expect(changeSpy).toHaveBeenCalledWith('Texto Digitado');
    expect(touchSpy).toHaveBeenCalled();
  });

  it('should render select options when inputType is select', () => {
    component.inputType = 'select';
    component.selectOptions = [
      { label: 'Gênesis', value: 'GEN' },
      { label: 'Êxodo', value: 'EXO' },
    ];
    fixture.detectChanges();

    const selectEl = fixture.nativeElement.querySelector('select');
    expect(selectEl).toBeTruthy();

    const options = selectEl.querySelectorAll('option');
    expect(options.length).toBe(3); // 1 default placeholder + 2 options
    expect(options[1].textContent.trim()).toBe('Gênesis');
    expect(options[2].textContent.trim()).toBe('Êxodo');
  });

  it('should validate value and display error messages', () => {
    component.inputType = 'text';
    component.customValidators = [required(), minMaxLength(3, 10)];
    component.value = '';
    component.validate();
    fixture.detectChanges();

    expect(component.errorMessages.length).toBeGreaterThan(0);
    expect(component.fieldClasses).toContain('border-rose-500');

    const errorContainer = fixture.nativeElement.querySelector('[role="alert"]');
    expect(errorContainer).toBeTruthy();
    expect(errorContainer.textContent).toContain('O campo é obrigatório');

    component.value = 'Abcdef';
    component.validate();
    fixture.detectChanges();

    expect(component.errorMessages.length).toBe(0);
    expect(component.fieldClasses).toContain('border-slate-300');
  });

  it('should set disabled state properly', () => {
    component.setDisabledState!(true);
    fixture.detectChanges();

    expect(component.disabled).toBeTrue();
    expect(component.fieldClasses).toContain('cursor-not-allowed');

    const inputEl = fixture.nativeElement.querySelector('input');
    expect(inputEl.disabled).toBeTrue();
  });

  it('should return correct wrapperSizeClasses', () => {
    component.size = 'tiny';
    expect(component.wrapperSizeClasses).toContain('w-20');

    component.size = 'huge';
    expect(component.wrapperSizeClasses).toContain('w-full max-w-xl');
  });
});

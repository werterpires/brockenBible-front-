import { CommonModule } from '@angular/common';
import { Component, forwardRef, Input } from '@angular/core';
import {
  ControlValueAccessor,
  NG_VALUE_ACCESSOR,
} from '@angular/forms';
import { SelectOption } from './types';

let nextUniqueId = 0;

@Component({
  selector: 'app-custom-input',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './custom-input.component.html',
  styleUrl: './custom-input.component.css',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => CustomInputComponent),
      multi: true,
    },
  ],
})
export class CustomInputComponent implements ControlValueAccessor {
  private readonly defaultId = `bb-input-${nextUniqueId++}`;

  @Input() id = '';
  @Input() selectOptions: SelectOption[] = [];
  @Input() label = '';
  @Input() inputType: 'number' | 'text' | 'select' = 'text';
  @Input() size: 'tiny' | 'small' | 'medium' | 'big' | 'huge' = 'medium';
  @Input() placeholder = '';
  @Input() helpText = '';
  @Input() disabled = false;
  @Input() required = false;
  @Input() customValidators: ((value: string) => string | null)[] = [];

  value = '';
  errorMessages: string[] = [];
  isFocused = false;
  isTouched = false;

  onChange = (_value: string) => {};
  onTouched = () => {};

  get inputId(): string {
    return this.id || this.defaultId;
  }

  get isRequired(): boolean {
    return (
      this.required ||
      this.customValidators.some(
        (fn) => fn.name === 'required' || fn.toString().includes('obrigatório')
      )
    );
  }

  get wrapperSizeClasses(): string {
    switch (this.size) {
      case 'tiny':
        return 'w-20 min-w-[5rem]';
      case 'small':
        return 'w-28 min-w-[7rem]';
      case 'medium':
        return 'w-44 min-w-[11rem]';
      case 'big':
        return 'w-64 min-w-[16rem]';
      case 'huge':
        return 'w-full max-w-xl';
      default:
        return 'w-full';
    }
  }

  get fieldClasses(): string {
    const base =
      'w-full text-sm rounded-lg border transition-all duration-200 outline-none ' +
      'placeholder:text-slate-400 dark:placeholder:text-slate-500 ';

    if (this.disabled) {
      return (
        base +
        'bg-slate-100 dark:bg-slate-800/80 border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-500 cursor-not-allowed opacity-75'
      );
    }

    if (this.errorMessages.length > 0) {
      return (
        base +
        'bg-rose-50/50 dark:bg-rose-950/20 border-rose-500 dark:border-rose-500 text-rose-950 dark:text-rose-100 ' +
        'focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20 dark:focus:ring-rose-500/25 error-input'
      );
    }

    return (
      base +
      'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 ' +
      'hover:border-slate-400 dark:hover:border-slate-600 ' +
      'focus:border-amber-500 dark:focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 dark:focus:ring-amber-500/25'
    );
  }

  writeValue(value: string): void {
    this.value = value ?? '';
  }

  registerOnChange(fn: any): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }

  setDisabledState?(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }

  onInput(event: Event): void {
    const target = event.target as HTMLInputElement | HTMLSelectElement;
    this.value = target.value;
    this.onChange(this.value);
  }

  onFocus(): void {
    this.isFocused = true;
  }

  onBlur(): void {
    this.isFocused = false;
    this.isTouched = true;
    this.onTouched();
    this.validate();
  }

  validate(): void {
    this.errorMessages = [];
    this.customValidators.forEach((validator) => {
      const result = validator(this.value);
      if (result) {
        this.errorMessages.push(result);
      }
    });
  }
}

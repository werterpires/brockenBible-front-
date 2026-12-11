import { CommonModule } from '@angular/common';
import {
  Component,
  ContentChildren,
  EventEmitter,
  Input,
  Output,
  QueryList,
} from '@angular/core';
import { ModalComponent } from '../../structures/modal/modal.component';
import { CustomInputComponent } from '../custom-input/custom-input.component';

@Component({
  selector: 'app-custom-form',
  standalone: true,
  imports: [CommonModule, ModalComponent],
  templateUrl: './custom-form.component.html',
  styleUrl: './custom-form.component.css',
})
export class CustomFormComponent {
  @Output() saveEmmitter = new EventEmitter<void>();
  @Output() cancelEmmitter = new EventEmitter<void>();

  @Input() title = 'Criação';
  @Input() subtitle?: string;
  @Input() saveText = 'Salvar';
  @Input() cancelText = 'Cancelar';
  @Input() isSubmitting = false;
  @Input() disabled = false;

  @ContentChildren(CustomInputComponent, { descendants: true })
  inputs!: QueryList<CustomInputComponent>;

  validateForm(): boolean {
    let isValid = true;
    if (this.inputs) {
      this.inputs.forEach((input) => {
        input.validate();
        if (input.errorMessages.length > 0) {
          isValid = false;
        }
      });
    }
    return isValid;
  }

  onSave(): void {
    if (this.disabled || this.isSubmitting) {
      return;
    }
    if (this.validateForm()) {
      this.saveEmmitter.emit();
    }
  }

  onCancel(): void {
    if (!this.isSubmitting) {
      this.cancelEmmitter.emit();
    }
  }
}

import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class FormValidationService {

  constructor() { }

  minMax(min: number, max: number) {
    return (control: any) => {
      if (control && control.value != null && (control.value > max || control.value < min)) {
        return {
          minMax: true
        };
      }
      return null;
    };
  }
}

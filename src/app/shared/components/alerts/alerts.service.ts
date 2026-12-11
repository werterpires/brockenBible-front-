import { Injectable } from '@angular/core';
import { Observable, Subject } from 'rxjs';
import { Alert, AlertType } from './types';

@Injectable({
  providedIn: 'root',
})
export class AlertsService {
  showSubsject: Subject<Alert> = new Subject<Alert>();
  show$: Observable<Alert> = this.showSubsject.asObservable();

  initialAlert: Alert = {
    type: 'info',
    title: '',
    description: [],
    show: false,
  };

  counter: number = 0;

  show(alert: Alert): void {
    if (alert.show === undefined) {
      alert.show = true;
    }
    this.showSubsject.next(alert);
  }

  hide(): void {
    this.showSubsject.next(this.initialAlert);
  }

  success(title: string, description?: string | string[], duration: number = 5000): void {
    this.showAlert('success', title, description, duration);
  }

  error(title: string, description?: string | string[], duration: number = 7000): void {
    this.showAlert('error', title, description, duration);
  }

  warning(title: string, description?: string | string[], duration: number = 6000): void {
    this.showAlert('warning', title, description, duration);
  }

  info(title: string, description?: string | string[], duration: number = 5000): void {
    this.showAlert('info', title, description, duration);
  }

  private showAlert(
    type: AlertType,
    title: string,
    description?: string | string[],
    duration: number = 5000
  ): void {
    const descArray: string[] = Array.isArray(description)
      ? description
      : description
      ? [description]
      : [];

    this.show({
      type,
      title,
      description: descArray,
      show: true,
      duration,
    });
  }
}


import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  OnDestroy,
  OnInit,
} from '@angular/core';
import { Subscription } from 'rxjs';
import { Alert } from './types';
import { AlertsService } from './alerts.service';

@Component({
  selector: 'app-alerts',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './alerts.component.html',
  styleUrl: './alerts.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AlertsComponent implements OnInit, OnDestroy {
  alert: Alert = {
    type: 'info',
    title: '',
    description: [],
    show: false,
  };

  private subscription?: Subscription;
  private autoDismissTimeout?: any;

  constructor(
    private readonly alertsService: AlertsService,
    private readonly cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.subscription = this.alertsService.show$.subscribe((alert) => {
      this.alert = alert;
      this.clearAutoDismiss();

      if (alert && alert.show) {
        const duration = alert.duration ?? 6000;
        if (duration > 0) {
          this.autoDismissTimeout = setTimeout(() => {
            this.hide();
          }, duration);
        }
      }

      this.cdr.markForCheck();
    });
  }

  ngOnDestroy(): void {
    this.clearAutoDismiss();
    this.subscription?.unsubscribe();
  }

  hide(): void {
    this.clearAutoDismiss();
    this.alertsService.hide();
  }

  get containerVariantClass(): string {
    switch (this.alert.type) {
      case 'error':
        return 'border-rose-500/50 dark:border-rose-500/40 border-l-rose-500';
      case 'success':
        return 'border-emerald-500/50 dark:border-emerald-500/40 border-l-emerald-500';
      case 'warning':
        return 'border-amber-500/50 dark:border-amber-500/40 border-l-amber-500';
      case 'info':
      default:
        return 'border-sky-500/50 dark:border-sky-500/40 border-l-sky-500';
    }
  }

  private clearAutoDismiss(): void {
    if (this.autoDismissTimeout) {
      clearTimeout(this.autoDismissTimeout);
      this.autoDismissTimeout = undefined;
    }
  }
}

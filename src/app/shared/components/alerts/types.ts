export type AlertType = 'error' | 'warning' | 'info' | 'success';

export interface Alert {
  type: AlertType;
  title: string;
  description: string[];
  show: boolean;
  duration?: number;
  id?: string;
}


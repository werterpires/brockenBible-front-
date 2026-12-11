export type CorrelationAccent = 'amber' | 'sky' | 'emerald' | 'violet';

export type CorrelationIcon = 'theme' | 'original' | 'root' | 'group';

/** Normalized row rendered by CorrelationCardComponent, independent of the backend shape. */
export interface CorrelationCardItem {
  id: number;
  label: string;
  secondary?: string;
  /** Extra short text rendered as a chip (e.g. groupRoot of an etymological group). */
  tag?: string;
  occurrences: number;
}

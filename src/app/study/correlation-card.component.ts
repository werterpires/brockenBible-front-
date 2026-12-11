import { NgClass, NgFor, NgIf, NgSwitch, NgSwitchCase } from '@angular/common';
import { Component, Input } from '@angular/core';
import {
  CorrelationAccent,
  CorrelationCardItem,
  CorrelationIcon,
} from './correlation-card.types';
import { isHebrewText, relativeWidth } from './script.utils';

interface AccentClasses {
  iconBox: string;
  badge: string;
  bar: string;
}

// Full class strings (no interpolation) so Tailwind's scanner keeps them.
const ACCENTS: Record<CorrelationAccent, AccentClasses> = {
  amber: {
    iconBox: 'bg-amber-500/10 border-amber-500/20 text-amber-600 dark:text-amber-400',
    badge: 'bg-amber-500/10 border-amber-500/20 text-amber-700 dark:text-amber-400',
    bar: 'bg-amber-500',
  },
  sky: {
    iconBox: 'bg-sky-500/10 border-sky-500/20 text-sky-600 dark:text-sky-400',
    badge: 'bg-sky-500/10 border-sky-500/20 text-sky-700 dark:text-sky-400',
    bar: 'bg-sky-500',
  },
  emerald: {
    iconBox: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-600 dark:text-emerald-400',
    badge: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-700 dark:text-emerald-400',
    bar: 'bg-emerald-500',
  },
  violet: {
    iconBox: 'bg-violet-500/10 border-violet-500/20 text-violet-600 dark:text-violet-400',
    badge: 'bg-violet-500/10 border-violet-500/20 text-violet-700 dark:text-violet-400',
    bar: 'bg-violet-500',
  },
};

@Component({
  selector: 'app-correlation-card',
  standalone: true,
  imports: [NgClass, NgFor, NgIf, NgSwitch, NgSwitchCase],
  templateUrl: './correlation-card.component.html',
})
export class CorrelationCardComponent {
  @Input({ required: true }) title = '';
  @Input() icon: CorrelationIcon = 'theme';
  @Input() accent: CorrelationAccent = 'amber';
  @Input() items: CorrelationCardItem[] = [];
  @Input() emptyMessage = 'Nenhum item correlacionado neste livro';
  @Input() loading = false;
  /** Enables dir="rtl" on labels/tags that contain Hebrew (originals, roots, groupRoot). */
  @Input() detectScript = false;
  /** Number of skeleton rows while loading. */
  readonly skeletonRows = [0, 1, 2, 3];

  get classes(): AccentClasses {
    return ACCENTS[this.accent];
  }

  get maxOccurrences(): number {
    return this.items.reduce((max, i) => Math.max(max, i.occurrences), 0);
  }

  widthFor(item: CorrelationCardItem): number {
    return relativeWidth(item.occurrences, this.maxOccurrences);
  }

  isRtl(text?: string): boolean {
    return this.detectScript && isHebrewText(text);
  }

  trackById(_: number, item: CorrelationCardItem): number {
    return item.id;
  }
}

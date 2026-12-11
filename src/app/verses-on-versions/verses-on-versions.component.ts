import { CommonModule } from '@angular/common';
import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AlertsService } from '../shared/components/alerts/alerts.service';
import { CustomFormComponent } from '../shared/components/custom-form/custom-form.component';
import { CustomInputComponent } from '../shared/components/custom-input/custom-input.component';
import { SelectOption } from '../shared/components/custom-input/types';
import * as validators from '../shared/components/custom-input/validators';
import { Paginator } from '../shared/types';
import { Version } from '../verses/types';
import { VersionsService } from '../versions/versions.service';
import { VerseOnVersion } from './types';
import { versesOnVersionsService } from './verses-on-versions.service';
import * as utils from './verses-on-versions.utils';

@Component({
  selector: 'app-verses-on-versions',
  standalone: true,
  imports: [
    CommonModule,
    CustomFormComponent,
    CustomInputComponent,
    FormsModule,
  ],
  templateUrl: './verses-on-versions.component.html',
  styleUrl: './verses-on-versions.component.css',
})
export class VersesOnVersionsComponent implements OnInit, OnChanges {
  @Input() versesOnVersions: VerseOnVersion[] = [];
  @Input() verseId!: number;
  createVerseOnVersionData = { ...utils.createVerseOnVersionData };

  creating = false;
  isSubmitting = false;
  versionsPaginator: Paginator = {
    limit: 100,
    offset: 0,
    orderBy: 'version_name',
    direction: 'asc',
  };
  validators = validators;

  versions: Version[] = [];
  selectOption: SelectOption[] = [];

  min = 0;
  max = 0;

  constructor(
    private readonly versionsService: VersionsService,
    private readonly versesOnVersionsService: versesOnVersionsService,
    private readonly alertsService: AlertsService
  ) {}

  ngOnInit(): void {
    this.getAllVersions();
    this.processVersionsSimilarity();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['versesOnVersions']) {
      this.processVersionsSimilarity();
    }
  }

  processVersionsSimilarity(): void {
    if (!this.versesOnVersions) {
      this.versesOnVersions = [];
    }

    if (this.versesOnVersions.length > 0) {
      this.getMinAndmax(this.versesOnVersions);
      this.versesOnVersions.sort(
        (a, b) => (a.textNumber || 0) - (b.textNumber || 0)
      );
    }
  }

  openCreateModal(): void {
    this.createVerseOnVersionData = { ...utils.createVerseOnVersionData };
    this.creating = true;
  }

  closeCreateModal(): void {
    this.creating = false;
    this.isSubmitting = false;
    this.createVerseOnVersionData = { ...utils.createVerseOnVersionData };
  }

  createVerseOnVersion(): void {
    if (this.isSubmitting) return;

    this.isSubmitting = true;
    this.createVerseOnVersionData.verseId = this.verseId;
    this.createVerseOnVersionData.versionId = Number(
      this.createVerseOnVersionData.versionId
    );

    this.versesOnVersionsService
      .createVerseOnVersion(this.createVerseOnVersionData)
      .subscribe({
        next: (verseOnVersion) => {
          verseOnVersion.version = this.versions.find(
            (version) =>
              version.versionId === this.createVerseOnVersionData.versionId
          );
          if (!this.versesOnVersions) {
            this.versesOnVersions = [];
          }
          this.versesOnVersions.push(verseOnVersion);
          if (this.versesOnVersions.length > 0) {
            this.getMinAndmax(this.versesOnVersions);
          }
          this.createVerseOnVersionData = { ...utils.createVerseOnVersionData };
          this.creating = false;
          this.isSubmitting = false;
          this.alertsService.success(
            'Versão vinculada',
            'Nova versão textual adicionada com sucesso.'
          );
        },
        error: (error) => {
          this.isSubmitting = false;
          this.alertsService.error(
            'Erro ao adicionar versão',
            error?.message || 'Não foi possível vincular a versão textual.'
          );
        },
      });
  }

  getAllVersions(): void {
    this.versionsService.getVersions(this.versionsPaginator).subscribe({
      next: (versions) => {
        this.versions = versions;
        this.selectOption = this.versions.map((version) => {
          return {
            value: version.versionId.toString(),
            label: version.versionName,
          };
        });
      },
      error: (error) => {
        this.alertsService.error(
          'Erro ao carregar versões',
          'Não foi possível listar as versões bíblicas disponíveis.'
        );
      },
    });
  }

  textToValue = (text: VerseOnVersion): number => {
    if (!text?.verseText) return 0;
    const valor = text.verseText
      .split('')
      .reduce((sum, char) => sum + char.charCodeAt(0), 0);
    text.textNumber = valor;
    return valor;
  };

  mapValueToHue(value: number, min: number, max: number): number {
    if (max === min) return 180;
    return 20 + ((value - min) / (max - min)) * (340 - 20);
  }

  hslToRgb(h: number, s: number, l: number): string {
    s /= 100;
    l /= 100;
    const k = (n: number) => (n + h / 30) % 12;
    const a = s * Math.min(l, 1 - l);
    const f = (n: number) =>
      l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
    const [r, g, b] = [f(0), f(8), f(4)];
    return `rgb(${Math.round(r * 255)}, ${Math.round(g * 255)}, ${Math.round(
      b * 255
    )})`;
  }

  getMinAndmax(phrases: VerseOnVersion[]): void {
    if (!phrases || phrases.length === 0) {
      this.min = 0;
      this.max = 0;
      return;
    }
    const values = phrases.map(this.textToValue);
    this.min = Math.min(...values);
    this.max = Math.max(...values);
  }

  assignColorsToPhrases(phrase: VerseOnVersion): string {
    const value = this.textToValue(phrase);
    const saturation = 100;
    const lightness = 50;

    const hue = this.mapValueToHue(value, this.min, this.max);
    return this.hslToRgb(hue, saturation, lightness);
  }
}

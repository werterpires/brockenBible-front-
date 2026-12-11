import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { catchError, Observable, throwError } from 'rxjs';
import { ValueOnMorphologicalAnalysis } from '../values-on-morphological-analysis/types';
import { MorphologicalAnalysisOnOriginal } from './types';

@Injectable({
  providedIn: 'root',
})
export class MorphologicalAnalysisOnOriginalsService {
  constructor(private readonly httpClient: HttpClient) {}

  getMorphologicalAnalysisByOriginalId(
    originalId: number,
    orderBy: string = 'morph_analysis_id'
  ): Observable<MorphologicalAnalysisOnOriginal[]> {
    return this.httpClient
      .get<MorphologicalAnalysisOnOriginal[]>(
        `http://localhost:3000/morphological-analysis-on-originals/original/${originalId}/${orderBy}`
      )
      .pipe(
        catchError((error: HttpErrorResponse) => {
          return throwError(() => error);
        })
      );
  }

  getValuesOnMorphAnalysisByMorphAnalysisId(
    morphAnalysisId: number,
    orderBy: string = 'words_property_name'
  ): Observable<ValueOnMorphologicalAnalysis[]> {
    return this.httpClient
      .get<ValueOnMorphologicalAnalysis[]>(
        `http://localhost:3000/values-on-morphological-analysis/morphological-analysis/${morphAnalysisId}/${orderBy}`
      )
      .pipe(
        catchError((error: HttpErrorResponse) => {
          return throwError(() => error);
        })
      );
  }
}


import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { catchError, Observable, throwError } from 'rxjs';
import { BookCorrelations } from './types';

@Injectable({
  providedIn: 'root',
})
export class StudyService {
  constructor(private readonly httpClient: HttpClient) {}

  getBookCorrelations(bookId: number): Observable<BookCorrelations> {
    return this.httpClient
      .get<BookCorrelations>(
        `http://localhost:3000/studies/correlations/book/${bookId}`
      )
      .pipe(
        catchError((error: HttpErrorResponse) => {
          return throwError(() => error);
        })
      );
  }
}

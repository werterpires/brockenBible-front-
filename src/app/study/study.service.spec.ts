import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { StudyService } from './study.service';
import { BookCorrelations } from './types';

describe('StudyService', () => {
  let service: StudyService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(StudyService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('should GET correlations for a book', () => {
    const payload: BookCorrelations = {
      bookId: 1,
      themes: [],
      originals: [],
      roots: [],
      etymologicalGroups: [],
    };

    service.getBookCorrelations(1).subscribe((res) => {
      expect(res).toEqual(payload);
    });

    const req = httpMock.expectOne(
      'http://localhost:3000/studies/correlations/book/1'
    );
    expect(req.request.method).toBe('GET');
    req.flush(payload);
  });

  it('should propagate HTTP errors', () => {
    let status = 0;
    service.getBookCorrelations(2).subscribe({
      error: (err) => (status = err.status),
    });

    httpMock
      .expectOne('http://localhost:3000/studies/correlations/book/2')
      .flush('erro', { status: 500, statusText: 'Server Error' });
    expect(status).toBe(500);
  });
});

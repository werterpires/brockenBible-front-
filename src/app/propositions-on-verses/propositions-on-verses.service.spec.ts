import { TestBed } from '@angular/core/testing';
import {
  HttpClientTestingModule,
  HttpTestingController,
} from '@angular/common/http/testing';
import { PropositionsOnVersesService } from './propositions-on-verses.service';
import { CreateProposition, PropositionOnVerse } from './types';
import { ThemeOnProposition } from '../themes-on-propositions/types';
import { Proposition } from '../propositions/types';

describe('PropositionsOnVersesService', () => {
  let service: PropositionsOnVersesService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [PropositionsOnVersesService],
    });

    service = TestBed.inject(PropositionsOnVersesService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should post createProposition', () => {
    const payload: CreateProposition = {
      versesId: [1, 2],
      propositionText: 'No princípio',
    };
    const mockResponse: Proposition = {
      propositionId: 5,
      verseId: 1,
      propositionText: 'No princípio',
    };

    service.createProposition(payload).subscribe((res) => {
      expect(res).toEqual(mockResponse);
    });

    const req = httpMock.expectOne('http://localhost:3000/propositions');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(payload);
    req.flush(mockResponse);
  });

  it('should fetch propositions on verse by verseId', () => {
    const mockData: PropositionOnVerse[] = [
      {
        propositionId: 1,
        verseId: 10,
      },
    ];

    service.getPropositionsOnVersesByVerseId(10).subscribe((res) => {
      expect(res).toEqual(mockData);
    });

    const req = httpMock.expectOne(
      'http://localhost:3000/propositions-on-verses/verse/10/proposition_id'
    );
    expect(req.request.method).toBe('GET');
    req.flush(mockData);
  });

  it('should fetch themes on proposition by propositionId', () => {
    const mockThemes: ThemeOnProposition[] = [
      {
        themeId: 1,
        PropositionId: 20,
      },
    ];

    service.getAllThemesOnPropositionsByPropositionId(20).subscribe((res) => {
      expect(res).toEqual(mockThemes);
    });

    const req = httpMock.expectOne(
      'http://localhost:3000/themes-on-propositions/proposition/20/theme_text'
    );
    expect(req.request.method).toBe('GET');
    req.flush(mockThemes);
  });
});

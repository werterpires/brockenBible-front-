import { TestBed } from '@angular/core/testing';
import {
  HttpClientTestingModule,
  HttpTestingController,
} from '@angular/common/http/testing';
import { MorphologicalAnalysisOnOriginalsService } from './morphological-analysis-on-originals.service';
import { MorphologicalAnalysisOnOriginal } from './types';
import { ValueOnMorphologicalAnalysis } from '../values-on-morphological-analysis/types';

describe('MorphologicalAnalysisOnOriginalsService', () => {
  let service: MorphologicalAnalysisOnOriginalsService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [MorphologicalAnalysisOnOriginalsService],
    });

    service = TestBed.inject(MorphologicalAnalysisOnOriginalsService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should fetch morphological analysis by original id with default order', () => {
    const mockData: MorphologicalAnalysisOnOriginal[] = [
      {
        morphAnalysisId: 10,
        originalId: 100,
        morphologicalAnalysis: {
          morphAnalysisId: 10,
          analysisName: 'Análise Teste',
        },
      },
    ];

    service.getMorphologicalAnalysisByOriginalId(100).subscribe((result) => {
      expect(result).toEqual(mockData);
    });

    const req = httpMock.expectOne(
      'http://localhost:3000/morphological-analysis-on-originals/original/100/morph_analysis_id'
    );
    expect(req.request.method).toBe('GET');
    req.flush(mockData);
  });

  it('should fetch morphological analysis by original id with custom order', () => {
    service
      .getMorphologicalAnalysisByOriginalId(100, 'analysis_name')
      .subscribe();

    const req = httpMock.expectOne(
      'http://localhost:3000/morphological-analysis-on-originals/original/100/analysis_name'
    );
    expect(req.request.method).toBe('GET');
    req.flush([]);
  });

  it('should fetch values on morphological analysis by id', () => {
    const mockValues: ValueOnMorphologicalAnalysis[] = [
      {
        morphAnalysisId: 10,
        possibleValueId: '1',
      },
    ];

    service.getValuesOnMorphAnalysisByMorphAnalysisId(10).subscribe((res) => {
      expect(res).toEqual(mockValues);
    });

    const req = httpMock.expectOne(
      'http://localhost:3000/values-on-morphological-analysis/morphological-analysis/10/words_property_name'
    );
    expect(req.request.method).toBe('GET');
    req.flush(mockValues);
  });
});

import { TestBed } from '@angular/core/testing';
import { AffaireGroupingService } from './affaire-grouping';


describe('AffaireGroupingService', () => {
  let service: AffaireGroupingService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AffaireGroupingService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

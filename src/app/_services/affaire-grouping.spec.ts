import { TestBed } from '@angular/core/testing';

import { AffaireGrouping } from './affaire-grouping';

describe('AffaireGrouping', () => {
  let service: AffaireGrouping;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AffaireGrouping);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

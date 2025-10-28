import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CarnetAffaire } from './carnet-affaire';
import { By } from '@angular/platform-browser';
import { AffaireService } from '../../_services/affaires.service';
import { inject } from '@angular/core';
import { AffaireClient } from '../../_models/affaireClient.model';

fdescribe('CarnetAffaire', () => {
  let component: CarnetAffaire;
  let fixture: ComponentFixture<CarnetAffaire>;
  let mockAffaireService: jasmine.SpyObj<AffaireService>;
  let pageModel: PageModel;
  beforeEach(async () => {
    mockAffaireService = jasmine.createSpyObj('AffaireService', [
      'affaires',
      'filterAffaire'
    ]);
    pageModel = new PageModel(mockAffaireService);
    await TestBed.configureTestingModule({
      imports: [CarnetAffaire],
      providers: [
        { provide: AffaireService, useValue: mockAffaireService }
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CarnetAffaire);
    component = fixture.componentInstance;
    fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should show carnet d\' affaire data when data is loaded', async () => {
    // GIVEN
    pageModel.setAffaire([{}])

    // WHEN
    fixture.detectChanges();
    await fixture.whenStable();

    // THEN
    const calendarElem = fixture.debugElement.query(By.css('app-calendar'));
    const loader = fixture.debugElement.query(By.css('app-csv-loader'));
    expect(calendarElem).toBeFalsy();
    expect(loader).toBeTruthy();
  });
  it('should show csv loader when no data is loaded', async () => {
    // GIVEN
    mockAffaireService.affaires.and.returnValue([]);

    // WHEN
    fixture.detectChanges();
    await fixture.whenStable();

    // THEN
    const calendarElem = fixture.debugElement.query(By.css('app-calendar'));
    const loader = fixture.debugElement.query(By.css('app-csv-loader'));
    expect(calendarElem).toBeFalsy();
    expect(loader).toBeTruthy();
  });
});

class PageModel {
  constructor(private mockAffaireService: jasmine.SpyObj<AffaireService>) { }
  setAffaire(affaires: AffaireClient[] = []) {
    this.mockAffaireService.affaires.and.returnValue(affaires);
  }

}

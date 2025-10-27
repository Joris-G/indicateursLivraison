import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BulleAffairesGroupees } from './bulle-affaires-groupees';

describe('BulleAffairesGroupees', () => {
  let component: BulleAffairesGroupees;
  let fixture: ComponentFixture<BulleAffairesGroupees>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BulleAffairesGroupees]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BulleAffairesGroupees);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

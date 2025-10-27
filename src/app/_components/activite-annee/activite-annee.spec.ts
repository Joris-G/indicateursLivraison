import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ActiviteAnnee } from './activite-annee';

describe('ActiviteAnnee', () => {
  let component: ActiviteAnnee;
  let fixture: ComponentFixture<ActiviteAnnee>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ActiviteAnnee]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ActiviteAnnee);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

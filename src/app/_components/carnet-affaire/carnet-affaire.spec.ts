import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CarnetAffaire } from './carnet-affaire';

fdescribe('CarnetAffaire', () => {
  let component: CarnetAffaire;
  let fixture: ComponentFixture<CarnetAffaire>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CarnetAffaire]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CarnetAffaire);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should show carnet d\' affaire data when data is loaded', ()=>{
    
  });
  it('should show csv loader when no data is loaded', ()=>{

  });
});

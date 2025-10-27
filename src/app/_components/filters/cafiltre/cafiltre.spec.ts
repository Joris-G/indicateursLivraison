import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CAFiltre } from './cafiltre';

describe('CAFiltre', () => {
  let component: CAFiltre;
  let fixture: ComponentFixture<CAFiltre>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CAFiltre]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CAFiltre);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

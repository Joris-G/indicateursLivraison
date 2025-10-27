import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CalendarNavigation } from './calendar-navigation';

describe('CalendarNavigation', () => {
  let component: CalendarNavigation;
  let fixture: ComponentFixture<CalendarNavigation>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CalendarNavigation]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CalendarNavigation);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

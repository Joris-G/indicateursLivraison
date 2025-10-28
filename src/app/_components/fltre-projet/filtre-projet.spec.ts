import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FiltreProjetComponent } from './filtre-projet';

describe('Filtre', () => {
  let component: FiltreProjetComponent;
  let fixture: ComponentFixture<FiltreProjetComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FiltreProjetComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FiltreProjetComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

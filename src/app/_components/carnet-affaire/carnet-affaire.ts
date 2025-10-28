import { Component, inject, signal } from '@angular/core';
import { CalendarComponent } from '../calendrier/calendrier.component';
import { CsvLoaderComponent } from '../utils/csv-loader/csv-loader';
import { AffaireService } from '../../_services/affaires.service';
import { FiltreProjetComponent } from '../fltre-projet/filtre-projet';
import { AnalyticsComponent } from '../analytics/analytics';
import { AsyncPipe } from '@angular/common';
import { CalendarNavigation } from '../calendar-navigation/calendar-navigation';

@Component({
  selector: 'app-carnet-affaire',
  imports: [CalendarComponent,CsvLoaderComponent,AnalyticsComponent,FiltreProjetComponent,AsyncPipe, CalendarNavigation
  ],
  templateUrl: './carnet-affaire.html',
  styleUrl: './carnet-affaire.scss',
})
export class CarnetAffaire {
  protected readonly affaireService: AffaireService = inject(AffaireService);
  protected readonly affaires = this.affaireService.affaires;
  protected currentDate = signal(new Date());
    
  // updateCurrentDate(updatedDate:Date){
  //   this.currentDate.update(date=> updatedDate);
  // }
}

import { Component, inject, OnDestroy, input, computed } from '@angular/core';
import { AffaireService } from '../../_services/affaires.service';
import { AffaireClient } from '../../_models/affaireClient.model';
import { DatePipe, TitleCasePipe } from '@angular/common';
import { Subject } from 'rxjs';
import { BulleAffairesGroupees } from '../bulle-affaires-groupees/bulle-affaires-groupees';
import { CalendrierService, MonthData } from '../../_services/calendrier.service';

export const WEEKDAYS = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];

// Interface pour les affaires groupées par projet
export interface AffaireGroupee {
  projet: AffaireClient['projet'];
  affaires: AffaireClient[];
  chiffreAffaireTotal: number;
  dateClient: Date; // La date la plus proche (deadline la plus urgente)
}
@Component({
  selector: 'app-calendar',
  templateUrl: './calendrier.component.html',
  styleUrls: ['./calendrier.component.scss'],
  imports: [DatePipe, TitleCasePipe,BulleAffairesGroupees], 
})
export class CalendarComponent {
  protected readonly calendrierService = inject(CalendrierService);
  protected readonly affaireService: AffaireService = inject(AffaireService);
 
  calendarDate = input.required<Date>();
  affaires = input.required<AffaireClient[]>();
  monthsPerLoad = input<number>(1);
  
  months  = computed<MonthData[]>(()=>{
    return this.calendrierService.generateMultipleMonths(this.calendarDate(),this.monthsPerLoad(),this.affaires())
  });
  loading = false;
  hasData = false;



}
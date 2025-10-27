import { Component, inject, Input } from '@angular/core';
import { BulleAffaireComponent } from '../bulle-affaire/bulle-affaire.component';
import { CaseJour } from '../case-jour/case-jour.component';
import { AffaireClient } from '../../_models/affaireClient.model';
import { AffaireService } from '../../_services/affaires.service';


interface DayCell {
  date: Date;
  deliveries: AffaireClient[];
  outside: boolean; // en dehors de l'année affichée
}

interface WeekColumn {
  weekNumber: number;
  monthName: string;
  firstOfMonth: boolean;
  days: DayCell[]; // toujours 7 jours (lun-dim)
}

@Component({
  selector: 'app-activite-annee',
  imports: [BulleAffaireComponent],
  templateUrl: './activite-annee.html',
  styleUrl: './activite-annee.scss'
})
export class ActiviteAnnee {
  @Input() deliveries: AffaireClient[] = [];
  @Input() year: number = new Date().getFullYear();

  weeks: WeekColumn[] = [];
  weekdays = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];


  private readonly affaireService: AffaireService = inject(AffaireService);

  ngOnInit(): void {
this.loadData();

  }

  private async loadData(){
    await this.getAffaire();
    this.buildYear();
  }

   private async getAffaire(){
    const dateToday = new Date();
    const start = startOfYear(dateToday);
    const end = endOfYear(dateToday);

    let deliveriesForRange: AffaireClient[] = [];
    if (this.deliveries && this.deliveries.length) {
      deliveriesForRange = this.deliveries.filter(d => {
        const day = new Date(d.dateClient + 'T00:00:00');
        return day >= start && day <= end;
      });
    } else {
      this.deliveries = await this.affaireService.fetchDeliveriesBetween(start.toISOString(), end.toISOString());
    }
  }

  private buildYear(): void {
    const firstDayOfYear = new Date(this.year, 0, 1);
    const lastDayOfYear = new Date(this.year, 11, 31);

    // On se cale sur le lundi de la première semaine
    let startDate = this.getMonday(firstDayOfYear);

    // Boucle semaine par semaine
    let currentDate = new Date(startDate);
    while (currentDate <= lastDayOfYear || this.weeks.length < 53) {
      const weekDays: DayCell[] = [];

      for (let i = 0; i < 7; i++) {
        const date = new Date(currentDate);
        const deliveriesForDay = this.deliveries.filter(del =>
          this.sameDay(new Date(del.dateClient), date)
        );

        weekDays.push({
          date,
          deliveries: deliveriesForDay,
          outside: date.getFullYear() !== this.year
        });

        currentDate.setDate(currentDate.getDate() + 1);
      }

      const weekNumber = this.getWeekNumber(weekDays[0].date);
      const monthName = weekDays[0].date.toLocaleString('fr-FR', { month: 'short' });
      const firstOfMonth = weekDays[0].date.getDate() <= 7; // première semaine du mois

      this.weeks.push({
        weekNumber,
        monthName,
        firstOfMonth,
        days: weekDays
      });
    }
  }

  private getMonday(d: Date): Date {
    const date = new Date(d);
    const day = date.getDay(); // 0 (dimanche) - 6 (samedi)
    const diff = (day === 0 ? -6 : 1) - day; // ramène au lundi
    date.setDate(date.getDate() + diff);
    return date;
  }

  private sameDay(d1: Date, d2: Date): boolean {
    return d1.getFullYear() === d2.getFullYear() &&
           d1.getMonth() === d2.getMonth() &&
           d1.getDate() === d2.getDate();
  }

  private getWeekNumber(d: Date): number {
    const date = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
    const dayNum = date.getUTCDay() || 7;
    date.setUTCDate(date.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1));
    return Math.ceil((((date.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
  }
}


function startOfYear(dateToday: Date) : Date{
  return new Date(dateToday.getFullYear(), 0, 1);
}

function endOfYear(dateToday: Date):Date {
  return new Date(dateToday.getFullYear(), 11, 31);
}


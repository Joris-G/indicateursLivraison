import { Injectable } from '@angular/core';
import { CaseJour } from '../_components/case-jour/case-jour.component';
import { AffaireClient } from '../_models/affaireClient.model';
import { AffaireGroupee } from '../_components/calendrier/calendrier.component';

export type WeeksData = WeekData[];

export interface WeekData {
  weekLabel: string;
  days: CaseJour[];
}

@Injectable({
  providedIn: 'root'
})
export class CalendrierService {
  
  /**
   * Génère les données pour un mois donné
   */
  generateWeeksData(affaires: AffaireClient[]): WeeksData {
    const weeks = this.buildWeeks(affaires);
    return weeks;
  // return {
  //   monthLabel: date.toLocaleDateString('fr', { month: 'long', year: 'numeric' }),
  //   weeks
  // };
  }

  /**
   * Génère plusieurs mois de données
   */
  // generateMultipleMonths(
  //   startDate: Date, 
  //   monthCount: number, 
  //   affaires: AffaireClient[]
  // ): MonthData[] {
  //   const months: MonthData[] = [];
    
  //   for (let i = 0; i < monthCount; i++) {
  //     const monthDate = this.addMonths(startDate, -i);
  //     months.push(this.generateMonthData(monthDate, affaires));
  //   }
    
  //   return months;
  // }

  /**
   * Groupe les affaires par projet
   */
  groupAffairesByProjet(affaires: AffaireClient[]): AffaireGroupee[] {
    const grouped = new Map<string, AffaireGroupee>();

    affaires.forEach(affaire => {
      const projetName = affaire.projet.nomProjet;

      if (grouped.has(projetName)) {
        const group = grouped.get(projetName)!;
        group.affaires.push(affaire);
        group.chiffreAffaireTotal += affaire.chiffreAffaire;
        
        if (affaire.dateClient < group.dateClient) {
          group.dateClient = affaire.dateClient;
        }
      } else {
        grouped.set(projetName, {
          projet: affaire.projet,
          affaires: [affaire],
          chiffreAffaireTotal: affaire.chiffreAffaire,
          dateClient: affaire.dateClient
        });
      }
    });

    return Array.from(grouped.values());
  }

  /**
   * Vérifie si une date appartient à un mois donné
   */
  isSameMonth(dateStr: string, monthLabel: string): boolean {
    const d = new Date(dateStr);
    return d.toLocaleDateString('fr', { month: 'long', year: 'numeric' }) === monthLabel;
  }

  // ============================================
  // MÉTHODES PRIVÉES - UTILITAIRES DE DATES
  // ============================================

  // private startOfMonth(d: Date): Date {
  //   return new Date(d.getFullYear(), d.getMonth(), 1);
  // }

  // private endOfMonth(d: Date): Date {
  //   return new Date(d.getFullYear(), d.getMonth() + 1, 0);
  // }

  private addMonths(d: Date, delta: number): Date {
    const copy = new Date(d);
    copy.setMonth(copy.getMonth() + delta);
    return copy;
  }

  /**
   * Filtre les affaires pour une plage de dates
   */
  private filterAffairesForRange(affaires: AffaireClient[], start: Date, end: Date): AffaireClient[] {
    return affaires.filter(affaire => {
      const affaireDate = new Date(affaire.dateClient);
      return affaireDate >= start && affaireDate <= end;
    });
  }

  /**
   * Construit les semaines pour un mois
   */
  private buildWeeks(
    affaires: AffaireClient[]
  ): WeekData[] {
    // Calculer le premier jour à afficher
    // Trier les affaires par délai client du plus petit au plus grand
    const sortedAffaires = affaires.sort((a, b) => a.dateClient.getMilliseconds() - b.dateClient.getMilliseconds());
    // récupérer le premier jour
    const firstDayAffaire = sortedAffaires[0].dateClient;
    const lastDayAffaire = sortedAffaires[sortedAffaires.length - 1].dateClient;
    // Déterminer le premier jour de la semaine
    // Calculer le premier jour à afficher (début de la semaine contenant le 1er du mois)
    const first = new Date(firstDayAffaire);
    const diff = (first.getDay() + 6) % 7; // Lundi = 0
    first.setDate(first.getDate() - diff);
    // Calucler le dernier jour à afficher

    const last = new Date(lastDayAffaire);
    const diffEnd = (7 - last.getDay() + 7) % 7;
    last.setDate(last.getDate() + diffEnd);



    // Boucle sur toutes les semaines
    // Boucle sur tous les jours
    // Filter sur les affaire du même jour
    // Si l'affaire est dans le même jour
    // Alors on l'ajoute à la journée


    // Construire les semaines
    const weeks: WeeksData = [];
    let cursor = new Date(first);
    cursor.setHours(0, 0, 0, 0);

    while (cursor <= last) {
      const week: WeekData = {weekLabel : "test",days:[]};

      for (let i = 0; i < 7; i++) {
        const affairesOfDay = affaires.filter(a => this.isSameDay(a.dateClient, cursor));
        
        week.days.push({ 
          date: cursor.toDateString(),
          deliveries: affairesOfDay
        });
        
        cursor.setDate(cursor.getDate() + 1);
      }
      
      weeks.push(week);
    }

    return weeks;
  }

  /**
   * Compare deux dates (sans l'heure)
   */
  private isSameDay(date1: Date, date2: Date): boolean {
    return date1.getFullYear() === date2.getFullYear() &&
           date1.getMonth() === date2.getMonth() &&
           date1.getDate() === date2.getDate();
  }
}
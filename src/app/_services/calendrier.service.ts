import { Injectable } from '@angular/core';
import { CaseJour } from '../_components/case-jour/case-jour.component';
import { AffaireClient } from '../_models/affaireClient.model';
import { AffaireGroupee } from '../_components/calendrier/calendrier.component';


export interface MonthData {
  monthLabel: string;
  weeks: CaseJour[][];
}

@Injectable({
  providedIn: 'root'
})
export class CalendrierService {
  
  /**
   * Génère les données pour un mois donné
   */
  generateMonthData(date: Date, affaires: AffaireClient[]): MonthData {
    const start = this.startOfMonth(date);
    const end = this.endOfMonth(date);
    
    const affairesForRange = this.filterAffairesForRange(affaires, start, end);
    const weeks = this.buildWeeksForMonth(start, end, affairesForRange);
    
    return {
      monthLabel: date.toLocaleDateString('fr', { month: 'long', year: 'numeric' }),
      weeks
    };
  }

  /**
   * Génère plusieurs mois de données
   */
  generateMultipleMonths(
    startDate: Date, 
    monthCount: number, 
    affaires: AffaireClient[]
  ): MonthData[] {
    const months: MonthData[] = [];
    
    for (let i = 0; i < monthCount; i++) {
      const monthDate = this.addMonths(startDate, -i);
      months.push(this.generateMonthData(monthDate, affaires));
    }
    
    return months;
  }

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

  private startOfMonth(d: Date): Date {
    return new Date(d.getFullYear(), d.getMonth(), 1);
  }

  private endOfMonth(d: Date): Date {
    return new Date(d.getFullYear(), d.getMonth() + 1, 0);
  }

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
  private buildWeeksForMonth(
    start: Date, 
    end: Date, 
    affaires: AffaireClient[]
  ): CaseJour[][] {
    
    // Calculer le premier jour à afficher (début de la semaine contenant le 1er du mois)
    const first = new Date(start);
    const diff = (first.getDay() + 6) % 7; // Lundi = 0
    first.setDate(first.getDate() - diff);
    
    // Calculer le dernier jour à afficher
    const last = new Date(end);
    const diffEnd = (7 - last.getDay() + 7) % 7;
    last.setDate(last.getDate() + diffEnd);

    // Construire les semaines
    const weeks: CaseJour[][] = [];
    let cursor = new Date(first);
    cursor.setHours(0, 0, 0, 0);

    while (cursor <= last) {
      const week: CaseJour[] = [];
      
      for (let i = 0; i < 7; i++) {
        const affairesOfDay = affaires.filter(a => this.isSameDay(a.dateClient, cursor));
        
        week.push({ 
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
import { Injectable } from '@angular/core';
import { AffaireClient } from '../_models/affaireClient.model';
import { AffaireGroupee } from '../_components/calendrier/calendrier.component';

export interface GroupByClient {
  client: string;
  affaires: AffaireClient[];
  chiffreAffaireTotal: number;
  nombreAffaires: number;
}

export interface GroupByChargeAffaire {
  chargeAffaire: string;
  affaires: AffaireClient[];
  chiffreAffaireTotal: number;
}

export interface GroupByMontant {
  range: string;
  affaires: AffaireClient[];
  count: number;
}

@Injectable({
  providedIn: 'root'
})
export class AffaireGroupingService {

  /**
   * Groupe les affaires par projet
   */
  groupByProjet(affaires: AffaireClient[]): AffaireGroupee[] {
    const grouped = new Map<string, AffaireGroupee>();

    affaires.forEach(affaire => {
      const projetName = affaire.projet.nomProjet;

      if (grouped.has(projetName)) {
        const group = grouped.get(projetName)!;
        group.affaires.push(affaire);
        group.chiffreAffaireTotal += affaire.chiffreAffaire;
        
        // Garder la date la plus proche (deadline la plus urgente)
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
   * Groupe les affaires par client
   */
  groupByClient(affaires: AffaireClient[]): GroupByClient[] {
    const grouped = new Map<string, GroupByClient>();

    affaires.forEach(affaire => {
      const clientName = affaire.projet.client;

      if (grouped.has(clientName)) {
        const group = grouped.get(clientName)!;
        group.affaires.push(affaire);
        group.chiffreAffaireTotal += affaire.chiffreAffaire;
        group.nombreAffaires++;
      } else {
        grouped.set(clientName, {
          client: clientName,
          affaires: [affaire],
          chiffreAffaireTotal: affaire.chiffreAffaire,
          nombreAffaires: 1
        });
      }
    });

    return Array.from(grouped.values())
      .sort((a, b) => b.chiffreAffaireTotal - a.chiffreAffaireTotal);
  }

  /**
   * Groupe les affaires par chargé d'affaire
   */
  groupByChargeAffaire(affaires: AffaireClient[]): GroupByChargeAffaire[] {
    const grouped = new Map<string, GroupByChargeAffaire>();

    affaires.forEach(affaire => {
      const ca = affaire.projet.chargeAffaire;

      if (grouped.has(ca)) {
        const group = grouped.get(ca)!;
        group.affaires.push(affaire);
        group.chiffreAffaireTotal += affaire.chiffreAffaire;
      } else {
        grouped.set(ca, {
          chargeAffaire: ca,
          affaires: [affaire],
          chiffreAffaireTotal: affaire.chiffreAffaire
        });
      }
    });

    return Array.from(grouped.values())
      .sort((a, b) => b.chiffreAffaireTotal - a.chiffreAffaireTotal);
  }

  /**
   * Groupe les affaires par préparateur
   */
  groupByPreparateur(affaires: AffaireClient[]): Map<string, AffaireClient[]> {
    const grouped = new Map<string, AffaireClient[]>();

    affaires.forEach(affaire => {
      const preparateur = affaire.projet.preparateur;
      
      if (!grouped.has(preparateur)) {
        grouped.set(preparateur, []);
      }
      grouped.get(preparateur)!.push(affaire);
    });

    return grouped;
  }

  /**
   * Groupe les affaires par tranches de montant
   */
  groupByMontantRange(affaires: AffaireClient[]): GroupByMontant[] {
    const ranges = [
      { min: 0, max: 1000, label: '0 - 1 000 €' },
      { min: 1000, max: 5000, label: '1 000 - 5 000 €' },
      { min: 5000, max: 10000, label: '5 000 - 10 000 €' },
      { min: 10000, max: 50000, label: '10 000 - 50 000 €' },
      { min: 50000, max: Infinity, label: '50 000 € et +' }
    ];

    return ranges.map(range => {
      const affairesInRange = affaires.filter(a => 
        a.chiffreAffaire >= range.min && a.chiffreAffaire < range.max
      );

      return {
        range: range.label,
        affaires: affairesInRange,
        count: affairesInRange.length
      };
    }).filter(group => group.count > 0);
  }

  /**
   * Groupe les affaires par statut (livrée / en cours)
   */
  groupByStatut(affaires: AffaireClient[]): Map<string, AffaireClient[]> {
    const grouped = new Map<string, AffaireClient[]>([
      ['livrees', []],
      ['en_cours', []]
    ]);

    affaires.forEach(affaire => {
      if (affaire.dateLivraison) {
        grouped.get('livrees')!.push(affaire);
      } else {
        grouped.get('en_cours')!.push(affaire);
      }
    });

    return grouped;
  }

  /**
   * Groupe les affaires par urgence
   */
  groupByUrgence(affaires: AffaireClient[], now: Date = new Date()): Map<string, AffaireClient[]> {
    const grouped = new Map<string, AffaireClient[]>([
      ['urgente', []], // < 3 jours ou en retard
      ['a_risque', []], // 3-7 jours
      ['normale', []] // > 7 jours
    ]);

    affaires.forEach(affaire => {
      if (affaire.dateLivraison) return; // Déjà livrée

      const joursRestants = Math.floor(
        (affaire.dateClient.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
      );

      if (joursRestants <= 3) {
        grouped.get('urgente')!.push(affaire);
      } else if (joursRestants <= 7) {
        grouped.get('a_risque')!.push(affaire);
      } else {
        grouped.get('normale')!.push(affaire);
      }
    });

    return grouped;
  }

  /**
   * Extrait les valeurs uniques pour les filtres
   */
  getUniqueProjets(affaires: AffaireClient[]): string[] {
    return [...new Set(affaires.map(a => a.projet.nomProjet))].sort();
  }

  getUniqueClients(affaires: AffaireClient[]): string[] {
    return [...new Set(affaires.map(a => a.projet.client))].sort();
  }

  getUniqueChargesAffaire(affaires: AffaireClient[]): string[] {
    return [...new Set(affaires.map(a => a.projet.chargeAffaire))].sort();
  }

  getUniquePreparateurs(affaires: AffaireClient[]): string[] {
    return [...new Set(affaires.map(a => a.projet.preparateur))].sort();
  }
}

import { Injectable } from '@angular/core';
import { AffaireClient } from '../_models/affaireClient.model';
import { FilterOption } from '../_components/fltre-projet/filtre-projet';
import { BehaviorSubject, combineLatest, map, Observable } from 'rxjs';
import { AffaireGroupingService } from './affaire-grouping';
export interface FilterState {
  projets: string[];
  clients: string[];
  chargesAffaire: string[];
  preparateurs: string[];
  montantMin: number | null;
  montantMax: number | null;
  dateDebut: Date | null;
  dateFin: Date | null;
  statutLivraison: 'toutes' | 'livrees' | 'en_cours';
  urgence: 'toutes' | 'urgente' | 'a_risque' | 'normale';
}

const INITIAL_FILTER_STATE: FilterState = {
  projets: [],
  clients: [],
  chargesAffaire: [],
  preparateurs: [],
  montantMin: null,
  montantMax: null,
  dateDebut: null,
  dateFin: null,
  statutLivraison: 'toutes',
  urgence: 'toutes'
};

@Injectable({
  providedIn: 'root'
})
export class FilterStateService {
  
  // Sources de données
  private allAffairesSubject = new BehaviorSubject<AffaireClient[]>([]);
  private filterStateSubject = new BehaviorSubject<FilterState>(INITIAL_FILTER_STATE);

  // Observables publiques
  public filterState$ = this.filterStateSubject.asObservable();
  
  // Affaires filtrées (résultat final)
  public filteredAffaires$: Observable<AffaireClient[]> = combineLatest([
    this.allAffairesSubject,
    this.filterStateSubject
  ]).pipe(
    map(([affaires, filters]) => this.applyFilters(affaires, filters))
  );

  // Options de filtres disponibles (basées sur toutes les affaires)
  public projetOptions$: Observable<FilterOption[]> = this.allAffairesSubject.pipe(
    map(affaires => this.buildProjetOptions(affaires))
  );

  public clientOptions$: Observable<FilterOption[]> = this.allAffairesSubject.pipe(
    map(affaires => this.buildClientOptions(affaires))
  );

  public chargeAffaireOptions$: Observable<FilterOption[]> = this.allAffairesSubject.pipe(
    map(affaires => this.buildChargeAffaireOptions(affaires))
  );

  public preparateurOptions$: Observable<FilterOption[]> = this.allAffairesSubject.pipe(
    map(affaires => this.buildPreparateurOptions(affaires))
  );

  // Statistiques filtrées
  public filterStats$ = this.filteredAffaires$.pipe(
    map(affaires => ({
      total: affaires.length,
      chiffreAffaireTotal: affaires.reduce((sum, a) => sum + a.chiffreAffaire, 0),
      livrees: affaires.filter(a => a.dateLivraison).length,
      enCours: affaires.filter(a => !a.dateLivraison).length
    }))
  );

  constructor(private groupingService: AffaireGroupingService) {}

  // ============================================
  // MÉTHODES PUBLIQUES - MISE À JOUR DES DONNÉES
  // ============================================

  /**
   * Met à jour la source de données complète
   */
  setAllAffaires(affaires: AffaireClient[]): void {
    this.allAffairesSubject.next(affaires);
  }

  // ============================================
  // MÉTHODES PUBLIQUES - GESTION DES FILTRES
  // ============================================

  /**
   * Met à jour les filtres projets
   */
  setProjetFilter(projets: string[]): void {
    this.updateFilterState({ projets });
  }

  /**
   * Met à jour les filtres clients
   */
  setClientFilter(clients: string[]): void {
    this.updateFilterState({ clients });
  }

  /**
   * Met à jour les filtres chargés d'affaire
   */
  setChargeAffaireFilter(chargesAffaire: string[]): void {
    this.updateFilterState({ chargesAffaire });
  }

  /**
   * Met à jour les filtres préparateurs
   */
  setPreparateurFilter(preparateurs: string[]): void {
    this.updateFilterState({ preparateurs });
  }

  /**
   * Met à jour le filtre de montant
   */
  setMontantFilter(min: number | null, max: number | null): void {
    this.updateFilterState({ montantMin: min, montantMax: max });
  }

  /**
   * Met à jour le filtre de période
   */
  setDateFilter(debut: Date | null, fin: Date | null): void {
    this.updateFilterState({ dateDebut: debut, dateFin: fin });
  }

  /**
   * Met à jour le filtre de statut de livraison
   */
  setStatutLivraisonFilter(statut: FilterState['statutLivraison']): void {
    this.updateFilterState({ statutLivraison: statut });
  }

  /**
   * Met à jour le filtre d'urgence
   */
  setUrgenceFilter(urgence: FilterState['urgence']): void {
    this.updateFilterState({ urgence });
  }

  /**
   * Réinitialise tous les filtres
   */
  resetFilters(): void {
    this.filterStateSubject.next(INITIAL_FILTER_STATE);
  }

  /**
   * Réinitialise un filtre spécifique
   */
  resetFilter(filterKey: keyof FilterState): void {
    this.updateFilterState({
      [filterKey]: INITIAL_FILTER_STATE[filterKey]
    });
  }

  /**
   * Récupère l'état actuel des filtres (synchrone)
   */
  getCurrentFilters(): FilterState {
    return this.filterStateSubject.value;
  }

  /**
   * Vérifie si des filtres sont actifs
   */
  hasActiveFilters(): boolean {
    const current = this.getCurrentFilters();
    const initial = INITIAL_FILTER_STATE;

    return current.projets.length > 0 ||
           current.clients.length > 0 ||
           current.chargesAffaire.length > 0 ||
           current.preparateurs.length > 0 ||
           current.montantMin !== initial.montantMin ||
           current.montantMax !== initial.montantMax ||
           current.dateDebut !== initial.dateDebut ||
           current.dateFin !== initial.dateFin ||
           current.statutLivraison !== initial.statutLivraison ||
           current.urgence !== initial.urgence;
  }

  // ============================================
  // MÉTHODES PRIVÉES
  // ============================================

  /**
   * Met à jour partiellement l'état des filtres
   */
  private updateFilterState(partial: Partial<FilterState>): void {
    const current = this.filterStateSubject.value;
    this.filterStateSubject.next({ ...current, ...partial });
  }

  /**
   * Applique tous les filtres aux affaires
   */
  private applyFilters(affaires: AffaireClient[], filters: FilterState): AffaireClient[] {
    let filtered = [...affaires];

    // Filtre par projets
    if (filters.projets.length > 0) {
      filtered = filtered.filter(a => filters.projets.includes(a.projet.nomProjet));
    }

    // Filtre par clients
    if (filters.clients.length > 0) {
      filtered = filtered.filter(a => filters.clients.includes(a.projet.client));
    }

    // Filtre par chargés d'affaire
    if (filters.chargesAffaire.length > 0) {
      filtered = filtered.filter(a => filters.chargesAffaire.includes(a.projet.chargeAffaire));
    }

    // Filtre par préparateurs
    if (filters.preparateurs.length > 0) {
      filtered = filtered.filter(a => filters.preparateurs.includes(a.projet.preparateur));
    }

    // Filtre par montant
    if (filters.montantMin !== null) {
      filtered = filtered.filter(a => a.chiffreAffaire >= filters.montantMin!);
    }
    if (filters.montantMax !== null) {
      filtered = filtered.filter(a => a.chiffreAffaire <= filters.montantMax!);
    }

    // Filtre par période
    if (filters.dateDebut !== null) {
      filtered = filtered.filter(a => a.dateClient >= filters.dateDebut!);
    }
    if (filters.dateFin !== null) {
      filtered = filtered.filter(a => a.dateClient <= filters.dateFin!);
    }

    // Filtre par statut de livraison
    if (filters.statutLivraison !== 'toutes') {
      if (filters.statutLivraison === 'livrees') {
        filtered = filtered.filter(a => a.dateLivraison !== undefined);
      } else {
        filtered = filtered.filter(a => a.dateLivraison === undefined);
      }
    }

    // Filtre par urgence
    if (filters.urgence !== 'toutes') {
      const now = new Date();
      filtered = filtered.filter(a => {
        if (a.dateLivraison) return false; // Exclure les livrées
        
        const joursRestants = Math.floor(
          (a.dateClient.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
        );

        if (filters.urgence === 'urgente') return joursRestants <= 3;
        if (filters.urgence === 'a_risque') return joursRestants > 3 && joursRestants <= 7;
        if (filters.urgence === 'normale') return joursRestants > 7;
        
        return true;
      });
    }

    return filtered;
  }

  // ============================================
  // CONSTRUCTION DES OPTIONS DE FILTRES
  // ============================================

  private buildProjetOptions(affaires: AffaireClient[]): FilterOption[] {
    const projets = this.groupingService.getUniqueProjets(affaires);
    
    return projets.map(projet => {
      const count = affaires.filter(a => a.projet.nomProjet === projet).length;
      return { value: projet, label: projet, count };
    });
  }

  private buildClientOptions(affaires: AffaireClient[]): FilterOption[] {
    const clients = this.groupingService.getUniqueClients(affaires);
    
    return clients.map(client => {
      const count = affaires.filter(a => a.projet.client === client).length;
      return { value: client, label: client, count };
    });
  }

  private buildChargeAffaireOptions(affaires: AffaireClient[]): FilterOption[] {
    const charges = this.groupingService.getUniqueChargesAffaire(affaires);
    
    return charges.map(ca => {
      const count = affaires.filter(a => a.projet.chargeAffaire === ca).length;
      return { value: ca, label: ca, count };
    });
  }

  private buildPreparateurOptions(affaires: AffaireClient[]): FilterOption[] {
    const preparateurs = this.groupingService.getUniquePreparateurs(affaires);
    
    return preparateurs.map(prep => {
      const count = affaires.filter(a => a.projet.preparateur === prep).length;
      return { value: prep, label: prep, count };
    });
  }
}

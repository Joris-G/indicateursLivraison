import { computed, Injectable, signal } from '@angular/core';
import { AffaireClient } from '../_models/affaireClient.model';
import * as Papa from 'papaparse';
import { BehaviorSubject, map, Observable } from 'rxjs';
import { Projet } from '../_models/projet.model';
import { FilterOption } from '../_components/fltre-projet/filtre-projet';
import { AnalyticsData, ChiffreAffaireMetrics, OTDMetrics, PerformanceMetrics, RisqueMetrics, TendanceMetrics, VolumetrieMetrics } from '../_models/analytics.model';

@Injectable({ providedIn: 'root' })
export class AffaireService {
  private affairesCache: AffaireClient[] = [];
  private affairesSignal = signal<AffaireClient[]>([]);
  public affaires = this.affairesSignal.asReadonly();

  private listeProjetsSubject = new BehaviorSubject<FilterOption[]>([])
  public listeProjets$: Observable<FilterOption[]>=this.listeProjetsSubject.asObservable();
  
  public analytics= computed(() => 
    this.calculateAnalytics(this.affaires())
  );
  /**
   * Charge un fichier CSV depuis un File object
   */
  async loadCsvFile(file: File): Promise<void> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      
      reader.onload = (e) => {
        const csvText = e.target?.result as string;
        this.parseCsvText(csvText)
          .then(() => resolve())
          .catch(reject);
      };
      
      reader.onerror = () => {
        reject(new Error('Erreur lors de la lecture du fichier'));
      };
      
      reader.readAsText(file, 'UTF-8');
    });
  }

  /**
   * Parse le contenu CSV
   */
private async parseCsvText(csvText: string): Promise<void> {
  return new Promise((resolve, reject) => {
    Papa.parse(csvText, {
      header: true,
      skipEmptyLines: true,
      dynamicTyping: false,
      transformHeader: (header: string) => header.trim(),
      delimiter: ';',
      encoding: 'Windows-1250',
      step: (row, parser) => {
        try {
          const data = row.data as any;
          if (Object.keys(data).length <= 1) return;
          const affaire = this.mapRowToAffaire(data);
          this.affairesCache.push(affaire);
        } catch (err) {
          console.warn('Erreur sur une ligne CSV', err);
        }
      },
      complete: () => {
        this.affairesSignal.set(this.affairesCache);
        this.updateProjetFilter();
        resolve();
      },
      error: (error:any) => reject(error),
    });
  });
}
  mapRowToAffaire(row: any) {
    const numeroAffaire = parseFloat(row['AFFAIRE']?.replace(/\s/g, '').replace(',', '.') || 0);
  const chiffreAffaire = parseFloat(row['MONTANT']?.replace(/\s/g, '').replace(',', '.') || 0);
  
  const parseDate = (val: string): Date => {
    if (!val) return new Date();
    const [d, m, y] = val.split(/[/-]/);
    return new Date(+y, +m - 1, +d);
  };

  return {
    id: row['id'] || row['ID'] || crypto.randomUUID(),
    numeroAffaire,
    dateCommande: row['DATE_COMMANDE'] || '',
    dateClient: parseDate(row['DELAI_CLIENT']),
    chiffreAffaire,
    dateLivraison: row['DATE_LIVRAISON'] ? parseDate(row['DATE_LIVRAISON']) : undefined,
    projet: {
      id: 0,
      client: row['NOM_CLIENT'] || '',
      nomProjet: row['PROJET'] || '',
      chargeAffaire: row['C.A.F'] || '',
      preparateur: row['PREPARATEUR'] || '',
    },
    meta: row
  };
  }

  /**
   * Récupère une valeur en testant plusieurs noms de colonnes possibles
   */
  private getValue(row: any, possibleKeys: string[]): string {
    for (const key of possibleKeys) {
      if (row[key] !== undefined && row[key] !== null && row[key] !== '') {
        let value = String(row[key]).trim();
        if (value.startsWith("'")) {
        value = value.substring(1);
      }
      return value;
      }
    }
    return '';
  }

  /**
   * Parse un nombre en gérant différents formats
   */
  private parseNumber(value: string): number {
    if (!value) return 0;
    // Gère les formats français (espace comme séparateur de milliers, virgule pour décimales)
    const cleaned = value.replace(/\s/g, '').replace(/,/g, '.');
    const parsed = parseFloat(cleaned);
    return isNaN(parsed) ? 0 : parsed;
  }

  /**
   * Formate une date au format ISO (YYYY-MM-DD)
   */
  private formatDate(dateStr: string): string {
    if (!dateStr) return new Date().toISOString().slice(0, 10);
    // if (!dateStr) return new Date().toISOString().slice(0, 10);
    
    const date = this.parseDate(dateStr);
    // console.log(date);
    if (isNaN(date.getTime())) {
      return new Date().toISOString().slice(0, 10);
    }
    // console.log(date.toISOString().slice(0, 10))
    return date.toISOString().slice(0, 10);
  }

  /**
   * Formate une date/heure au format ISO complet
   */
  private formatDateTime(dateStr: string): string {
    if (!dateStr) return new Date().toISOString();
    
    const date = this.parseDate(dateStr);
    if (isNaN(date.getTime())) {
      return new Date().toISOString();
    }
    return date.toISOString();
  }

  /**
   * Parse une date en gérant plusieurs formats
   */
private parseDate(dateStr: string): Date {
  if (!dateStr) return new Date();
  dateStr = dateStr.trim();
  // Format français: DD/MM/YYYY
  const frenchPatternWithTime = /^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/;
  // const frenchPatternWithTime = /^(\d{1,2})[/-](\d{1,2})[/-](\d{4})\s+\d{1,2}:\d{1,2}$/;
  const match = dateStr.match(frenchPatternWithTime);
  if (match) {
    const [, day, month, year] = match;
    // ⚠️ Créer la date à minuit en heure locale
    const date = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
    if (!isNaN(date.getTime())) return date;
  }

  // Fallback
  // console.log("fallback", dateStr)
  return new Date();
}

  /**
   * Récupère les livraisons entre deux dates
   */
  async fetchDeliveriesBetween(startIso: string, endIso: string): Promise<AffaireClient[]> {
    if (this.affairesCache.length === 0) {
      console.warn('Aucune donnée CSV chargée. Veuillez charger un fichier CSV d\'abord.');
      return [];
    }

    const start = new Date(startIso);
    const end = new Date(endIso);
console.log(start, end)
    return this.affairesCache.filter(affaire => {
      const affaireDate = new Date(affaire.dateClient);
      return affaireDate >= start && affaireDate <= end;
    });
  }

  /**
   * Vide le cache
   */
  clearCache(): void {
    this.affairesCache = [];
    this.affairesSignal.set([]);
  }

  /**
   * Récupère toutes les affaires
   */
  async getAllAffaires(): Promise<AffaireClient[]> {
    return this.affairesCache;
  }

  /**
   * Vérifie si des données sont chargées
   */
  hasData(): boolean {
    return this.affairesCache.length > 0;
  }

  getProject(row: any): Projet{
      return {
        id:0,
        client:this.getValue(row, ['NOM_CLIENT']) || "",
        nomProjet:this.getValue(row, ['PROJET']) || "",
        chargeAffaire: this.getValue(row, ['C.A.F']) || "",
        preparateur:this.getValue(row, ['PREPRATEUR']) || "",
      }
  }

  updateProjetFilter():void{
    const projects = getUniqueProjets(this.affairesSignal());
    const projectsFilters:FilterOption[] = projects.map((el) =>  ({value:el,label:el}));
    this.listeProjetsSubject.next(projectsFilters);
  }

  filterAffaire(filterValues:string[]):void{
    console.log(filterValues);
    if(filterValues.length === 0) {
      this.affairesSignal.set(this.affairesCache);
      return;
    }

    this.affairesSignal.set(
      this.affairesCache.filter(
        (aff,index)=> filterValues.includes(aff.projet.nomProjet)
      )
    );
  }


  private calculateAnalytics(affaires: AffaireClient[]): AnalyticsData {
    const now = new Date();
    
    return {
      otd: this.calculateOTD(affaires, now),
      chiffreAffaire: this.calculateCA(affaires),
      volumetrie: this.calculateVolume(affaires),
      tendances: this.calculateTendances(affaires),
      performance: this.calculatePerformance(affaires, now),
      risques: this.calculateRisques(affaires, now)
    };
  }

  // ============================================
  // OTD (On-Time Delivery)
  // ============================================
  
  private calculateOTD(affaires: AffaireClient[], now: Date): OTDMetrics {
    const livrees = affaires.filter(a => a.dateLivraison);
    const enCours = affaires.filter(a => !a.dateLivraison);
    
    const livreesATemps = livrees.filter(a => {
      // const livraison = new Date(!);
      if(!a.dateLivraison) return false;
      return a.dateLivraison <= a.dateClient;
    }).length;
    
    const livreesEnRetard = livrees.length - livreesATemps;
    
    const enCoursATemps = enCours.filter(a => a.dateClient >= now).length;
    const enCoursEnRetard = enCours.length - enCoursATemps;
    
    // Calcul du retard moyen
    const retards = livrees
      .filter(a => new Date(a.dateLivraison!) > a.dateClient)
      .map(a => {
        const jours = Math.floor(
          (new Date(a.dateLivraison!).getTime() - a.dateClient.getTime()) / (1000 * 60 * 60 * 24)
        );
        return jours;
      });
    
    const retardMoyen = retards.length > 0 
      ? retards.reduce((a, b) => a + b, 0) / retards.length 
      : 0;
    
    // Taux OTD par mois
    const tauxParMois = this.calculateOTDByMonth(livrees);
    
    return {
      tauxGlobal: livrees.length > 0 ? Math.round((livreesATemps / livrees.length) * 100) : 0,
      livreesATemps,
      livreesEnRetard,
      enCoursATemps,
      enCoursEnRetard,
      retardMoyen: Math.round(retardMoyen * 10) / 10,
      tauxParMois
    };
  }

  private calculateOTDByMonth(livrees: AffaireClient[]): { mois: string; taux: number }[] {
    const byMonth = new Map<string, { total: number; aTemps: number }>();
    
    livrees.forEach(a => {
      const mois = new Date(a.dateLivraison!).toLocaleDateString('fr-FR', { 
        month: 'short', 
        year: 'numeric' 
      });
      
      if (!byMonth.has(mois)) {
        byMonth.set(mois, { total: 0, aTemps: 0 });
      }
      
      const stats = byMonth.get(mois)!;
      stats.total++;
      
      if (new Date(a.dateLivraison!) <= a.dateClient) {
        stats.aTemps++;
      }
    });
    
    return Array.from(byMonth.entries())
      .map(([mois, stats]) => ({
        mois,
        taux: (stats.aTemps / stats.total) * 100
      }))
      .sort((a, b) => a.mois.localeCompare(b.mois));
  }
  // ============================================
  // CHIFFRE D'AFFAIRES
  // ============================================
  
  private calculateCA(affaires: AffaireClient[]): ChiffreAffaireMetrics {
    const total = affaires.reduce((sum, a) => sum + a.chiffreAffaire, 0);
    
    const livre = affaires
      .filter(a => a.dateLivraison)
      .reduce((sum, a) => sum + a.chiffreAffaire, 0);
    
    const enCours = total - livre;
    
    // Répartition par mois
    const byMonth = new Map<string, number>();
    affaires.forEach(a => {
      const mois = a.dateClient.toLocaleDateString('fr-FR', { 
        month: 'short', 
        year: 'numeric' 
      });
      byMonth.set(mois, (byMonth.get(mois) || 0) + a.chiffreAffaire);
    });
    
    const repartitionParMois = Array.from(byMonth.entries())
      .map(([mois, montant]) => ({ mois, montant }))
      .sort((a, b) => a.mois.localeCompare(b.mois));
    
    // Top 10 affaires
    const top10Affaires = [...affaires]
      .sort((a, b) => b.chiffreAffaire - a.chiffreAffaire)
      .slice(0, 10)
      .map(a => ({ numero: a.numeroAffaire, montant: a.chiffreAffaire, date: a.dateClient }));
    
    return {
      total: Math.round(total * 100) / 100,
      livre: Math.round(livre * 100) / 100,
      enCours: Math.round(enCours * 100) / 100,
      moyenneParAffaire: affaires.length > 0 ? Math.round((total / affaires.length) * 100) / 100 : 0,
      repartitionParMois,
      top10Affaires
    };
  }

  // ============================================
  // VOLUMÉTRIE
  // ============================================
  
  private calculateVolume(affaires: AffaireClient[]): VolumetrieMetrics {
    const totalAffaires = affaires.length;
    const affairesLivrees = affaires.filter(a => a.dateLivraison).length;
    const affairesEnCours = totalAffaires - affairesLivrees;
    
    // Par jour
    const byDay = new Map<string, number>();
    affaires.forEach(a => {
      const dateKey = a.dateClient.toISOString().slice(0, 10);
      byDay.set(dateKey, (byDay.get(dateKey) || 0) + 1);
    });
    
    const affairesParJour = Array.from(byDay.entries())
      .map(([date, count]) => ({ date: new Date(date), count }))
      .sort((a, b) => a.date.getTime() - b.date.getTime());
    
    // Par mois
    const byMonth = new Map<string, number>();
    affaires.forEach(a => {
      const mois = a.dateClient.toLocaleDateString('fr-FR', { 
        month: 'short', 
        year: 'numeric' 
      });
      byMonth.set(mois, (byMonth.get(mois) || 0) + 1);
    });
    
    const affairesParMois = Array.from(byMonth.entries())
      .map(([mois, count]) => ({ mois, count }))
      .sort((a, b) => a.mois.localeCompare(b.mois));
    
    // Charge par semaine (somme des CA)
    const bySemaine = new Map<string, number>();
    affaires.forEach(a => {
      const semaine = this.getWeekNumber(a.dateClient);
      bySemaine.set(semaine, (bySemaine.get(semaine) || 0) + a.chiffreAffaire);
    });
    
    const chargeParSemaine = Array.from(bySemaine.entries())
      .map(([semaine, charge]) => ({ semaine, charge }))
      .sort((a, b) => a.semaine.localeCompare(b.semaine));
    
    return {
      totalAffaires,
      affairesLivrees,
      affairesEnCours,
      affairesParJour,
      affairesParMois,
      chargeParSemaine
    };
  }

  // ============================================
  // TENDANCES & PRÉVISIONS
  // ============================================
  
  private calculateTendances(affaires: AffaireClient[]): TendanceMetrics {
    // Évolution CA sur 12 derniers mois
    const evolutionCA = this.getEvolutionByMonth(affaires, 'ca');
    const evolutionVolume = this.getEvolutionByMonth(affaires, 'volume');
    
    // Saisonnalité (facteur multiplicateur par mois)
    const saisonnalite = this.calculateSaisonnalite(affaires);
    
    // Prévision simple (moyenne mobile)
    const derniersMois = evolutionCA.slice(-3).map(e => e.montant);
    const previsionCA = derniersMois.length > 0
      ? derniersMois.reduce((a, b) => a + b, 0) / derniersMois.length
      : 0;
    
    return {
      evolutionCA,
      evolutionVolume,
      saisonnalite,
      previsionCA: Math.round(previsionCA * 100) / 100
    };
  }

  private getEvolutionByMonth(affaires: AffaireClient[], type: 'ca' | 'volume'): any[] {
    const byMonth = new Map<string, number>();
    
    affaires.forEach(a => {
      const mois = a.dateClient.toLocaleDateString('fr-FR', { 
        month: 'short', 
        year: 'numeric' 
      });
      
      if (type === 'ca') {
        byMonth.set(mois, (byMonth.get(mois) || 0) + a.chiffreAffaire);
      } else {
        byMonth.set(mois, (byMonth.get(mois) || 0) + 1);
      }
    });
    
    return Array.from(byMonth.entries())
      .map(([periode, value]) => ({
        periode,
        [type === 'ca' ? 'montant' : 'count']: value
      }))
      .sort((a, b) => a.periode.localeCompare(b.periode));
  }

  private calculateSaisonnalite(affaires: AffaireClient[]): { mois: string; facteur: number }[] {
    const byMonth = new Map<string, number[]>();
    
    affaires.forEach(a => {
      const mois = a.dateClient.toLocaleDateString('fr-FR', { month: 'short' });
      if (!byMonth.has(mois)) byMonth.set(mois, []);
      byMonth.get(mois)!.push(a.chiffreAffaire);
    });
    
    const moyenneGlobale = affaires.reduce((sum, a) => sum + a.chiffreAffaire, 0) / affaires.length;
    
    return Array.from(byMonth.entries()).map(([mois, values]) => {
      const moyenne = values.reduce((a, b) => a + b, 0) / values.length;
      return { mois, facteur: Math.round((moyenne / moyenneGlobale) * 100) / 100 };
    });
  }

  // ============================================
  // PERFORMANCE
  // ============================================
  
  private calculatePerformance(affaires: AffaireClient[], now: Date): PerformanceMetrics {
    const livrees = affaires.filter(a => a.dateLivraison);
    
    // Délai moyen livraison
    const delaisLivraison = livrees.map(a => {
      const commande = new Date(a.dateCommande);
      const livraison = new Date(a.dateLivraison!);
      return Math.floor((livraison.getTime() - commande.getTime()) / (1000 * 60 * 60 * 24));
    });
    
    const delaiMoyenLivraison = delaisLivraison.length > 0
      ? delaisLivraison.reduce((a, b) => a + b, 0) / delaisLivraison.length
      : 0;
    
    // Délai moyen production (commande -> délai client)
    const delaisProduction = affaires.map(a => {
      const commande = new Date(a.dateCommande);
      return Math.floor((a.dateClient.getTime() - commande.getTime()) / (1000 * 60 * 60 * 24));
    });
    
    const delaiMoyenProduction = delaisProduction.length > 0
      ? delaisProduction.reduce((a, b) => a + b, 0) / delaisProduction.length
      : 0;
    
    // Efficacité
    const efficacite = livrees.length > 0
      ? (livrees.filter(a => new Date(a.dateLivraison!) <= a.dateClient).length / livrees.length) * 100
      : 0;
    
    return {
      delaiMoyenLivraison: Math.round(delaiMoyenLivraison * 10) / 10,
      delaiMoyenProduction: Math.round(delaiMoyenProduction * 10) / 10,
      efficacite: Math.round(efficacite * 10) / 10,
      acceleration: 0 // À calculer avec historique
    };
  }

  // ============================================
  // RISQUES & ALERTES
  // ============================================
  
  private calculateRisques(affaires: AffaireClient[], now: Date): RisqueMetrics {
    const enCours = affaires.filter(a => !a.dateLivraison);
    
    // Affaires à risque (< 7 jours)
    const affairesArisque = enCours.filter(a => {
      const joursRestants = Math.floor((a.dateClient.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
      return joursRestants > 0 && joursRestants <= 7;
    });
    
    // Affaires urgentes (< 3 jours ou en retard)
    const affairesUrgentes = enCours.filter(a => {
      const joursRestants = Math.floor((a.dateClient.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
      return joursRestants <= 3;
    });
    
    // Surcharge par semaine
    const surcharge = this.calculateSurcharge(enCours);
    
    // Alertes
    const alertes = this.generateAlertes(affairesUrgentes, affairesArisque, enCours);
    
    return {
      affairesArisque,
      affairesUrgentes,
      surcharge,
      alertes
    };
  }

  private calculateSurcharge(enCours: AffaireClient[]): any[] {
    const bySemaine = new Map<string, number>();
    
    enCours.forEach(a => {
      const semaine = this.getWeekNumber(a.dateClient);
      bySemaine.set(semaine, (bySemaine.get(semaine) || 0) + 1);
    });
    
    const moyenne = Array.from(bySemaine.values()).reduce((a, b) => a + b, 0) / bySemaine.size;
    
    return Array.from(bySemaine.entries()).map(([periode, count]) => ({
      periode,
      niveau: count < moyenne * 0.8 ? 'faible' : count > moyenne * 1.2 ? 'elevé' : 'moyen'
    }));
  }

  private generateAlertes(urgentes: AffaireClient[], aRisque: AffaireClient[], enCours: AffaireClient[]): any[] {
    const alertes: any[] = [];
    
    if (urgentes.length > 0) {
      alertes.push({
        type: 'urgent',
        message: `${urgentes.length} affaire(s) urgente(s) à traiter`,
        severite: 'danger'
      });
    }
    
    if (aRisque.length > 5) {
      alertes.push({
        type: 'risque',
        message: `${aRisque.length} affaires à risque de retard`,
        severite: 'warning'
      });
    }
    
    if (enCours.length > 50) {
      alertes.push({
        type: 'charge',
        message: `Charge élevée : ${enCours.length} affaires en cours`,
        severite: 'warning'
      });
    }
    
    return alertes;
  }

  // ============================================
  // HELPERS
  // ============================================
  
  private getWeekNumber(date: Date): string {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() + 4 - (d.getDay() || 7));
    const yearStart = new Date(d.getFullYear(), 0, 1);
    const weekNo = Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
    return `${d.getFullYear()}-S${weekNo.toString().padStart(2, '0')}`;
  }

  // ============================================
  // API PUBLIQUE POUR ANALYTICS
  // ============================================
  
  /**
   * Récupère les analytics actuelles (synchrone)
   */
  getCurrentAnalytics(): AnalyticsData {
    return this.calculateAnalytics(this.affairesCache);
  }

  /**
   * Récupère un KPI spécifique
   */
  getKPI(kpiName: keyof AnalyticsData): any {
    const analytics = this.getCurrentAnalytics();
    return analytics[kpiName];
  }
}

function getUniqueProjets(affaires:AffaireClient[]):string[]{
  const seen = new Set<string>();
  const uniques : string[]=[];
  for (const affaire of affaires){
    const projet = affaire.projet;
    if (!seen.has(projet.nomProjet)){
      seen.add(projet.nomProjet);
      uniques.push(projet.nomProjet);
    }
  }
  return uniques;
}
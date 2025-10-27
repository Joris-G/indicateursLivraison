import { AffaireClient } from "./affaireClient.model";

export interface AnalyticsData {
  // KPIs globaux
  otd: OTDMetrics;
  chiffreAffaire: ChiffreAffaireMetrics;
  volumetrie: VolumetrieMetrics;
  tendances: TendanceMetrics;
  performance: PerformanceMetrics;
  risques: RisqueMetrics;
}

export interface OTDMetrics {
  tauxGlobal: number; // % livré à temps
  livreesATemps: number;
  livreesEnRetard: number;
  enCoursATemps: number;
  enCoursEnRetard: number;
  retardMoyen: number; // en jours
  tauxParMois: { mois: string; taux: number }[];
}

export interface ChiffreAffaireMetrics {
  total: number;
  livre: number;
  enCours: number;
  moyenneParAffaire: number;
  repartitionParMois: { mois: string; montant: number }[];
  top10Affaires: { numero: number; montant: number; date: Date }[];
}

export interface VolumetrieMetrics {
  totalAffaires: number;
  affairesLivrees: number;
  affairesEnCours: number;
  affairesParJour: { date: Date; count: number }[];
  affairesParMois: { mois: string; count: number }[];
  chargeParSemaine: { semaine: string; charge: number }[];
}

export interface TendanceMetrics {
  evolutionCA: { periode: string; montant: number }[];
  evolutionVolume: { periode: string; count: number }[];
  saisonnalite: { mois: string; facteur: number }[];
  previsionCA: number; // Projection mois prochain
}

export interface PerformanceMetrics {
  delaiMoyenLivraison: number; // jours entre commande et livraison
  delaiMoyenProduction: number; // jours entre commande et délai client
  efficacite: number; // % d'affaires livrées avant la date client
  acceleration: number; // % variation vs mois précédent
}

export interface RisqueMetrics {
  affairesArisque: AffaireClient[]; // Celles qui risquent le retard (< 7j)
  affairesUrgentes: AffaireClient[]; // Délai < 3 jours
  surcharge: { periode: string; niveau: 'faible' | 'moyen' | 'elevé' }[];
  alertes: { type: string; message: string; severite: 'info' | 'warning' | 'danger' }[];
}
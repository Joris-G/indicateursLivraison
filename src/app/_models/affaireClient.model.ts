import { Projet } from "./projet.model";

export interface AffaireClient {
id: string;
numeroAffaire:number;
dateCommande: string; // ISO date: day of delivery (e.g. '2025-10-02')
dateLivraison?: Date; // ISO datetime of actual delivery
dateClient: Date; // ISO datetime planned (deadline)
chiffreAffaire: number; // chiffre d'affaires pour cette livraison
projet: Projet;
meta?: Record<string, any>;
}
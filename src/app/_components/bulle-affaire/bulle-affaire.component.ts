import { Component, computed, input, Input } from '@angular/core';
import { AffaireClient } from '../../_models/affaireClient.model';
import { PriceDiametre } from '../../_directives/price-diametre';
import { LateHighlightDirective } from '../../_directives/is-late';
import { ProjectColor } from '../../_directives/project-color';

@Component({
selector: 'app-bulle-affaire',
styleUrls: ['./bulle-affaire.component.scss'],
imports:[PriceDiametre,LateHighlightDirective, ProjectColor],
templateUrl:'./bulle-affaire.component.html'
})
export class BulleAffaireComponent {
    affaireClient = input.required<AffaireClient>();
    infoBulle  = computed(() => {
    const affaire = this.affaireClient();
    if (!affaire) {
      return '';
    }
    return `Chiffre affaire : ${affaire.chiffreAffaire}€ \r
Affaire : ${affaire.numeroAffaire} \r
Délai client : ${affaire.dateClient.toLocaleDateString('fr-FR')} \r
Projet : ${affaire.projet.nomProjet} \r
Chargé d'affaire : ${affaire.projet.chargeAffaire} \r
Client : ${affaire.projet.client}\r
Date livraison : ${affaire.dateLivraison ? affaire.dateLivraison.toLocaleDateString('fr-FR') : 'Pas livré'}`;
  });
}
import { Component, computed, input } from '@angular/core';
import { AffaireGroupee } from '../calendrier/calendrier.component';
import { PriceDiametre } from '../../_directives/price-diametre';
import { LateHighlightDirective } from '../../_directives/is-late';
import { ProjectColor } from '../../_directives/project-color';
import { DecimalPipe } from '@angular/common';

@Component({
  selector: 'app-bulle-affaires-groupees',
  imports: [PriceDiametre, LateHighlightDirective, ProjectColor, DecimalPipe],
  templateUrl: './bulle-affaires-groupees.html',
  styleUrl: './bulle-affaires-groupees.scss'
})
export class BulleAffairesGroupees {
 affaireGroupee = input.required<AffaireGroupee>();

  infoBulle = computed(() => {
    const group = this.affaireGroupee();
    if (!group) {
      return '';
    }

    const affairesDetails = group.affaires
      .map(a => `  • Affaire ${a.numeroAffaire} : ${a.chiffreAffaire}€`)
      .join('\n');

    return `Projet : ${group.projet.nomProjet}
Chiffre d'affaire total : ${group.chiffreAffaireTotal}€
Nombre d'affaires : ${group.affaires.length}
Chargé d'affaire : ${group.projet.chargeAffaire}
Client : ${group.projet.client}

Détail des affaires :
${affairesDetails}`;
  });
}

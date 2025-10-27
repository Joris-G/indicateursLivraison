import { Directive, Input, HostBinding, input } from '@angular/core';
import { AffaireClient } from '../_models/affaireClient.model';

@Directive({
  selector: '[appLateHighlight]',
  standalone:true,
})
export class LateHighlightDirective {
  @Input('appLateHighlight') datesAffaire!: {dateClient:AffaireClient['dateClient'], affaires?:AffaireClient[] };
  // affaireClient = input<AffaireClient>()
  // @HostBinding('class.late')
  // get isLate(): boolean {
  //   if (!this.datesAffaire) return false;
  //   //Si pas de délai client
  //   if (!this.datesAffaire?.dateClient) return false;

  //   //Si délai client dépassé et pas de date de livraison
  //   if (new Date(this.datesAffaire.dateClient).getTime() < new Date().getTime() && !this.datesAffaire.dateLivraison) return true;
    
  //   //Si pas livré mais encore dans les clous
  //   if (!this.datesAffaire.affaires) return false;

  //   //Si livré en retard
  //   const planned = new Date(this.datesAffaire.dateClient).getTime();
  //   const dateLivraison = this.datesAffaire.dateLivraison;
  //   const delivered = dateLivraison ? new Date(dateLivraison).getTime() : undefined;
  //   if(!delivered) return false;
  //   return delivered > planned;
  // }

  // @HostBinding('class.delivredOnTime')
  // get isDelivredOnTime(): boolean {
  //   //Si pas de délai client
  //   if (!this.datesAffaire?.dateClient) return false;

  //   //Si délai client dépassé et pas de date de livraison
  //   if (new Date(this.datesAffaire.dateClient).getTime() < new Date().getTime() && !this.datesAffaire.dateLivraison) return false;
    
  //   //Si pas livré mais encore dans les clous
  //   if (!this.datesAffaire.dateLivraison) return false;

  //   //Si livré à l'heure
  //   const planned = new Date(this.datesAffaire.dateClient).getTime();
  //   const dateLivraison = this.datesAffaire.dateLivraison;
  //   const delivered = dateLivraison ? new Date(dateLivraison).getTime() : undefined;
  //   if(!delivered) return false;
  //   const isDelivredOnTime = delivered < planned;
  //   return isDelivredOnTime;
  // }

  // @HostBinding('class.notDelivred')
  //   get isNotDelivred(): boolean {

  //   //Si délai client dépassé et pas de date de livraison
  //   if (!this.datesAffaire.dateLivraison) return true;
  //   return false;
  // }

  //   @HostBinding('class.delivered')
  // get isDelivered(): boolean {
  //   if (!this.datesAffaire.dateClient || !this.datesAffaire.dateLivraison) return false;
  //   if (this.datesAffaire.dateLivraison) return true;
  //   return false;
  // }
}
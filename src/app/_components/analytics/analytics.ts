import { Component, inject } from '@angular/core';
import { AffaireService } from '../../_services/affaires.service';
import { AsyncPipe } from '@angular/common';

@Component({
  selector: 'app-analytics',
  imports: [AsyncPipe],
  templateUrl: './analytics.html',
  styleUrl: './analytics.scss'
})
export class AnalyticsComponent {
 analytics = inject(AffaireService).analytics;
  
  // ngOnInit() {
  //   this.analytics$.subscribe(data => {
  //     console.log('OTD:', data.otd.tauxGlobal);
  //     console.log('CA total:', data.chiffreAffaire.total);
  //     console.log('Alertes:', data.risques.alertes);
  //   });
  // }
}

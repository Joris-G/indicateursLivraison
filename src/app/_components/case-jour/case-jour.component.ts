import { Component, input } from '@angular/core';
import { AffaireClient } from '../../_models/affaireClient.model';
import { DatePipe } from '@angular/common';
import { BulleAffaireComponent } from '../bulle-affaire/bulle-affaire.component';
import { IsWorkday } from '../../_directives/is-workday';



export interface CaseJour {
    date: string; // ISO date (yyyy-mm-dd)
    deliveries: AffaireClient[];
}

@Component({
    selector: 'app-case-jour',
    templateUrl: './case-jour.component.html',
    styleUrls: ['./case-jour.component.scss'],
    imports:[ DatePipe, BulleAffaireComponent,IsWorkday],
})
export class CaseJourComponent {
    day = input.required<CaseJour>();
}
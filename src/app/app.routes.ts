import { Routes } from '@angular/router';
import { ActiviteAnnee } from './_components/activite-annee/activite-annee';
import { CarnetAffaire } from './_components/carnet-affaire/carnet-affaire';

export const routes: Routes = [
    {
        path:'CarnetAffaire',
        component: CarnetAffaire
    },
    {
        path:'Annee',
        component: ActiviteAnnee
    },
    {
        path:'',
        redirectTo: 'CarnetAffaire',
        pathMatch:'full'
    },
];

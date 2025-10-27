import { Component } from '@angular/core';
import { AffaireService } from '../../../_services/affaires.service';

@Component({
  selector: 'app-csv-loader',
templateUrl:'csv-loader.html',
styleUrl:'csv-loader.scss'
})
export class CsvLoaderComponent {
  loading = false;
  error: string | null = null;
  isLoaded = false;
  // affairesCount = 0;

  constructor(private affaireService: AffaireService) {
    // Vérifier si des données sont déjà chargées
    // this.isLoaded = this.affaireService.hasData();
    // if (this.isLoaded) {
    //   this.affaireService.getAllAffaires().then(affaires => {
    //     this.affairesCount = affaires.length;
    //   });
    // }
  }

  async onFileSelected(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    if (!file) {
      return;
    }

    if (!file.name.endsWith('.csv')) {
      this.error = 'Veuillez sélectionner un fichier CSV';
      return;
    }

    this.loading = true;
    this.error = null;

    try {
      await this.affaireService.loadCsvFile(file);
      // const affaires = await this.affaireService.getAllAffaires();
      // this.affairesCount = affaires.length;
      this.isLoaded = true;
      this.loading = false;
    } catch (err) {
      this.error = err instanceof Error ? err.message : 'Erreur lors du chargement du fichier';
      this.loading = false;
      this.isLoaded = false;
    }
  }

  reset(): void {
    this.affaireService.clearCache();
    this.isLoaded = false;
    this.error = null;
    // this.affairesCount = 0;
  }
}
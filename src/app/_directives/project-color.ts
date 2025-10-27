import { Directive, ElementRef, Input, Renderer2 } from '@angular/core';
import { AffaireClient } from '../_models/affaireClient.model';

@Directive({
  selector: '[appProjectColor]'
})
export class ProjectColor {

   @Input('appProjectColor') projet!: AffaireClient['projet'];

  constructor(
    private el: ElementRef,
    private renderer: Renderer2
  ) {}

  ngOnInit() {
    const couleur = this.getCouleurFromProjet(this.projet?.nomProjet);
    this.renderer.setStyle(this.el.nativeElement, 'background-color', couleur);
  }

  private getCouleurFromProjet(projet: string): string {
    const couleurs: { [key: string]: string } = {
      'F10X-LINE-FIT': '#ff6b6b',
      'B737MAX8-GENESIS': '#4ecdc4',
      'B777 AIF-LA P': '#45b7d1',
      'A321-ETHIAD': '#ffb7d1',
      'default': '#95a5a6'
    };
    return couleurs[projet] || couleurs['default'];
  }

}

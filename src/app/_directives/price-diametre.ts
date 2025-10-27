import { Directive, HostBinding, Input } from '@angular/core';
import { AffaireClient } from '../_models/affaireClient.model';

@Directive({
  selector: '[appPriceDiametre]'
})
export class PriceDiametre {
  @Input('appPriceDiametre') chiffreAffaire!: AffaireClient['chiffreAffaire'];
  private readonly minSize = 0.6; // en rem
  private readonly maxSize = 3;   // en rem
  private readonly minValue = 2000;
  private readonly maxValue = 100000;

  /** Calcule un diamètre en fonction du chiffre d’affaire */
  @HostBinding('style.width')
  @HostBinding('style.height')
  get diameter(): string {
    if (!this.chiffreAffaire) {
      return `${this.minSize}rem`;
    }

    const value = this.chiffreAffaire;

    // En dessous du minimum
    if (value <= this.minValue) {
      return `${this.minSize}rem`;
    }

    // Au dessus du maximum
    if (value >= this.maxValue) {
      return `${this.maxSize}rem`;
    }

    // Interpolation linéaire entre min et max
    const ratio = (value - this.minValue) / (this.maxValue - this.minValue);
    const size = this.minSize + (this.maxSize - this.minSize) * ratio;
    return `${size.toFixed(2)}rem`;
  }

}

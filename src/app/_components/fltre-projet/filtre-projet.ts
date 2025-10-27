import { Component, input,  output } from '@angular/core';
import { FormsModule, } from '@angular/forms';
import { Subject } from 'rxjs';
export interface FilterOption {
  value: string;
  label: string;
  count?: number;
}

export type FilterMode = 'segment' | 'dropdown';


//Todo: Ajouter filtre sur affaire sup à xx €

@Component({
  selector: 'app-filtre-projet',
  imports: [FormsModule],
  templateUrl: './filtre-projet.html',
  styleUrl: './filtre-projet.scss'
})
export class FiltreProjetComponent {
 // Inputs
  label = input('Filtre');
  options = input<FilterOption[]>([]);
  mode = input<FilterMode>('segment');
  multiSelect = input<boolean>(false);
  placeholder = input<string>('Sélectionner...');
  initialValues = input<string[]>([]);

  // Output
  selectionChange = output<string[]>();

  // State
  selectedValues: string[] = [];
  isDropdownOpen = false;
  searchTerm = '';

  private destroy$ = new Subject<void>();

  ngOnInit(): void {
    // Initialiser avec les valeurs fournies
    if (this.initialValues().length > 0) {
      this.selectedValues = [...this.initialValues()];
    } else if (this.options().length > 0 && !this.multiSelect()) {
      // Si pas de multi-sélection, sélectionner le premier par défaut
      this.selectedValues = [this.options()[0].value];
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // ============================================
  // GETTERS
  // ============================================

  get filteredOptions(): FilterOption[] {
    if (!this.searchTerm) return this.options();
    
    return this.options().filter(opt =>
      opt.label.toLowerCase().includes(this.searchTerm.toLowerCase())
    );
  }

  get displayText(): string {
    if (this.selectedValues.length === 0) {
      return this.placeholder();
    }
    
    if (this.selectedValues.length === 1) {
      const option = this.options().find(o => o.value === this.selectedValues[0]);
      return option?.label || '';
    }
    
    return `${this.selectedValues.length} sélectionné(s)`;
  }

  get hasSelection(): boolean {
    return this.selectedValues.length > 0;
  }

  // ============================================
  // ACTIONS MODE SEGMENT
  // ============================================

  toggleSegment(value: string): void {
    if (this.multiSelect()) {
      const index = this.selectedValues.indexOf(value);
      if (index > -1) {
        this.selectedValues.splice(index, 1);
      } else {
        this.selectedValues.push(value);
      }
    } else {
      this.selectedValues = [value];
    }
    
    // Émettre immédiatement en mode segment
    this.emitChange();
  }

  // ============================================
  // ACTIONS MODE DROPDOWN
  // ============================================

  toggleDropdownOption(value: string): void {
    if (this.multiSelect()) {
      const index = this.selectedValues.indexOf(value);
      if (index >= 0) {
        this.selectedValues.splice(index, 1);
      } else {
        this.selectedValues.push(value);
      }
    } else {
      this.selectedValues = [value];
      this.isDropdownOpen = false;
      
      // Émettre immédiatement si pas de multi-sélection
      this.emitChange();
    }
  }

  toggleDropdown(): void {
    this.isDropdownOpen = !this.isDropdownOpen;
  }

  // ============================================
  // ACTIONS COMMUNES
  // ============================================

  selectAll(): void {
    this.selectedValues = this.options().map(o => o.value);
    // Ne pas émettre automatiquement, attendre la validation
  }

  clearAll(): void {
    this.selectedValues = [];
    this.emitChange();
  }

  validateFilters(): void {
    this.emitChange();
    this.isDropdownOpen = false;
  }

  clearSearch(): void {
    this.searchTerm = '';
  }

  isSelected(value: string): boolean {
    return this.selectedValues.includes(value);
  }

  // ============================================
  // MÉTHODES PRIVÉES
  // ============================================

  private emitChange(): void {
    this.selectionChange.emit([...this.selectedValues]);
  }
}
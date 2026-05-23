import { CommonModule, DecimalPipe } from '@angular/common';
import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize } from 'rxjs';
import { AuthStateService } from '../../core/auth/auth-state.service';
import { Property } from '../../core/models/property.model';
import { UserRole } from '../../core/models/user-role.model';
import { PropertiesApiService } from '../../core/services/properties-api.service';

@Component({
  selector: 'app-properties-page',
  standalone: true,
  imports: [CommonModule, DecimalPipe],
  templateUrl: './properties-page.component.html',
  styleUrl: './properties-page.component.scss'
})
export class PropertiesPageComponent {
  private readonly propertiesApi = inject(PropertiesApiService);
  private readonly authState = inject(AuthStateService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly properties = signal<Property[]>([]);
  protected readonly isLoading = signal(true);
  protected readonly errorMessage = signal('');
  protected readonly currentUser = this.authState.currentUser;
  protected readonly isOwnerView = computed(() => this.authState.role() === UserRole.Owner);

  constructor() {
    this.loadProperties();
  }

  private loadProperties(): void {
    const user = this.currentUser();
    const ownerId = this.isOwnerView() && user ? user.id : undefined;

    this.propertiesApi
      .getProperties(ownerId)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.isLoading.set(false))
      )
      .subscribe({
        next: (items) => this.properties.set(items),
        error: () => this.errorMessage.set('No fue posible cargar las propiedades.')
      });
  }
}

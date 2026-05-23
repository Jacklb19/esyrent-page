import { CommonModule } from '@angular/common';
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize, forkJoin, of, switchMap } from 'rxjs';
import { AuthStateService } from '../../core/auth/auth-state.service';
import { Contract } from '../../core/models/contract.model';
import { UserRole } from '../../core/models/user-role.model';
import { ContractsApiService } from '../../core/services/contracts-api.service';
import { PropertiesApiService } from '../../core/services/properties-api.service';

@Component({
  selector: 'app-contracts-page',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './contracts-page.component.html',
  styleUrl: './contracts-page.component.scss'
})
export class ContractsPageComponent {
  private readonly contractsApi = inject(ContractsApiService);
  private readonly propertiesApi = inject(PropertiesApiService);
  private readonly authState = inject(AuthStateService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly contracts = signal<Contract[]>([]);
  protected readonly isLoading = signal(true);
  protected readonly errorMessage = signal('');

  constructor() {
    this.loadContracts();
  }

  private loadContracts(): void {
    const user = this.authState.currentUser();
    if (!user) {
      this.isLoading.set(false);
      return;
    }

    let source$ = of([] as Contract[]);
    if (user.role === UserRole.Tenant) {
      source$ = this.contractsApi.getContractsByTenant(user.id);
    } else if (user.role === UserRole.Owner || user.role === UserRole.Admin) {
      source$ = this.propertiesApi.getProperties(user.role === UserRole.Owner ? user.id : undefined).pipe(
        switchMap((properties) =>
          properties.length
            ? forkJoin(properties.map((property) => this.contractsApi.getContractsByProperty(property.id)))
            : of([])
        ),
        switchMap((groups) => of(groups.flat()))
      );
    }

    source$
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.isLoading.set(false))
      )
      .subscribe({
        next: (items) => this.contracts.set(items),
        error: () => this.errorMessage.set('No fue posible cargar los contratos.')
      });
  }
}

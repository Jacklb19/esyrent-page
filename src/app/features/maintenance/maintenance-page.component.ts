import { CommonModule } from '@angular/common';
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Observable } from 'rxjs';
import { finalize, forkJoin, of, switchMap } from 'rxjs';
import { AuthStateService } from '../../core/auth/auth-state.service';
import { Contract } from '../../core/models/contract.model';
import { MaintenanceRequestModel } from '../../core/models/maintenance.model';
import { UserRole } from '../../core/models/user-role.model';
import { ContractsApiService } from '../../core/services/contracts-api.service';
import { MaintenanceApiService } from '../../core/services/maintenance-api.service';
import { PropertiesApiService } from '../../core/services/properties-api.service';

@Component({
  selector: 'app-maintenance-page',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './maintenance-page.component.html',
  styleUrl: './maintenance-page.component.scss'
})
export class MaintenancePageComponent {
  private readonly authState = inject(AuthStateService);
  private readonly contractsApi = inject(ContractsApiService);
  private readonly maintenanceApi = inject(MaintenanceApiService);
  private readonly propertiesApi = inject(PropertiesApiService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly requests = signal<MaintenanceRequestModel[]>([]);
  protected readonly isLoading = signal(true);
  protected readonly errorMessage = signal('');

  constructor() {
    this.loadRequests();
  }

  private loadRequests(): void {
    const user = this.authState.currentUser();
    if (!user) {
      this.isLoading.set(false);
      return;
    }

    let contracts$: Observable<Contract[]> = of([]);
    if (user.role === UserRole.Tenant) {
      contracts$ = this.contractsApi.getContractsByTenant(user.id);
    } else if (user.role === UserRole.Owner || user.role === UserRole.Admin) {
      contracts$ = this.propertiesApi.getProperties(user.role === UserRole.Owner ? user.id : undefined).pipe(
        switchMap((properties) =>
          properties.length
            ? forkJoin(properties.map((property) => this.contractsApi.getContractsByProperty(property.id)))
            : of([])
        ),
        switchMap((groups) => of(groups.flat()))
      );
    }

    contracts$
      .pipe(
        switchMap((contracts) =>
          contracts.length
            ? forkJoin(contracts.map((contract) => this.maintenanceApi.getByContract(contract.id)))
            : of([])
        ),
        switchMap((groups) => of(groups.flat())),
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.isLoading.set(false))
      )
      .subscribe({
        next: (items) => this.requests.set(items),
        error: () => this.errorMessage.set('No fue posible cargar los mantenimientos.')
      });
  }
}

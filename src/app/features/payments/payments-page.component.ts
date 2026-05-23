import { CommonModule } from '@angular/common';
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Observable } from 'rxjs';
import { finalize, forkJoin, of, switchMap } from 'rxjs';
import { AuthStateService } from '../../core/auth/auth-state.service';
import { Contract } from '../../core/models/contract.model';
import { Payment } from '../../core/models/payment.model';
import { UserRole } from '../../core/models/user-role.model';
import { ContractsApiService } from '../../core/services/contracts-api.service';
import { PaymentsApiService } from '../../core/services/payments-api.service';
import { PropertiesApiService } from '../../core/services/properties-api.service';

@Component({
  selector: 'app-payments-page',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './payments-page.component.html',
  styleUrl: './payments-page.component.scss'
})
export class PaymentsPageComponent {
  private readonly authState = inject(AuthStateService);
  private readonly contractsApi = inject(ContractsApiService);
  private readonly paymentsApi = inject(PaymentsApiService);
  private readonly propertiesApi = inject(PropertiesApiService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly payments = signal<Payment[]>([]);
  protected readonly isLoading = signal(true);
  protected readonly errorMessage = signal('');

  constructor() {
    this.loadPayments();
  }

  private loadPayments(): void {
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
            ? forkJoin(contracts.map((contract) => this.paymentsApi.getPaymentsByContract(contract.id)))
            : of([])
        ),
        switchMap((groups) => of(groups.flat())),
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.isLoading.set(false))
      )
      .subscribe({
        next: (items) => this.payments.set(items),
        error: () => this.errorMessage.set('No fue posible cargar los pagos.')
      });
  }
}

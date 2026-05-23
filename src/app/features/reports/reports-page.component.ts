import { CommonModule } from '@angular/common';
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize, forkJoin } from 'rxjs';
import { AuthStateService } from '../../core/auth/auth-state.service';
import { MonthlyIncome, PaymentReport } from '../../core/models/report.model';
import { ReportsApiService } from '../../core/services/reports-api.service';

@Component({
  selector: 'app-reports-page',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './reports-page.component.html',
  styleUrl: './reports-page.component.scss'
})
export class ReportsPageComponent {
  private readonly reportsApi = inject(ReportsApiService);
  private readonly authState = inject(AuthStateService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly paymentReport = signal<PaymentReport[]>([]);
  protected readonly monthlyIncome = signal<MonthlyIncome[]>([]);
  protected readonly isLoading = signal(true);
  protected readonly errorMessage = signal('');

  constructor() {
    this.loadReports();
  }

  private loadReports(): void {
    const user = this.authState.currentUser();
    if (!user) {
      this.isLoading.set(false);
      return;
    }

    const ownerId = user.role === 'OWNER' ? user.id : undefined;

    forkJoin({
      payments: this.reportsApi.getPaymentReport(ownerId),
      income: this.reportsApi.getMonthlyIncome(ownerId)
    })
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.isLoading.set(false))
      )
      .subscribe({
        next: ({ payments, income }) => {
          this.paymentReport.set(payments);
          this.monthlyIncome.set(income);
        },
        error: () => this.errorMessage.set('No fue posible cargar los reportes.')
      });
  }
}

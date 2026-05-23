import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { MonthlyIncome, PaymentReport } from '../models/report.model';

@Injectable({ providedIn: 'root' })
export class ReportsApiService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = environment.apiUrl;

  getPaymentReport(ownerId?: number): Observable<PaymentReport[]> {
    let params = new HttpParams();
    if (ownerId) {
      params = params.set('ownerId', ownerId);
    }
    return this.http.get<PaymentReport[]>(`${this.apiUrl}/reports/payments`, { params });
  }

  getMonthlyIncome(ownerId?: number): Observable<MonthlyIncome[]> {
    let params = new HttpParams();
    if (ownerId) {
      params = params.set('ownerId', ownerId);
    }
    return this.http.get<MonthlyIncome[]>(`${this.apiUrl}/reports/monthly-income`, { params });
  }
}

import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Payment } from '../models/payment.model';

@Injectable({ providedIn: 'root' })
export class PaymentsApiService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = environment.apiUrl;

  getPaymentsByContract(contractId: number): Observable<Payment[]> {
    return this.http.get<Payment[]>(`${this.apiUrl}/payments`, {
      params: new HttpParams().set('contractId', contractId)
    });
  }
}

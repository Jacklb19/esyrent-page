import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Contract } from '../models/contract.model';

@Injectable({ providedIn: 'root' })
export class ContractsApiService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = environment.apiUrl;

  getContractsByTenant(tenantId: number): Observable<Contract[]> {
    return this.http.get<Contract[]>(`${this.apiUrl}/contracts`, {
      params: new HttpParams().set('tenantId', tenantId)
    });
  }

  getContractsByProperty(propertyId: number): Observable<Contract[]> {
    return this.http.get<Contract[]>(`${this.apiUrl}/contracts`, {
      params: new HttpParams().set('propertyId', propertyId)
    });
  }
}

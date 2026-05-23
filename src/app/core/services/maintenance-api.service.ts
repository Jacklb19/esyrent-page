import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { MaintenanceRequestModel } from '../models/maintenance.model';

@Injectable({ providedIn: 'root' })
export class MaintenanceApiService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = environment.apiUrl;

  getByContract(contractId: number): Observable<MaintenanceRequestModel[]> {
    return this.http.get<MaintenanceRequestModel[]>(`${this.apiUrl}/maintenance`, {
      params: new HttpParams().set('contractId', contractId)
    });
  }
}

import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Property } from '../models/property.model';

@Injectable({ providedIn: 'root' })
export class PropertiesApiService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = environment.apiUrl;

  getProperties(ownerId?: number): Observable<Property[]> {
    let params = new HttpParams();
    if (ownerId) {
      params = params.set('ownerId', ownerId);
    }
    return this.http.get<Property[]>(`${this.apiUrl}/properties`, { params });
  }
}

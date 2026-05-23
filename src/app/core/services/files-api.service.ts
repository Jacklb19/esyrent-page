import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { FileItem } from '../models/file.model';

@Injectable({ providedIn: 'root' })
export class FilesApiService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = environment.apiUrl;

  getFilesForProperty(propertyId: number): Observable<FileItem[]> {
    return this.http.get<FileItem[]>(`${this.apiUrl}/files`, {
      params: new HttpParams().set('propertyId', propertyId)
    });
  }
}

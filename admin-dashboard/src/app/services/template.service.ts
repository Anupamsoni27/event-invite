import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Template, TemplateDetail } from '../models';

@Injectable({
  providedIn: 'root'
})
export class TemplateService {
  private http = inject(HttpClient);
  private baseUrl = `${environment.apiUrl}/templates`;

  list(eventType?: string, tier?: string): Observable<Template[]> {
    let params = new HttpParams();
    
    if (eventType) {
      params = params.set('event_type', eventType);
    }
    if (tier) {
      params = params.set('tier', tier);
    }
    
    return this.http.get<Template[]>(this.baseUrl, { params });
  }

  get(templateId: string): Observable<TemplateDetail> {
    return this.http.get<TemplateDetail>(`${this.baseUrl}/${templateId}`);
  }
}

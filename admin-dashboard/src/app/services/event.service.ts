import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Event, EventCreate, EventUpdate, EventConfigUpdate } from '../models';

@Injectable({
  providedIn: 'root'
})
export class EventService {
  private http = inject(HttpClient);
  private baseUrl = `${environment.apiUrl}/events`;

  list(status?: string, skip = 0, limit = 20): Observable<Event[]> {
    let params = new HttpParams()
      .set('skip', skip.toString())
      .set('limit', limit.toString());
    
    if (status) {
      params = params.set('status', status);
    }
    
    return this.http.get<Event[]>(this.baseUrl, { params });
  }

  get(eventId: string): Observable<Event> {
    return this.http.get<Event>(`${this.baseUrl}/${eventId}`);
  }

  create(event: EventCreate): Observable<Event> {
    return this.http.post<Event>(this.baseUrl, event);
  }

  update(eventId: string, event: EventUpdate): Observable<Event> {
    return this.http.patch<Event>(`${this.baseUrl}/${eventId}`, event);
  }

  updateConfig(eventId: string, config: Record<string, any>): Observable<Event> {
    return this.http.put<Event>(`${this.baseUrl}/${eventId}/config`, { config });
  }

  publish(eventId: string): Observable<{ success: boolean; message: string; subdomain_url: string }> {
    return this.http.post<{ success: boolean; message: string; subdomain_url: string }>(
      `${this.baseUrl}/${eventId}/publish`, {}
    );
  }

  delete(eventId: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.baseUrl}/${eventId}`);
  }
}

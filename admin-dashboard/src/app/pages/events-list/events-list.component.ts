import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { EventService } from '../../services';
import { Event } from '../../models';

@Component({
  selector: 'app-events-list',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="events-page">
      <header class="page-header">
        <h1>My Events</h1>
        <a routerLink="/dashboard/events/new" class="btn-primary">
          + Create Event
        </a>
      </header>
      
      <!-- Filters -->
      <div class="filters">
        <button 
          [class.active]="activeFilter === 'all'" 
          (click)="filterEvents('all')">All</button>
        <button 
          [class.active]="activeFilter === 'draft'" 
          (click)="filterEvents('draft')">Drafts</button>
        <button 
          [class.active]="activeFilter === 'published'" 
          (click)="filterEvents('published')">Published</button>
      </div>
      
      @if (loading) {
        <div class="loading">Loading events...</div>
      } @else if (filteredEvents.length === 0) {
        <div class="empty-state">
          <p>No events found.</p>
        </div>
      } @else {
        <div class="events-grid">
          @for (event of filteredEvents; track event.id) {
            <div class="event-card">
              <div class="event-header">
                <span class="event-type">{{ event.event_type | titlecase }}</span>
                <span class="event-status" [class]="event.status">{{ event.status | titlecase }}</span>
              </div>
              <h3>{{ event.title || event.slug }}</h3>
              <p class="event-date">{{ event.primary_date || 'Date not set' }}</p>
              <div class="event-stats">
                <span>👁️ {{ event.view_count }} views</span>
              </div>
              <div class="event-actions">
                <a [routerLink]="['/dashboard/events', event.id]" class="btn-edit">Edit</a>
                @if (event.status === 'published') {
                  <a [href]="'https://' + event.slug + '.eventinvite.com'" target="_blank" class="btn-view">View Live</a>
                }
              </div>
            </div>
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .events-page {
      max-width: 1200px;
    }
    
    .page-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 30px;
    }
    
    .page-header h1 {
      margin: 0;
    }
    
    .btn-primary {
      padding: 12px 24px;
      background: #d4a574;
      color: white;
      text-decoration: none;
      border-radius: 10px;
      font-weight: 600;
    }
    
    .filters {
      display: flex;
      gap: 10px;
      margin-bottom: 30px;
    }
    
    .filters button {
      padding: 10px 20px;
      border: 1px solid #ddd;
      background: white;
      border-radius: 20px;
      cursor: pointer;
      transition: all 0.3s;
    }
    
    .filters button.active {
      background: #d4a574;
      color: white;
      border-color: #d4a574;
    }
    
    .events-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
      gap: 24px;
    }
    
    .event-card {
      background: white;
      border-radius: 16px;
      padding: 24px;
      box-shadow: 0 4px 15px rgba(0,0,0,0.05);
      transition: transform 0.3s;
    }
    
    .event-card:hover {
      transform: translateY(-4px);
    }
    
    .event-header {
      display: flex;
      justify-content: space-between;
      margin-bottom: 15px;
    }
    
    .event-type {
      color: #666;
      font-size: 0.9rem;
    }
    
    .event-status {
      padding: 4px 12px;
      border-radius: 20px;
      font-size: 0.8rem;
      font-weight: 500;
    }
    
    .event-status.draft { background: #e0e0e0; color: #666; }
    .event-status.published { background: #d4edda; color: #155724; }
    .event-status.expired { background: #f8d7da; color: #721c24; }
    
    .event-card h3 {
      margin: 0 0 8px;
      font-size: 1.2rem;
    }
    
    .event-date {
      color: #666;
      margin: 0 0 15px;
    }
    
    .event-stats {
      font-size: 0.9rem;
      color: #888;
      margin-bottom: 20px;
    }
    
    .event-actions {
      display: flex;
      gap: 10px;
    }
    
    .btn-edit {
      flex: 1;
      padding: 10px;
      text-align: center;
      background: #f8f5f2;
      color: #333;
      text-decoration: none;
      border-radius: 8px;
      font-weight: 500;
      transition: background 0.3s;
    }
    
    .btn-edit:hover {
      background: #d4a574;
      color: white;
    }
    
    .btn-view {
      flex: 1;
      padding: 10px;
      text-align: center;
      border: 1px solid #d4a574;
      color: #d4a574;
      text-decoration: none;
      border-radius: 8px;
      font-weight: 500;
    }
    
    .empty-state, .loading {
      text-align: center;
      padding: 60px;
      background: white;
      border-radius: 16px;
    }
  `]
})
export class EventsListComponent implements OnInit {
  private eventService = inject(EventService);
  
  events: Event[] = [];
  filteredEvents: Event[] = [];
  loading = true;
  activeFilter = 'all';

  ngOnInit(): void {
    this.loadEvents();
  }

  loadEvents(): void {
    this.eventService.list().subscribe({
      next: events => {
        this.events = events;
        this.filterEvents(this.activeFilter);
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  filterEvents(status: string): void {
    this.activeFilter = status;
    if (status === 'all') {
      this.filteredEvents = this.events;
    } else {
      this.filteredEvents = this.events.filter(e => e.status === status);
    }
  }
}

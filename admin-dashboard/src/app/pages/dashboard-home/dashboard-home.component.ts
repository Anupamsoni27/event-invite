import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService, EventService } from '../../services';
import { Event, UserProfile } from '../../models';

@Component({
  selector: 'app-dashboard-home',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="dashboard-home">
      <!-- Header -->
      <header class="page-header">
        <div>
          <h1>Welcome back, {{ (authService.currentUser$ | async)?.full_name || 'User' }}!</h1>
          <p>Manage your event invitations</p>
        </div>
        <a routerLink="/dashboard/events/new" class="btn-primary">
          + Create New Event
        </a>
      </header>
      
      <!-- Stats -->
      <section class="stats-grid">
        <div class="stat-card">
          <span class="stat-icon">📊</span>
          <div class="stat-content">
            <span class="stat-value">{{ totalEvents }}</span>
            <span class="stat-label">Total Events</span>
          </div>
        </div>
        <div class="stat-card">
          <span class="stat-icon">🚀</span>
          <div class="stat-content">
            <span class="stat-value">{{ publishedEvents }}</span>
            <span class="stat-label">Published</span>
          </div>
        </div>
        <div class="stat-card">
          <span class="stat-icon">📝</span>
          <div class="stat-content">
            <span class="stat-value">{{ draftEvents }}</span>
            <span class="stat-label">Drafts</span>
          </div>
        </div>
        <div class="stat-card">
          <span class="stat-icon">👁️</span>
          <div class="stat-content">
            <span class="stat-value">{{ totalViews }}</span>
            <span class="stat-label">Total Views</span>
          </div>
        </div>
      </section>
      
      <!-- Recent Events -->
      <section class="recent-events">
        <h2>Recent Events</h2>
        
        @if (loading) {
          <div class="loading">Loading...</div>
        } @else if (events.length === 0) {
          <div class="empty-state">
            <p>You haven't created any events yet.</p>
            <a routerLink="/dashboard/events/new" class="btn-secondary">Create Your First Event</a>
          </div>
        } @else {
          <div class="events-list">
            @for (event of events.slice(0, 5); track event.id) {
              <div class="event-card">
                <div class="event-info">
                  <h3>{{ event.title || event.slug }}</h3>
                  <p class="event-meta">
                    <span class="event-type">{{ event.event_type | titlecase }}</span>
                    •
                    <span class="event-date">{{ event.primary_date || 'No date set' }}</span>
                  </p>
                </div>
                <div class="event-status" [class]="event.status">
                  {{ event.status | titlecase }}
                </div>
                <a [routerLink]="['/dashboard/events', event.id]" class="btn-link">
                  Edit →
                </a>
              </div>
            }
          </div>
          
          @if (events.length > 5) {
            <a routerLink="/dashboard/events" class="view-all">View All Events →</a>
          }
        }
      </section>
    </div>
  `,
  styles: [`
    .dashboard-home {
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
      font-size: 1.8rem;
      color: #333;
    }
    
    .page-header p {
      color: #666;
      margin: 5px 0 0;
    }
    
    .btn-primary {
      padding: 12px 24px;
      background: #d4a574;
      color: white;
      text-decoration: none;
      border-radius: 10px;
      font-weight: 600;
      transition: background 0.3s;
    }
    
    .btn-primary:hover {
      background: #c4956a;
    }
    
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 20px;
      margin-bottom: 40px;
    }
    
    .stat-card {
      background: white;
      padding: 20px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      gap: 15px;
      box-shadow: 0 2px 10px rgba(0,0,0,0.05);
    }
    
    .stat-icon {
      font-size: 2rem;
      width: 60px;
      height: 60px;
      background: #f8f5f2;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    
    .stat-value {
      display: block;
      font-size: 1.8rem;
      font-weight: 700;
      color: #333;
    }
    
    .stat-label {
      color: #666;
      font-size: 0.9rem;
    }
    
    .recent-events h2 {
      margin-bottom: 20px;
      color: #333;
    }
    
    .events-list {
      background: white;
      border-radius: 12px;
      overflow: hidden;
      box-shadow: 0 2px 10px rgba(0,0,0,0.05);
    }
    
    .event-card {
      display: flex;
      align-items: center;
      padding: 20px;
      border-bottom: 1px solid #eee;
      gap: 20px;
    }
    
    .event-card:last-child {
      border-bottom: none;
    }
    
    .event-info {
      flex: 1;
    }
    
    .event-info h3 {
      margin: 0 0 5px;
      font-size: 1.1rem;
    }
    
    .event-meta {
      color: #666;
      font-size: 0.9rem;
      margin: 0;
    }
    
    .event-status {
      padding: 4px 12px;
      border-radius: 20px;
      font-size: 0.8rem;
      font-weight: 500;
    }
    
    .event-status.draft {
      background: #e0e0e0;
      color: #666;
    }
    
    .event-status.published {
      background: #d4edda;
      color: #155724;
    }
    
    .event-status.expired {
      background: #f8d7da;
      color: #721c24;
    }
    
    .btn-link {
      color: #d4a574;
      text-decoration: none;
      font-weight: 500;
    }
    
    .btn-link:hover {
      text-decoration: underline;
    }
    
    .empty-state {
      background: white;
      padding: 60px;
      text-align: center;
      border-radius: 12px;
    }
    
    .btn-secondary {
      display: inline-block;
      padding: 12px 24px;
      border: 2px solid #d4a574;
      color: #d4a574;
      text-decoration: none;
      border-radius: 10px;
      font-weight: 600;
      margin-top: 15px;
      transition: all 0.3s;
    }
    
    .btn-secondary:hover {
      background: #d4a574;
      color: white;
    }
    
    .view-all {
      display: block;
      text-align: center;
      padding: 15px;
      color: #d4a574;
      text-decoration: none;
      font-weight: 500;
      background: white;
      border-radius: 0 0 12px 12px;
    }
    
    .loading {
      text-align: center;
      padding: 40px;
      color: #666;
    }
  `]
})
export class DashboardHomeComponent implements OnInit {
  authService = inject(AuthService);
  private eventService = inject(EventService);
  
  events: Event[] = [];
  loading = true;
  
  get totalEvents(): number { return this.events.length; }
  get publishedEvents(): number { return this.events.filter(e => e.status === 'published').length; }
  get draftEvents(): number { return this.events.filter(e => e.status === 'draft').length; }
  get totalViews(): number { return this.events.reduce((sum, e) => sum + e.view_count, 0); }

  ngOnInit(): void {
    this.loadEvents();
  }

  loadEvents(): void {
    this.eventService.list().subscribe({
      next: events => {
        this.events = events;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      }
    });
  }
}

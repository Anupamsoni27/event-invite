import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { TemplateService } from '../../services';
import { Template } from '../../models';

@Component({
  selector: 'app-template-gallery',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="templates-page">
      <header class="page-header">
        <div>
          <h1>Template Gallery</h1>
          <p>Choose a beautiful design for your event</p>
        </div>
      </header>
      
      <!-- Filters -->
      <div class="filters">
        <button 
          [class.active]="activeTier === 'all'" 
          (click)="filterTemplates('all')">All Templates</button>
        <button 
          [class.active]="activeTier === 'free'" 
          (click)="filterTemplates('free')">Free</button>
        <button 
          [class.active]="activeTier === 'premium'" 
          (click)="filterTemplates('premium')">Premium ✨</button>
      </div>
      
      @if (loading) {
        <div class="loading">Loading templates...</div>
      } @else {
        <div class="templates-grid">
          @for (template of filteredTemplates; track template.id) {
            <div class="template-card">
              <div class="template-preview">
                <img [src]="template.thumbnail_url" [alt]="template.name">
                @if (template.tier === 'premium') {
                  <span class="premium-badge">Premium</span>
                }
              </div>
              <div class="template-info">
                <h3>{{ template.name }}</h3>
                <p>{{ template.description }}</p>
                <div class="template-meta">
                  <span class="template-type">{{ template.event_type | titlecase }}</span>
                </div>
                <a [routerLink]="['/dashboard/events/new']" 
                   [queryParams]="{template: template.id}" 
                   class="btn-use">
                  Use Template
                </a>
              </div>
            </div>
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .templates-page {
      max-width: 1200px;
    }
    
    .page-header {
      margin-bottom: 30px;
    }
    
    .page-header h1 {
      margin: 0;
    }
    
    .page-header p {
      color: #666;
      margin: 5px 0 0;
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
    
    .templates-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: 30px;
    }
    
    .template-card {
      background: white;
      border-radius: 16px;
      overflow: hidden;
      box-shadow: 0 4px 15px rgba(0,0,0,0.05);
      transition: transform 0.3s;
    }
    
    .template-card:hover {
      transform: translateY(-4px);
    }
    
    .template-preview {
      position: relative;
      height: 200px;
      overflow: hidden;
    }
    
    .template-preview img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    
    .premium-badge {
      position: absolute;
      top: 12px;
      right: 12px;
      padding: 4px 12px;
      background: linear-gradient(135deg, #d4a574, #e8c9a7);
      color: white;
      font-size: 0.8rem;
      font-weight: 600;
      border-radius: 20px;
    }
    
    .template-info {
      padding: 20px;
    }
    
    .template-info h3 {
      margin: 0 0 10px;
      font-size: 1.1rem;
    }
    
    .template-info p {
      color: #666;
      font-size: 0.9rem;
      margin: 0 0 15px;
      line-height: 1.5;
    }
    
    .template-meta {
      margin-bottom: 15px;
    }
    
    .template-type {
      font-size: 0.8rem;
      color: #888;
      background: #f5f5f5;
      padding: 4px 10px;
      border-radius: 15px;
    }
    
    .btn-use {
      display: block;
      padding: 12px;
      text-align: center;
      background: #d4a574;
      color: white;
      text-decoration: none;
      border-radius: 10px;
      font-weight: 600;
      transition: background 0.3s;
    }
    
    .btn-use:hover {
      background: #c4956a;
    }
    
    .loading {
      text-align: center;
      padding: 60px;
      background: white;
      border-radius: 16px;
    }
  `]
})
export class TemplateGalleryComponent implements OnInit {
  private templateService = inject(TemplateService);
  
  templates: Template[] = [];
  filteredTemplates: Template[] = [];
  loading = true;
  activeTier = 'all';

  ngOnInit(): void {
    this.loadTemplates();
  }

  loadTemplates(): void {
    this.templateService.list().subscribe({
      next: templates => {
        this.templates = templates;
        this.filterTemplates(this.activeTier);
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  filterTemplates(tier: string): void {
    this.activeTier = tier;
    if (tier === 'all') {
      this.filteredTemplates = this.templates;
    } else {
      this.filteredTemplates = this.templates.filter(t => t.tier === tier);
    }
  }
}

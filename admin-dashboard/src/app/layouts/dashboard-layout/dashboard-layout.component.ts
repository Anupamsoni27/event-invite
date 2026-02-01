import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-dashboard-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="dashboard-layout">
      <!-- Sidebar -->
      <aside class="sidebar">
        <div class="sidebar-header">
          <h1 class="logo">Event Invite</h1>
        </div>
        
        <nav class="sidebar-nav">
          <a routerLink="/dashboard" routerLinkActive="active" [routerLinkActiveOptions]="{exact: true}">
            <span class="icon">📊</span>
            Dashboard
          </a>
          <a routerLink="/dashboard/events" routerLinkActive="active">
            <span class="icon">📅</span>
            My Events
          </a>
          <a routerLink="/dashboard/templates" routerLinkActive="active">
            <span class="icon">🎨</span>
            Templates
          </a>
          <a routerLink="/dashboard/settings" routerLinkActive="active">
            <span class="icon">⚙️</span>
            Settings
          </a>
        </nav>
        
        <div class="sidebar-footer">
          @if (authService.currentUser$ | async; as user) {
            <div class="user-info">
              <span class="user-name">{{ user.full_name || user.email }}</span>
              <div class="user-badges">
                <span class="user-role" [class.admin]="user.role === 'admin'" [class.creator]="user.role === 'user'">
                  {{ user.role === 'admin' ? '🛡️ Admin' : '✏️ Creator' }}
                </span>
                <span class="user-tier" [class.premium]="user.tier === 'premium'">
                  {{ user.tier | titlecase }}
                </span>
              </div>
            </div>
          } @else {
            <div class="user-info">
              <span class="user-name">Guest</span>
              <span class="user-role guest">👤 Guest</span>
            </div>
          }
          <button class="logout-btn" (click)="authService.logout()">
            Logout
          </button>
        </div>
      </aside>
      
      <!-- Main Content -->
      <main class="main-content">
        <router-outlet />
      </main>
    </div>
  `,
  styles: [`
    .dashboard-layout {
      display: flex;
      min-height: 100vh;
    }
    
    .sidebar {
      width: 260px;
      background: #1a1a2e;
      color: white;
      display: flex;
      flex-direction: column;
      position: fixed;
      height: 100vh;
    }
    
    .sidebar-header {
      padding: 24px;
      border-bottom: 1px solid rgba(255,255,255,0.1);
    }
    
    .logo {
      font-family: 'Playfair Display', serif;
      font-size: 1.5rem;
      color: #d4a574;
      margin: 0;
    }
    
    .sidebar-nav {
      flex: 1;
      padding: 20px 0;
    }
    
    .sidebar-nav a {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 14px 24px;
      color: rgba(255,255,255,0.7);
      text-decoration: none;
      transition: all 0.3s;
    }
    
    .sidebar-nav a:hover {
      background: rgba(255,255,255,0.05);
      color: white;
    }
    
    .sidebar-nav a.active {
      background: rgba(212, 165, 116, 0.2);
      color: #d4a574;
      border-left: 3px solid #d4a574;
    }
    
    .icon {
      font-size: 1.2rem;
      width: 24px;
      text-align: center;
    }
    
    .sidebar-footer {
      padding: 20px 24px;
      border-top: 1px solid rgba(255,255,255,0.1);
    }
    
    .user-info {
      margin-bottom: 15px;
    }
    
    .user-name {
      display: block;
      font-weight: 500;
      margin-bottom: 8px;
    }
    
    .user-badges {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
    }
    
    .user-role {
      font-size: 0.75rem;
      padding: 3px 10px;
      border-radius: 12px;
      font-weight: 500;
    }
    
    .user-role.admin {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
    }
    
    .user-role.creator {
      background: rgba(212, 165, 116, 0.3);
      color: #d4a574;
    }
    
    .user-role.guest {
      background: rgba(255,255,255,0.1);
      color: rgba(255,255,255,0.6);
    }
    
    .user-tier {
      font-size: 0.75rem;
      color: rgba(255,255,255,0.6);
      padding: 3px 10px;
      background: rgba(255,255,255,0.1);
      border-radius: 12px;
    }
    
    .user-tier.premium {
      background: linear-gradient(135deg, #f5af19 0%, #f12711 100%);
      color: white;
    }
    
    .logout-btn {
      width: 100%;
      padding: 10px;
      background: transparent;
      border: 1px solid rgba(255,255,255,0.2);
      color: rgba(255,255,255,0.7);
      border-radius: 8px;
      cursor: pointer;
      transition: all 0.3s;
    }
    
    .logout-btn:hover {
      background: rgba(255,255,255,0.1);
      color: white;
    }
    
    .main-content {
      flex: 1;
      margin-left: 260px;
      padding: 30px;
      background: #f8f9fa;
      min-height: 100vh;
    }
  `]
})
export class DashboardLayoutComponent {
  authService = inject(AuthService);
}

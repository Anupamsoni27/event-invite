import { Component, inject, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators, FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  template: `
    <div class="settings-page">
      <header class="page-header">
        <h1>Settings</h1>
        <p>Manage your account and preferences</p>
      </header>

      <!-- Tab Navigation -->
      <div class="tabs">
        <button 
          class="tab" 
          [class.active]="activeTab === 'profile'"
          (click)="activeTab = 'profile'">
          👤 Profile
        </button>
        <button 
          class="tab" 
          [class.active]="activeTab === 'account'"
          (click)="activeTab = 'account'">
          🔐 Account
        </button>
        <button 
          class="tab" 
          [class.active]="activeTab === 'preferences'"
          (click)="activeTab = 'preferences'">
          ⚙️ Preferences
        </button>
      </div>

      <!-- Tab Content -->
      <div class="tab-content">
        
        <!-- Profile Tab -->
        <div class="content-card" *ngIf="activeTab === 'profile'">
          <h2>Profile Information</h2>
          <form [formGroup]="profileForm" (ngSubmit)="saveProfile()">
            <div class="form-group">
              <label for="name">Display Name</label>
              <input 
                type="text" 
                id="name" 
                formControlName="name"
                placeholder="Your name">
            </div>
            
            <div class="form-group">
              <label for="email">Email Address</label>
              <input 
                type="email" 
                id="email" 
                formControlName="email"
                [attr.disabled]="true">
              <small>Email cannot be changed</small>
            </div>

            <div class="form-group">
              <label>Account Type</label>
              <div class="tier-badge" [ngClass]="currentUser?.tier || 'free'">
                {{ (currentUser?.tier || 'free') | titlecase }}
              </div>
            </div>

            <div class="form-actions">
              <button type="submit" class="btn-primary" [disabled]="!profileForm.dirty || saving">
                {{ saving ? 'Saving...' : 'Save Changes' }}
              </button>
            </div>
          </form>
        </div>

        <!-- Account Tab -->
        <div class="content-card" *ngIf="activeTab === 'account'">
          <h2>Account Security</h2>
          
          <div class="account-section">
            <h3>Change Password</h3>
            <form [formGroup]="passwordForm" (ngSubmit)="changePassword()">
              <div class="form-group">
                <label for="currentPassword">Current Password</label>
                <input type="password" id="currentPassword" formControlName="currentPassword">
              </div>
              <div class="form-group">
                <label for="newPassword">New Password</label>
                <input type="password" id="newPassword" formControlName="newPassword">
              </div>
              <div class="form-group">
                <label for="confirmPassword">Confirm New Password</label>
                <input type="password" id="confirmPassword" formControlName="confirmPassword">
              </div>
              <button type="submit" class="btn-secondary" [disabled]="!passwordForm.valid">
                Update Password
              </button>
            </form>
          </div>

          <hr>

          <div class="account-section danger-zone">
            <h3>Danger Zone</h3>
            <p>Once you delete your account, there is no going back. Please be certain.</p>
            <button class="btn-danger" (click)="confirmDeleteAccount()">
              Delete Account
            </button>
          </div>
        </div>

        <!-- Preferences Tab -->
        <div class="content-card" *ngIf="activeTab === 'preferences'">
          <h2>Preferences</h2>
          
          <div class="preference-item">
            <div class="preference-info">
              <h3>Email Notifications</h3>
              <p>Receive email updates about your events</p>
            </div>
            <label class="switch">
              <input type="checkbox" [(ngModel)]="preferences.emailNotifications" [ngModelOptions]="{standalone: true}">
              <span class="slider"></span>
            </label>
          </div>

          <div class="preference-item">
            <div class="preference-info">
              <h3>RSVP Alerts</h3>
              <p>Get notified when guests RSVP</p>
            </div>
            <label class="switch">
              <input type="checkbox" [(ngModel)]="preferences.rsvpAlerts" [ngModelOptions]="{standalone: true}">
              <span class="slider"></span>
            </label>
          </div>

          <div class="preference-item">
            <div class="preference-info">
              <h3>Marketing Emails</h3>
              <p>Tips, updates and offers from Event Invite</p>
            </div>
            <label class="switch">
              <input type="checkbox" [(ngModel)]="preferences.marketingEmails" [ngModelOptions]="{standalone: true}">
              <span class="slider"></span>
            </label>
          </div>

          <div class="form-actions">
            <button class="btn-primary" (click)="savePreferences()">
              Save Preferences
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .settings-page {
      padding: 2rem;
      max-width: 800px;
      margin: 0 auto;
    }

    .page-header {
      margin-bottom: 2rem;
    }

    .page-header h1 {
      font-size: 1.75rem;
      font-weight: 600;
      color: #1e293b;
      margin-bottom: 0.25rem;
    }

    .page-header p {
      color: #64748b;
    }

    .tabs {
      display: flex;
      gap: 0.5rem;
      border-bottom: 1px solid #e2e8f0;
      margin-bottom: 1.5rem;
    }

    .tab {
      padding: 0.75rem 1.25rem;
      border: none;
      background: none;
      cursor: pointer;
      font-size: 0.95rem;
      color: #64748b;
      border-bottom: 2px solid transparent;
      transition: all 0.2s;
    }

    .tab:hover {
      color: #1e293b;
    }

    .tab.active {
      color: #8b5a2b;
      border-bottom-color: #8b5a2b;
      font-weight: 500;
    }

    .content-card {
      background: white;
      border-radius: 12px;
      padding: 2rem;
      box-shadow: 0 1px 3px rgba(0,0,0,0.1);
    }

    .content-card h2 {
      font-size: 1.25rem;
      font-weight: 600;
      color: #1e293b;
      margin-bottom: 1.5rem;
    }

    .form-group {
      margin-bottom: 1.25rem;
    }

    .form-group label {
      display: block;
      font-weight: 500;
      color: #374151;
      margin-bottom: 0.5rem;
    }

    .form-group input {
      width: 100%;
      padding: 0.75rem;
      border: 1px solid #d1d5db;
      border-radius: 8px;
      font-size: 0.95rem;
    }

    .form-group input:disabled {
      background: #f3f4f6;
      cursor: not-allowed;
    }

    .form-group small {
      color: #6b7280;
      font-size: 0.85rem;
    }

    .tier-badge {
      display: inline-block;
      padding: 0.5rem 1rem;
      border-radius: 20px;
      font-weight: 500;
      font-size: 0.9rem;
    }

    .tier-badge.free {
      background: #e2e8f0;
      color: #475569;
    }

    .tier-badge.premium {
      background: linear-gradient(135deg, #8b5a2b, #c9956c);
      color: white;
    }

    .form-actions {
      margin-top: 1.5rem;
    }

    .btn-primary {
      background: linear-gradient(135deg, #8b5a2b, #a0522d);
      color: white;
      border: none;
      padding: 0.75rem 1.5rem;
      border-radius: 8px;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.2s;
    }

    .btn-primary:hover {
      transform: translateY(-1px);
      box-shadow: 0 4px 12px rgba(139,90,43,0.3);
    }

    .btn-primary:disabled {
      opacity: 0.6;
      cursor: not-allowed;
      transform: none;
    }

    .btn-secondary {
      background: #f1f5f9;
      color: #475569;
      border: 1px solid #e2e8f0;
      padding: 0.75rem 1.5rem;
      border-radius: 8px;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.2s;
    }

    .btn-secondary:hover {
      background: #e2e8f0;
    }

    .btn-danger {
      background: #dc2626;
      color: white;
      border: none;
      padding: 0.75rem 1.5rem;
      border-radius: 8px;
      font-weight: 500;
      cursor: pointer;
    }

    .btn-danger:hover {
      background: #b91c1c;
    }

    .account-section {
      margin-bottom: 2rem;
    }

    .account-section h3 {
      font-size: 1.1rem;
      font-weight: 600;
      margin-bottom: 1rem;
      color: #1e293b;
    }

    .danger-zone {
      background: #fef2f2;
      padding: 1.5rem;
      border-radius: 8px;
      border: 1px solid #fecaca;
    }

    .danger-zone h3 {
      color: #dc2626;
    }

    .danger-zone p {
      color: #7f1d1d;
      margin-bottom: 1rem;
    }

    hr {
      border: none;
      border-top: 1px solid #e2e8f0;
      margin: 2rem 0;
    }

    .preference-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 1rem 0;
      border-bottom: 1px solid #f1f5f9;
    }

    .preference-item:last-of-type {
      border-bottom: none;
    }

    .preference-info h3 {
      font-size: 1rem;
      font-weight: 500;
      color: #1e293b;
      margin-bottom: 0.25rem;
    }

    .preference-info p {
      color: #64748b;
      font-size: 0.9rem;
    }

    /* Toggle Switch */
    .switch {
      position: relative;
      display: inline-block;
      width: 48px;
      height: 26px;
    }

    .switch input {
      opacity: 0;
      width: 0;
      height: 0;
    }

    .slider {
      position: absolute;
      cursor: pointer;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background-color: #cbd5e1;
      transition: 0.3s;
      border-radius: 26px;
    }

    .slider:before {
      position: absolute;
      content: "";
      height: 20px;
      width: 20px;
      left: 3px;
      bottom: 3px;
      background-color: white;
      transition: 0.3s;
      border-radius: 50%;
    }

    input:checked + .slider {
      background-color: #8b5a2b;
    }

    input:checked + .slider:before {
      transform: translateX(22px);
    }
  `]
})
export class SettingsComponent implements OnInit, OnDestroy {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private subscription: Subscription | null = null;

  activeTab: 'profile' | 'account' | 'preferences' = 'profile';
  saving = false;
  currentUser: any = null;

  profileForm: FormGroup = this.fb.group({
    name: ['', Validators.required],
    email: [{ value: '', disabled: true }]
  });

  passwordForm: FormGroup = this.fb.group({
    currentPassword: ['', Validators.required],
    newPassword: ['', [Validators.required, Validators.minLength(8)]],
    confirmPassword: ['', Validators.required]
  });

  preferences = {
    emailNotifications: true,
    rsvpAlerts: true,
    marketingEmails: false
  };

  ngOnInit(): void {
    this.subscription = this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
      if (user) {
        this.profileForm.patchValue({
          name: user.full_name || '',
          email: user.email || ''
        });
      }
    });
  }

  ngOnDestroy(): void {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }

  saveProfile(): void {
    if (this.profileForm.valid) {
      this.saving = true;
      // TODO: Implement profile update API call
      setTimeout(() => {
        this.saving = false;
        this.profileForm.markAsPristine();
        alert('Profile saved successfully!');
      }, 1000);
    }
  }

  changePassword(): void {
    if (this.passwordForm.valid) {
      const { newPassword, confirmPassword } = this.passwordForm.value;
      if (newPassword !== confirmPassword) {
        alert('Passwords do not match!');
        return;
      }
      // TODO: Implement password change API call
      alert('Password change feature coming soon!');
    }
  }

  confirmDeleteAccount(): void {
    if (confirm('Are you sure you want to delete your account? This action cannot be undone.')) {
      // TODO: Implement account deletion
      alert('Account deletion feature coming soon!');
    }
  }

  savePreferences(): void {
    // TODO: Implement preferences save API call
    alert('Preferences saved!');
  }
}

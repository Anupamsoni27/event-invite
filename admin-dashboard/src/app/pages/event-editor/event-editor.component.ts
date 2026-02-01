import { Component, inject, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormArray, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { EventService, TemplateService } from '../../services';
import { Event, EventCreate, Template } from '../../models';
import { debounceTime, distinctUntilChanged, Subject, Subscription } from 'rxjs';

@Component({
  selector: 'app-event-editor',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="event-editor">
      <!-- Header -->
      <header class="editor-header">
        <div class="header-left">
          <a routerLink="/dashboard" class="back-link">← Back to Dashboard</a>
          <h1>{{ isEditMode ? 'Edit Event' : 'Create New Event' }}</h1>
        </div>
        <div class="header-actions">
          <button class="btn-secondary" (click)="saveDraft()" [disabled]="saving">
            {{ saving ? 'Saving...' : 'Save Draft' }}
          </button>
          <button class="btn-primary" (click)="publish()" [disabled]="publishing || !canPublish">
            {{ publishing ? 'Publishing...' : '🚀 Publish' }}
          </button>
        </div>
      </header>

      <!-- Success Message -->
      @if (publishSuccess) {
        <div class="success-banner">
          <div class="success-content">
            <span class="success-icon">🎉</span>
            <div>
              <strong>Event Published Successfully!</strong>
              <p>Your invitation is now live at:</p>
              <a [href]="publishedUrl" target="_blank" class="published-url">{{ publishedUrl }}</a>
            </div>
          </div>
          <button class="btn-preview" (click)="previewPublished()">View Live →</button>
        </div>
      }

      <!-- Main Content -->
      <div class="editor-layout">
        <!-- Form Panel -->
        <div class="form-panel">
          <!-- Step Indicators -->
          <div class="steps">
            <button 
              *ngFor="let step of steps; let i = index"
              [class.active]="currentStep === i"
              [class.completed]="i < currentStep"
              (click)="goToStep(i)">
              <span class="step-number">{{ i + 1 }}</span>
              {{ step }}
            </button>
          </div>

          <form [formGroup]="eventForm" class="form-content">
            <!-- Step 1: Basic Info -->
            @if (currentStep === 0) {
              <div class="form-step">
                <h2>📋 Basic Information</h2>
                
                <div class="form-group">
                  <label for="title">Event Title *</label>
                  <input 
                    id="title" 
                    type="text" 
                    formControlName="title" 
                    placeholder="e.g., Rahul & Priya's Wedding"
                    (input)="generateSlug()">
                  @if (eventForm.get('title')?.touched && eventForm.get('title')?.errors?.['required']) {
                    <span class="error">Title is required</span>
                  }
                </div>

                <div class="form-group">
                  <label for="slug">URL Slug *</label>
                  <div class="slug-input">
                    <span class="slug-prefix">eventinvite.com/</span>
                    <input 
                      id="slug" 
                      type="text" 
                      formControlName="slug" 
                      placeholder="rahul-priya">
                  </div>
                  @if (eventForm.get('slug')?.touched && eventForm.get('slug')?.errors?.['required']) {
                    <span class="error">Slug is required</span>
                  }
                </div>

                <div class="form-row">
                  <div class="form-group">
                    <label for="event_type">Event Type *</label>
                    <select id="event_type" formControlName="event_type">
                      <option value="wedding">💒 Wedding</option>
                      <option value="engagement">💍 Engagement</option>
                      <option value="birthday">🎂 Birthday</option>
                      <option value="anniversary">🥂 Anniversary</option>
                      <option value="corporate">🏢 Corporate</option>
                    </select>
                  </div>

                  <div class="form-group">
                    <label for="primary_date">Event Date *</label>
                    <input 
                      id="primary_date" 
                      type="date" 
                      formControlName="primary_date">
                  </div>
                </div>
              </div>
            }

            <!-- Step 2: Template Selection -->
            @if (currentStep === 1) {
              <div class="form-step">
                <h2>🎨 Choose Template</h2>
                
                @if (selectedTemplate) {
                  <div class="selected-template">
                    <img [src]="selectedTemplate.thumbnail_url" [alt]="selectedTemplate.name">
                    <div class="template-details">
                      <h3>{{ selectedTemplate.name }}</h3>
                      <p>{{ selectedTemplate.description }}</p>
                      <button class="btn-change" (click)="clearTemplate()">Change Template</button>
                    </div>
                  </div>
                } @else {
                  <div class="template-picker">
                    @for (template of templates; track template.id) {
                      <div 
                        class="template-option" 
                        [class.selected]="eventForm.get('template_id')?.value === template.id"
                        (click)="selectTemplate(template)">
                        <img [src]="template.thumbnail_url" [alt]="template.name">
                        <div class="template-name">{{ template.name }}</div>
                        @if (template.tier === 'premium') {
                          <span class="premium-badge">Premium</span>
                        }
                      </div>
                    }
                  </div>
                }
              </div>
            }

            <!-- Step 3: Content Configuration -->
            @if (currentStep === 2) {
              <div class="form-step" formGroupName="config">
                <h2>✏️ Customize Content</h2>

                <div class="form-group">
                  <label>Couple/Host Names</label>
                  <input type="text" formControlName="couple_name" placeholder="e.g., Rahul & Priya">
                </div>

                <div class="form-group">
                  <label>Venue Name</label>
                  <input type="text" formControlName="venue_name" placeholder="e.g., The Grand Palace">
                </div>

                <div class="form-group">
                  <label>Venue Address</label>
                  <input type="text" formControlName="venue_address" placeholder="e.g., 123 Royal Avenue, Mumbai">
                </div>

                <div class="form-group">
                  <label>Story/Message (Optional)</label>
                  <textarea formControlName="story_text" rows="3" 
                    placeholder="Share your story or a welcome message..."></textarea>
                </div>

                <!-- Sub-Events -->
                <div class="sub-events-section">
                  <div class="section-header">
                    <h3>📅 Sub-Events</h3>
                    <button type="button" class="btn-add" (click)="addSubEvent()">+ Add Event</button>
                  </div>
                  
                  <div formArrayName="sub_events" class="sub-events-list">
                    <div *ngFor="let subEvent of subEventsArray.controls; let i = index" 
                         class="sub-event-card" [formGroupName]="i">
                      <div class="sub-event-fields">
                        <input type="text" formControlName="name" placeholder="Event name (e.g., Mehndi)">
                        <input type="text" formControlName="date" placeholder="Date (e.g., March 13)">
                        <input type="text" formControlName="time" placeholder="Time (e.g., 6 PM)">
                        <input type="text" formControlName="venue" placeholder="Venue">
                      </div>
                      <button type="button" class="btn-remove" (click)="removeSubEvent(i)">✕</button>
                    </div>
                  </div>
                </div>
              </div>
            }

            <!-- Step 4: Preview & Publish -->
            @if (currentStep === 3) {
              <div class="form-step">
                <h2>👁️ Preview & Publish</h2>
                
                <div class="preview-summary">
                  <div class="summary-item">
                    <span class="label">Title:</span>
                    <span class="value">{{ eventForm.get('title')?.value || 'Not set' }}</span>
                  </div>
                  <div class="summary-item">
                    <span class="label">URL:</span>
                    <span class="value">eventinvite.com/{{ eventForm.get('slug')?.value || '...' }}</span>
                  </div>
                  <div class="summary-item">
                    <span class="label">Date:</span>
                    <span class="value">{{ eventForm.get('primary_date')?.value || 'Not set' }}</span>
                  </div>
                  <div class="summary-item">
                    <span class="label">Template:</span>
                    <span class="value">{{ selectedTemplate?.name || 'Not selected' }}</span>
                  </div>
                </div>

                <div class="publish-info">
                  <h3>Ready to publish?</h3>
                  <p>Once published, your invitation will be live and accessible to anyone with the link.</p>
                  
                  @if (!canPublish) {
                    <div class="validation-errors">
                      <p>⚠️ Please complete the following before publishing:</p>
                      <ul>
                        @if (!eventForm.get('title')?.value) {
                          <li>Add event title</li>
                        }
                        @if (!eventForm.get('slug')?.value) {
                          <li>Add URL slug</li>
                        }
                        @if (!eventForm.get('primary_date')?.value) {
                          <li>Set event date</li>
                        }
                        @if (!eventForm.get('template_id')?.value) {
                          <li>Select a template</li>
                        }
                      </ul>
                    </div>
                  }
                </div>
              </div>
            }

            <!-- Navigation -->
            <div class="form-navigation">
              @if (currentStep > 0) {
                <button type="button" class="btn-secondary" (click)="previousStep()">← Previous</button>
              }
              @if (currentStep < steps.length - 1) {
                <button type="button" class="btn-primary" (click)="nextStep()">Next →</button>
              }
            </div>
          </form>
        </div>

        <!-- Preview Panel -->
        <div class="preview-panel">
          <div class="preview-header">
            <h3>Live Preview</h3>
            <button class="btn-refresh" (click)="refreshPreview()">🔄 Refresh</button>
          </div>
          <div class="preview-frame">
            @if (eventId && previewUrl) {
              <iframe [src]="previewUrl" title="Event Preview"></iframe>
            } @else {
              <div class="preview-placeholder">
                <div class="placeholder-icon">👁️</div>
                <p>Preview will appear after saving</p>
              </div>
            }
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .event-editor {
      min-height: 100vh;
      background: #f5f7fa;
    }

    .editor-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 20px 30px;
      background: white;
      border-bottom: 1px solid #eee;
      position: sticky;
      top: 0;
      z-index: 100;
    }

    .back-link {
      color: #666;
      text-decoration: none;
      font-size: 0.9rem;
      margin-bottom: 5px;
      display: block;
    }

    .back-link:hover {
      color: #d4a574;
    }

    .header-left h1 {
      margin: 0;
      font-size: 1.5rem;
    }

    .header-actions {
      display: flex;
      gap: 12px;
    }

    .btn-primary, .btn-secondary {
      padding: 12px 24px;
      border-radius: 10px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s;
      border: none;
    }

    .btn-primary {
      background: linear-gradient(135deg, #d4a574, #c4956a);
      color: white;
    }

    .btn-primary:hover:not(:disabled) {
      transform: translateY(-2px);
      box-shadow: 0 4px 15px rgba(212, 165, 116, 0.4);
    }

    .btn-primary:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }

    .btn-secondary {
      background: white;
      border: 1px solid #ddd;
      color: #333;
    }

    .btn-secondary:hover {
      border-color: #d4a574;
      color: #d4a574;
    }

    /* Success Banner */
    .success-banner {
      display: flex;
      justify-content: space-between;
      align-items: center;
      background: linear-gradient(135deg, #4ade80, #22c55e);
      color: white;
      padding: 20px 30px;
      margin: 20px 30px 0;
      border-radius: 12px;
    }

    .success-content {
      display: flex;
      align-items: center;
      gap: 15px;
    }

    .success-icon {
      font-size: 2rem;
    }

    .success-content p {
      margin: 5px 0;
      opacity: 0.9;
    }

    .published-url {
      color: white;
      font-weight: 600;
      text-decoration: underline;
    }

    .btn-preview {
      background: rgba(255,255,255,0.2);
      border: 1px solid white;
      color: white;
      padding: 10px 20px;
      border-radius: 8px;
      cursor: pointer;
      font-weight: 600;
    }

    /* Main Layout */
    .editor-layout {
      display: grid;
      grid-template-columns: 1fr 400px;
      gap: 30px;
      padding: 30px;
      max-width: 1400px;
      margin: 0 auto;
    }

    /* Form Panel */
    .form-panel {
      background: white;
      border-radius: 16px;
      box-shadow: 0 4px 20px rgba(0,0,0,0.05);
      overflow: hidden;
    }

    .steps {
      display: flex;
      border-bottom: 1px solid #eee;
      background: #fafafa;
    }

    .steps button {
      flex: 1;
      padding: 18px;
      border: none;
      background: transparent;
      cursor: pointer;
      font-weight: 500;
      color: #999;
      transition: all 0.3s;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
    }

    .steps button.active {
      color: #d4a574;
      background: white;
      border-bottom: 3px solid #d4a574;
    }

    .steps button.completed {
      color: #22c55e;
    }

    .step-number {
      width: 24px;
      height: 24px;
      border-radius: 50%;
      background: #ddd;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 0.8rem;
    }

    .steps button.active .step-number {
      background: #d4a574;
      color: white;
    }

    .steps button.completed .step-number {
      background: #22c55e;
      color: white;
    }

    .form-content {
      padding: 30px;
    }

    .form-step h2 {
      margin: 0 0 25px;
      font-size: 1.3rem;
    }

    .form-group {
      margin-bottom: 20px;
    }

    .form-group label {
      display: block;
      margin-bottom: 8px;
      font-weight: 500;
      color: #333;
    }

    .form-group input,
    .form-group select,
    .form-group textarea {
      width: 100%;
      padding: 12px 16px;
      border: 1px solid #ddd;
      border-radius: 10px;
      font-size: 1rem;
      transition: border-color 0.3s;
    }

    .form-group input:focus,
    .form-group select:focus,
    .form-group textarea:focus {
      outline: none;
      border-color: #d4a574;
    }

    .form-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 20px;
    }

    .slug-input {
      display: flex;
      align-items: center;
      border: 1px solid #ddd;
      border-radius: 10px;
      overflow: hidden;
    }

    .slug-prefix {
      padding: 12px;
      background: #f5f5f5;
      color: #666;
      font-size: 0.9rem;
    }

    .slug-input input {
      border: none;
      border-radius: 0;
    }

    .error {
      color: #ef4444;
      font-size: 0.85rem;
      margin-top: 5px;
      display: block;
    }

    /* Template Selection */
    .selected-template {
      display: flex;
      gap: 20px;
      padding: 20px;
      background: #f9f9f9;
      border-radius: 12px;
    }

    .selected-template img {
      width: 150px;
      height: 100px;
      object-fit: cover;
      border-radius: 8px;
    }

    .template-details h3 {
      margin: 0 0 8px;
    }

    .template-details p {
      color: #666;
      margin: 0 0 15px;
    }

    .btn-change {
      padding: 8px 16px;
      background: white;
      border: 1px solid #ddd;
      border-radius: 6px;
      cursor: pointer;
    }

    .template-picker {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
      gap: 15px;
    }

    .template-option {
      position: relative;
      cursor: pointer;
      border-radius: 12px;
      overflow: hidden;
      border: 3px solid transparent;
      transition: all 0.3s;
    }

    .template-option:hover {
      transform: translateY(-4px);
    }

    .template-option.selected {
      border-color: #d4a574;
    }

    .template-option img {
      width: 100%;
      height: 100px;
      object-fit: cover;
    }

    .template-name {
      padding: 10px;
      text-align: center;
      font-weight: 500;
      font-size: 0.9rem;
      background: #f9f9f9;
    }

    .premium-badge {
      position: absolute;
      top: 8px;
      right: 8px;
      padding: 3px 8px;
      background: linear-gradient(135deg, #d4a574, #e8c9a7);
      color: white;
      font-size: 0.7rem;
      border-radius: 10px;
    }

    /* Sub-Events */
    .sub-events-section {
      margin-top: 30px;
      padding-top: 20px;
      border-top: 1px solid #eee;
    }

    .section-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 15px;
    }

    .section-header h3 {
      margin: 0;
    }

    .btn-add {
      padding: 8px 16px;
      background: #f0f0f0;
      border: none;
      border-radius: 8px;
      cursor: pointer;
      font-weight: 500;
    }

    .btn-add:hover {
      background: #d4a574;
      color: white;
    }

    .sub-event-card {
      display: flex;
      gap: 10px;
      padding: 15px;
      background: #f9f9f9;
      border-radius: 10px;
      margin-bottom: 10px;
    }

    .sub-event-fields {
      flex: 1;
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 10px;
    }

    .sub-event-fields input {
      padding: 10px;
      border: 1px solid #ddd;
      border-radius: 6px;
      font-size: 0.9rem;
    }

    .btn-remove {
      width: 36px;
      height: 36px;
      border: none;
      background: #fee2e2;
      color: #ef4444;
      border-radius: 8px;
      cursor: pointer;
      font-weight: bold;
    }

    .btn-remove:hover {
      background: #fecaca;
    }

    /* Preview Summary */
    .preview-summary {
      background: #f9f9f9;
      padding: 20px;
      border-radius: 12px;
      margin-bottom: 25px;
    }

    .summary-item {
      display: flex;
      padding: 10px 0;
      border-bottom: 1px solid #eee;
    }

    .summary-item:last-child {
      border-bottom: none;
    }

    .summary-item .label {
      width: 100px;
      color: #666;
    }

    .summary-item .value {
      font-weight: 500;
    }

    .publish-info {
      text-align: center;
      padding: 20px;
    }

    .publish-info h3 {
      margin: 0 0 10px;
    }

    .publish-info p {
      color: #666;
    }

    .validation-errors {
      background: #fff3cd;
      border: 1px solid #ffc107;
      padding: 15px 20px;
      border-radius: 10px;
      text-align: left;
      margin-top: 20px;
    }

    .validation-errors ul {
      margin: 10px 0 0;
      padding-left: 20px;
    }

    /* Form Navigation */
    .form-navigation {
      display: flex;
      justify-content: space-between;
      margin-top: 30px;
      padding-top: 20px;
      border-top: 1px solid #eee;
    }

    /* Preview Panel */
    .preview-panel {
      background: white;
      border-radius: 16px;
      box-shadow: 0 4px 20px rgba(0,0,0,0.05);
      overflow: hidden;
      height: fit-content;
      position: sticky;
      top: 100px;
    }

    .preview-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 15px 20px;
      background: #fafafa;
      border-bottom: 1px solid #eee;
    }

    .preview-header h3 {
      margin: 0;
      font-size: 1rem;
    }

    .btn-refresh {
      padding: 6px 12px;
      background: transparent;
      border: 1px solid #ddd;
      border-radius: 6px;
      cursor: pointer;
      font-size: 0.85rem;
    }

    .preview-frame {
      height: 500px;
      background: #f9f9f9;
    }

    .preview-frame iframe {
      width: 100%;
      height: 100%;
      border: none;
    }

    .preview-placeholder {
      height: 100%;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      color: #999;
    }

    .placeholder-icon {
      font-size: 3rem;
      margin-bottom: 15px;
      opacity: 0.5;
    }

    @media (max-width: 1024px) {
      .editor-layout {
        grid-template-columns: 1fr;
      }
      
      .preview-panel {
        display: none;
      }
      
      .sub-event-fields {
        grid-template-columns: 1fr 1fr;
      }
    }
  `]
})
export class EventEditorComponent implements OnInit, OnDestroy {
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private eventService = inject(EventService);
  private templateService = inject(TemplateService);

  steps = ['Basic Info', 'Template', 'Content', 'Preview'];
  currentStep = 0;
  
  isEditMode = false;
  eventId: string | null = null;
  templates: Template[] = [];
  selectedTemplate: Template | null = null;
  
  saving = false;
  publishing = false;
  publishSuccess = false;
  publishedUrl = '';
  previewUrl: SafeResourceUrl | null = null;
  private sanitizer = inject(DomSanitizer);
  private formChangeSubscription: Subscription | null = null;
  private autoSaveInProgress = false;

  eventForm: FormGroup = this.fb.group({
    title: ['', Validators.required],
    slug: ['', Validators.required],
    event_type: ['wedding', Validators.required],
    primary_date: ['', Validators.required],
    template_id: [''],
    config: this.fb.group({
      couple_name: [''],
      venue_name: [''],
      venue_address: [''],
      story_text: [''],
      sub_events: this.fb.array([])
    })
  });

  get subEventsArray(): FormArray {
    return this.eventForm.get('config.sub_events') as FormArray;
  }

  get canPublish(): boolean {
    return !!(
      this.eventForm.get('title')?.value &&
      this.eventForm.get('slug')?.value &&
      this.eventForm.get('primary_date')?.value &&
      this.eventForm.get('template_id')?.value
    );
  }

  ngOnInit(): void {
    this.loadTemplates();
    
    // Check for template query param
    const templateId = this.route.snapshot.queryParams['template'];
    if (templateId) {
      this.eventForm.patchValue({ template_id: templateId });
    }

    // Check for edit mode
    const eventId = this.route.snapshot.params['id'];
    if (eventId) {
      this.isEditMode = true;
      this.eventId = eventId;
      this.loadEvent(eventId);
    }

    // Auto-refresh preview on form changes (debounced)
    this.setupAutoRefresh();
  }

  ngOnDestroy(): void {
    if (this.formChangeSubscription) {
      this.formChangeSubscription.unsubscribe();
    }
  }

  private setupAutoRefresh(): void {
    // Watch all form changes and auto-save/refresh with debounce
    this.formChangeSubscription = this.eventForm.valueChanges
      .pipe(
        debounceTime(1500), // Wait 1.5 seconds after user stops typing
        distinctUntilChanged((prev, curr) => JSON.stringify(prev) === JSON.stringify(curr))
      )
      .subscribe(() => {
        this.autoSaveAndRefresh();
      });
  }

  private autoSaveAndRefresh(): void {
    // Only auto-save if we have an eventId (event already created)
    if (!this.eventId || this.autoSaveInProgress || this.saving) return;
    
    this.autoSaveInProgress = true;
    const formValue = this.eventForm.value;

    // Update the config to refresh preview
    this.eventService.updateConfig(this.eventId, formValue.config).subscribe({
      next: () => {
        this.autoSaveInProgress = false;
        // Force iframe refresh by updating the URL with a timestamp
        this.refreshPreviewWithTimestamp();
      },
      error: () => {
        this.autoSaveInProgress = false;
      }
    });
  }

  private refreshPreviewWithTimestamp(): void {
    if (this.eventId) {
      const slug = this.eventForm.get('slug')?.value;
      const timestamp = Date.now();
      const url = `http://localhost:8000/api/v1/public/events/${slug}/preview?t=${timestamp}`;
      this.previewUrl = this.sanitizer.bypassSecurityTrustResourceUrl(url);
    }
  }

  loadTemplates(): void {
    this.templateService.list().subscribe({
      next: templates => {
        this.templates = templates;
        // Set selected template if template_id is set
        const templateId = this.eventForm.get('template_id')?.value;
        if (templateId) {
          this.selectedTemplate = templates.find(t => t.id === templateId) || null;
        }
      }
    });
  }

  loadEvent(eventId: string): void {
    this.eventService.get(eventId).subscribe({
      next: event => {
        this.eventForm.patchValue({
          title: event.title,
          slug: event.slug,
          event_type: event.event_type,
          primary_date: event.primary_date,
          template_id: event.template_id
        });

        // Load config
        if (event.config) {
          const configGroup = this.eventForm.get('config') as FormGroup;
          configGroup.patchValue({
            couple_name: event.config['couple_name'] || '',
            venue_name: event.config['venue_name'] || '',
            venue_address: event.config['venue_address'] || '',
            story_text: event.config['story_text'] || ''
          });

          // Load sub-events
          if (event.config['sub_events']) {
            event.config['sub_events'].forEach((se: any) => this.addSubEvent(se));
          }
        }

        // Set selected template
        if (event.template_id && this.templates.length) {
          this.selectedTemplate = this.templates.find(t => t.id === event.template_id) || null;
        }

        this.updatePreviewUrl();
      }
    });
  }

  generateSlug(): void {
    const title = this.eventForm.get('title')?.value || '';
    const slug = title
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim();
    this.eventForm.patchValue({ slug });
  }

  selectTemplate(template: Template): void {
    this.selectedTemplate = template;
    this.eventForm.patchValue({ template_id: template.id });
    
    // Auto-create/save event when template is selected (if basic info is filled)
    this.autoCreateEventOnTemplateSelect();
  }

  private autoCreateEventOnTemplateSelect(): void {
    const formValue = this.eventForm.value;
    
    // Need at least title, slug, and template to create
    if (!formValue.title || !formValue.slug || !formValue.template_id) {
      return;
    }

    if (this.eventId) {
      // Event already exists, just update template and refresh
      this.eventService.update(this.eventId, {
        template_id: formValue.template_id
      }).subscribe({
        next: () => {
          this.refreshPreviewWithTimestamp();
        }
      });
    } else {
      // Create new event draft
      this.saving = true;
      const createData: EventCreate = {
        title: formValue.title,
        slug: formValue.slug,
        event_type: formValue.event_type,
        primary_date: formValue.primary_date,
        template_id: formValue.template_id
      };

      this.eventService.create(createData).subscribe({
        next: event => {
          this.eventId = event.id;
          this.saving = false;
          // Update URL to edit mode without full reload
          this.router.navigate(['/dashboard/events', event.id], { replaceUrl: true });
          // Initialize preview
          this.updatePreviewUrl();
        },
        error: () => {
          this.saving = false;
        }
      });
    }
  }

  clearTemplate(): void {
    this.selectedTemplate = null;
    this.eventForm.patchValue({ template_id: '' });
  }

  addSubEvent(data?: any): void {
    const subEvent = this.fb.group({
      name: [data?.name || ''],
      date: [data?.date || ''],
      time: [data?.time || ''],
      venue: [data?.venue || '']
    });
    this.subEventsArray.push(subEvent);
  }

  removeSubEvent(index: number): void {
    this.subEventsArray.removeAt(index);
  }

  goToStep(step: number): void {
    this.currentStep = step;
  }

  nextStep(): void {
    if (this.currentStep < this.steps.length - 1) {
      this.currentStep++;
    }
  }

  previousStep(): void {
    if (this.currentStep > 0) {
      this.currentStep--;
    }
  }

  saveDraft(): void {
    if (this.eventForm.invalid) return;

    this.saving = true;
    const formValue = this.eventForm.value;

    if (this.eventId) {
      // Update existing event
      this.eventService.update(this.eventId, {
        title: formValue.title,
        event_type: formValue.event_type,
        primary_date: formValue.primary_date
      }).subscribe({
        next: () => {
          // Update config
          this.eventService.updateConfig(this.eventId!, formValue.config).subscribe({
            next: () => {
              this.saving = false;
              this.updatePreviewUrl();
            },
            error: () => this.saving = false
          });
        },
        error: () => this.saving = false
      });
    } else {
      // Create new event
      const createData: EventCreate = {
        title: formValue.title,
        slug: formValue.slug,
        event_type: formValue.event_type,
        primary_date: formValue.primary_date,
        template_id: formValue.template_id
      };

      this.eventService.create(createData).subscribe({
        next: event => {
          this.eventId = event.id;
          // Update config after creation
          this.eventService.updateConfig(event.id, formValue.config).subscribe({
            next: () => {
              this.saving = false;
              this.updatePreviewUrl();
            },
            error: () => this.saving = false
          });
        },
        error: () => this.saving = false
      });
    }
  }

  publish(): void {
    if (!this.canPublish) return;

    // Save first, then publish
    this.publishing = true;

    const doPublish = () => {
      this.eventService.publish(this.eventId!).subscribe({
        next: result => {
          this.publishing = false;
          this.publishSuccess = true;
          this.publishedUrl = result.subdomain_url;
        },
        error: () => this.publishing = false
      });
    };

    if (!this.eventId) {
      // Need to create first
      const formValue = this.eventForm.value;
      const createData: EventCreate = {
        title: formValue.title,
        slug: formValue.slug,
        event_type: formValue.event_type,
        primary_date: formValue.primary_date,
        template_id: formValue.template_id
      };

      this.eventService.create(createData).subscribe({
        next: event => {
          this.eventId = event.id;
          // Update config
          this.eventService.updateConfig(event.id, formValue.config).subscribe({
            next: () => doPublish(),
            error: () => this.publishing = false
          });
        },
        error: () => this.publishing = false
      });
    } else {
      doPublish();
    }
  }

  previewPublished(): void {
    if (this.publishedUrl) {
      // For local dev, use localhost API
      const slug = this.eventForm.get('slug')?.value;
      window.open(`http://localhost:8000/api/v1/public/events/${slug}`, '_blank');
    }
  }

  updatePreviewUrl(): void {
    if (this.eventId) {
      const slug = this.eventForm.get('slug')?.value;
      const url = `http://localhost:8000/api/v1/public/events/${slug}/preview`;
      this.previewUrl = this.sanitizer.bypassSecurityTrustResourceUrl(url);
    }
  }

  refreshPreview(): void {
    this.updatePreviewUrl();
  }
}

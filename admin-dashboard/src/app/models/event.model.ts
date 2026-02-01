// Event model
export interface Event {
  id: string;
  slug: string;
  title: string | null;
  event_type: 'wedding' | 'birthday' | 'anniversary' | 'engagement' | 'corporate';
  primary_date: string | null;
  status: 'draft' | 'published' | 'expired';
  template_id: string | null;
  template_version: string | null;
  config: Record<string, any>;
  view_count: number;
  created_at: string;
  updated_at: string;
  published_at: string | null;
  expires_at: string | null;
}

export interface EventCreate {
  slug: string;
  title?: string;
  event_type?: string;
  primary_date?: string;
  template_id?: string;
}

export interface EventUpdate {
  title?: string;
  event_type?: string;
  primary_date?: string;
  template_id?: string;
}

export interface EventConfigUpdate {
  config: Record<string, any>;
}

export interface SubEvent {
  name: string;
  date: string;
  time: string;
  venue: string;
  icon?: string;
}

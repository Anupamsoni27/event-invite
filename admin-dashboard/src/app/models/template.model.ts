// Template model
export interface Template {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  event_type: string;
  tier: 'free' | 'premium';
  thumbnail_url: string | null;
  preview_urls: string[];
}

export interface TemplateDetail extends Template {
  schema: Record<string, FieldSchema>;
  defaults: Record<string, any>;
  current_version: string;
}

export interface FieldSchema {
  type: 'string' | 'textarea' | 'date' | 'boolean' | 'array' | 'image';
  label: string;
  required?: boolean;
}

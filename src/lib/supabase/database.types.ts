/**
 * FARHETNA — Typed PostgreSQL / Supabase Database Contract (Phase 0)
 *
 * Replace or regenerate this file with `supabase gen types typescript`
 * once Phase 1 SQL migrations are applied to the target Supabase project.
 */

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type AppRole = 'customer' | 'operator' | 'reseller' | 'admin';

export type EventCategoryKey =
  'wedding' | 'engagement' | 'katb_ketab' | 'birthday' | 'graduation' | 'other';

export type InvitationStatus = 'draft' | 'published' | 'archived';

export type RsvpStatus = 'pending' | 'attending' | 'declined';

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          full_name: string | null;
          phone: string | null;
          role: AppRole;
          locale: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          full_name?: string | null;
          phone?: string | null;
          role?: AppRole;
          locale?: string;
        };
        Update: {
          full_name?: string | null;
          phone?: string | null;
          locale?: string;
        };
        Relationships: [];
      };
      events: {
        Row: {
          id: string;
          owner_id: string;
          category: EventCategoryKey;
          title: string;
          starts_at: string | null;
          venue_name: string | null;
          venue_address: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          owner_id: string;
          category: EventCategoryKey;
          title: string;
          starts_at?: string | null;
          venue_name?: string | null;
          venue_address?: string | null;
        };
        Update: {
          category?: EventCategoryKey;
          title?: string;
          starts_at?: string | null;
          venue_name?: string | null;
          venue_address?: string | null;
        };
        Relationships: [];
      };
      invitations: {
        Row: {
          id: string;
          event_id: string;
          owner_id: string;
          slug: string;
          template_key: string;
          status: InvitationStatus;
          content: Json;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          event_id: string;
          owner_id: string;
          slug: string;
          template_key: string;
          status?: InvitationStatus;
          content?: Json;
        };
        Update: {
          slug?: string;
          template_key?: string;
          status?: InvitationStatus;
          content?: Json;
        };
        Relationships: [];
      };
      guests: {
        Row: {
          id: string;
          invitation_id: string;
          full_name: string;
          phone: string | null;
          guest_group: string | null;
          invite_code: string;
          rsvp_status: RsvpStatus;
          party_size: number;
          created_at: string;
        };
        Insert: {
          invitation_id: string;
          full_name: string;
          phone?: string | null;
          guest_group?: string | null;
          invite_code: string;
          rsvp_status?: RsvpStatus;
          party_size?: number;
        };
        Update: {
          full_name?: string;
          phone?: string | null;
          guest_group?: string | null;
          rsvp_status?: RsvpStatus;
          party_size?: number;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: {
      app_role: AppRole;
      event_category_key: EventCategoryKey;
      invitation_status: InvitationStatus;
      rsvp_status: RsvpStatus;
    };
    CompositeTypes: Record<string, never>;
  };
}

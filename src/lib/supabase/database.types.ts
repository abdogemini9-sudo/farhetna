/**
 * FARHETNA — Typed PostgreSQL / Supabase Database Contract (Phase 2)
 *
 * Mirrors `supabase/migrations/0001_phase1_core_schema.sql` and
 * `supabase/migrations/0002_phase2_guests_rsvp_analytics.sql`.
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
      templates: {
        Row: {
          key: string;
          name_ar: string;
          name_en: string;
          description_ar: string;
          theme: Json;
          active: boolean;
          sort_order: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          key: string;
          name_ar: string;
          name_en: string;
          description_ar: string;
          theme?: Json;
          active?: boolean;
          sort_order?: number;
        };
        Update: {
          name_ar?: string;
          name_en?: string;
          description_ar?: string;
          theme?: Json;
          active?: boolean;
          sort_order?: number;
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
          map_url: string | null;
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
          map_url?: string | null;
        };
        Update: {
          category?: EventCategoryKey;
          title?: string;
          starts_at?: string | null;
          venue_name?: string | null;
          venue_address?: string | null;
          map_url?: string | null;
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
          published_at: string | null;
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
          published_at?: string | null;
        };
        Update: {
          slug?: string;
          template_key?: string;
          status?: InvitationStatus;
          content?: Json;
          published_at?: string | null;
        };
        Relationships: [];
      };
      guests: {
        Row: {
          id: string;
          invitation_id: string;
          owner_id: string;
          full_name: string;
          phone: string | null;
          guest_group: string;
          greeting: string | null;
          invite_code: string;
          rsvp_status: RsvpStatus;
          party_size: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          invitation_id: string;
          owner_id: string;
          full_name: string;
          phone?: string | null;
          guest_group?: string;
          greeting?: string | null;
          invite_code: string;
          rsvp_status?: RsvpStatus;
          party_size?: number;
        };
        Update: {
          full_name?: string;
          phone?: string | null;
          guest_group?: string;
          greeting?: string | null;
          rsvp_status?: RsvpStatus;
          party_size?: number;
        };
        Relationships: [];
      };
      rsvp_responses: {
        Row: {
          id: string;
          invitation_id: string;
          guest_id: string | null;
          guest_name: string;
          attending: boolean;
          party_size: number;
          message: string | null;
          created_at: string;
        };
        Insert: {
          invitation_id: string;
          guest_id?: string | null;
          guest_name: string;
          attending: boolean;
          party_size?: number;
          message?: string | null;
        };
        Update: never;
        Relationships: [];
      };
      invitation_views: {
        Row: {
          id: number;
          invitation_id: string;
          visitor_hash: string;
          device_type: 'mobile' | 'desktop';
          referrer: string | null;
          viewed_at: string;
        };
        Insert: {
          invitation_id: string;
          visitor_hash: string;
          device_type: 'mobile' | 'desktop';
          referrer?: string | null;
        };
        Update: never;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      get_public_invitation: {
        Args: { p_slug: string; p_code?: string | null };
        Returns: Json | null;
      };
      submit_rsvp: {
        Args: {
          p_slug: string;
          p_name: string;
          p_attending: boolean;
          p_party?: number;
          p_message?: string | null;
          p_code?: string | null;
        };
        Returns: string;
      };
      log_invitation_view: {
        Args: {
          p_slug: string;
          p_visitor_hash: string;
          p_device: string;
          p_referrer?: string | null;
        };
        Returns: undefined;
      };
      get_invitation_analytics: {
        Args: { p_invitation_id: string };
        Returns: Json;
      };
    };
    Enums: {
      app_role: AppRole;
      event_category_key: EventCategoryKey;
      invitation_status: InvitationStatus;
      rsvp_status: RsvpStatus;
    };
    CompositeTypes: Record<string, never>;
  };
}

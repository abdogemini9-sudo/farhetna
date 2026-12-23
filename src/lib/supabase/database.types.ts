/**
 * FARHETNA — Typed PostgreSQL / Supabase Database Contract (Phases 1–4)
 *
 * Mirrors migrations 0001 through 0003 under `supabase/migrations/`.
 */

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type AppRole = 'customer' | 'operator' | 'reseller' | 'admin';

export type EventCategoryKey =
  'wedding' | 'engagement' | 'katb_ketab' | 'birthday' | 'graduation' | 'other';

export type InvitationStatus = 'draft' | 'published' | 'archived';
export type RsvpStatus = 'pending' | 'attending' | 'declined';
export type SubscriptionStatus = 'active' | 'past_due' | 'canceled' | 'pending';
export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded';
export type AiJobKind = 'copy' | 'image' | 'sticker' | 'music';
export type AiJobStatus = 'queued' | 'processing' | 'completed' | 'failed';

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
      plans: {
        Row: {
          key: string;
          name_ar: string;
          name_en: string;
          price_egp: number;
          billing_cycle: 'free' | 'one_time' | 'monthly';
          max_invitations: number;
          max_guests_per_invitation: number;
          ai_credits: number;
          active: boolean;
          sort_order: number;
          created_at: string;
        };
        Insert: never;
        Update: never;
        Relationships: [];
      };
      subscriptions: {
        Row: {
          id: string;
          owner_id: string;
          plan_key: string;
          status: SubscriptionStatus;
          ai_credits_remaining: number;
          current_period_end: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: never;
        Update: never;
        Relationships: [];
      };
      payments: {
        Row: {
          id: string;
          owner_id: string;
          plan_key: string;
          amount_egp: number;
          provider: 'paymob' | 'instapay_manual' | 'fawry';
          provider_reference: string | null;
          status: PaymentStatus;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          owner_id: string;
          plan_key: string;
          amount_egp: number;
          provider?: 'paymob' | 'instapay_manual' | 'fawry';
          status?: 'pending';
        };
        Update: never;
        Relationships: [];
      };
      ai_jobs: {
        Row: {
          id: string;
          owner_id: string;
          invitation_id: string | null;
          kind: AiJobKind;
          prompt: string;
          status: AiJobStatus;
          result_text: string | null;
          result_asset_path: string | null;
          error_message: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: never;
        Update: never;
        Relationships: [];
      };
      reseller_accounts: {
        Row: {
          id: string;
          owner_id: string;
          business_name: string;
          city: string;
          monthly_quota: number;
          active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          owner_id: string;
          business_name: string;
          city?: string;
          monthly_quota?: number;
        };
        Update: {
          business_name?: string;
          city?: string;
          monthly_quota?: number;
          active?: boolean;
        };
        Relationships: [];
      };
      audit_logs: {
        Row: {
          id: number;
          actor_id: string | null;
          action: string;
          target_type: string;
          target_id: string | null;
          metadata: Json;
          created_at: string;
        };
        Insert: never;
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
      admin_get_platform_overview: {
        Args: Record<string, never>;
        Returns: Json;
      };
      admin_update_user_role: {
        Args: { p_user_id: string; p_role: AppRole };
        Returns: undefined;
      };
    };
    Enums: {
      app_role: AppRole;
      event_category_key: EventCategoryKey;
      invitation_status: InvitationStatus;
      rsvp_status: RsvpStatus;
      subscription_status: SubscriptionStatus;
      payment_status: PaymentStatus;
      ai_job_kind: AiJobKind;
      ai_job_status: AiJobStatus;
    };
    CompositeTypes: Record<string, never>;
  };
}

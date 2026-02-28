export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          email: string
          first_name: string | null
          last_name: string | null
          company: string | null
          avatar_url: string | null
          workspace_id: string | null
          role: 'owner' | 'admin' | 'member'
          auth_provider: string
          email_verified: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email: string
          first_name?: string | null
          last_name?: string | null
          company?: string | null
          avatar_url?: string | null
          workspace_id?: string | null
          role?: 'owner' | 'admin' | 'member'
          auth_provider?: string
          email_verified?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          first_name?: string | null
          last_name?: string | null
          company?: string | null
          avatar_url?: string | null
          workspace_id?: string | null
          role?: 'owner' | 'admin' | 'member'
          auth_provider?: string
          email_verified?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      workspaces: {
        Row: {
          id: string
          name: string
          slug: string
          type: 'personal' | 'organization'
          domain: string | null
          domain_verified: boolean
          domain_verification_token: string | null
          created_by: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          slug: string
          type?: 'personal' | 'organization'
          domain?: string | null
          domain_verified?: boolean
          domain_verification_token?: string | null
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          slug?: string
          type?: 'personal' | 'organization'
          domain?: string | null
          domain_verified?: boolean
          domain_verification_token?: string | null
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      workspace_members: {
        Row: {
          id: string
          workspace_id: string
          user_id: string
          role: 'owner' | 'admin' | 'member'
          invited_by: string | null
          joined_at: string
        }
        Insert: {
          id?: string
          workspace_id: string
          user_id: string
          role?: 'owner' | 'admin' | 'member'
          invited_by?: string | null
          joined_at?: string
        }
        Update: {
          id?: string
          workspace_id?: string
          user_id?: string
          role?: 'owner' | 'admin' | 'member'
          invited_by?: string | null
          joined_at?: string
        }
      }
      stripe_customers: {
        Row: {
          id: string
          user_id: string
          stripe_customer_id: string
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          stripe_customer_id: string
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          stripe_customer_id?: string
          created_at?: string
        }
      }
      subscriptions: {
        Row: {
          id: string
          user_id: string
          workspace_id: string | null
          stripe_subscription_id: string | null
          stripe_customer_id: string | null
          status: 'trialing' | 'active' | 'past_due' | 'canceled' | 'unpaid' | 'paused' | null
          plan_name: string | null
          plan_id: string | null
          current_period_start: string | null
          current_period_end: string | null
          cancel_at_period_end: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          workspace_id?: string | null
          stripe_subscription_id?: string | null
          stripe_customer_id?: string | null
          status?: 'trialing' | 'active' | 'past_due' | 'canceled' | 'unpaid' | 'paused' | null
          plan_name?: string | null
          plan_id?: string | null
          current_period_start?: string | null
          current_period_end?: string | null
          cancel_at_period_end?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          workspace_id?: string | null
          stripe_subscription_id?: string | null
          stripe_customer_id?: string | null
          status?: 'trialing' | 'active' | 'past_due' | 'canceled' | 'unpaid' | 'paused' | null
          plan_name?: string | null
          plan_id?: string | null
          current_period_start?: string | null
          current_period_end?: string | null
          cancel_at_period_end?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      audit_log: {
        Row: {
          id: string
          user_id: string | null
          workspace_id: string | null
          event_type: 'auth' | 'billing' | 'profile' | 'workspace' | 'security'
          event: string
          metadata: Json
          ip_address: unknown | null
          user_agent: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id?: string | null
          workspace_id?: string | null
          event_type: 'auth' | 'billing' | 'profile' | 'workspace' | 'security'
          event: string
          metadata?: Json
          ip_address?: unknown | null
          user_agent?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string | null
          workspace_id?: string | null
          event_type?: 'auth' | 'billing' | 'profile' | 'workspace' | 'security'
          event?: string
          metadata?: Json
          ip_address?: unknown | null
          user_agent?: string | null
          created_at?: string
        }
      }
      workspace_invites: {
        Row: {
          id: string
          workspace_id: string
          email: string
          role: 'admin' | 'member'
          invited_by: string | null
          token: string
          expires_at: string
          accepted_at: string | null
          created_at: string
        }
        Insert: {
          id?: string
          workspace_id: string
          email: string
          role?: 'admin' | 'member'
          invited_by?: string | null
          token?: string
          expires_at?: string
          accepted_at?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          workspace_id?: string
          email?: string
          role?: 'admin' | 'member'
          invited_by?: string | null
          token?: string
          expires_at?: string
          accepted_at?: string | null
          created_at?: string
        }
      }
    }
  }
}

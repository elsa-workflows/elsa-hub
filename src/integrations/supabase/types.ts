export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      academy_assets: {
        Row: {
          course_id: string
          created_at: string
          id: string
          label: string
          lesson_id: string | null
          sha256: string | null
          size_bytes: number | null
          storage_path: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          course_id: string
          created_at?: string
          id?: string
          label: string
          lesson_id?: string | null
          sha256?: string | null
          size_bytes?: number | null
          storage_path: string
          updated_at?: string
        }
        Update: {
          course_id?: string
          created_at?: string
          id?: string
          label?: string
          lesson_id?: string | null
          sha256?: string | null
          size_bytes?: number | null
          storage_path?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "academy_assets_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "academy_courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "academy_assets_lesson_id_fkey"
            columns: ["lesson_id"]
            isOneToOne: false
            referencedRelation: "academy_lessons"
            referencedColumns: ["id"]
          },
        ]
      }
      academy_courses: {
        Row: {
          created_at: string
          currency: string
          id: string
          is_published: boolean
          price_cents: number
          product_code: string
          product_codes: string[]
          slug: string
          sort_order: number
          stripe_price_id: string | null
          summary: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          currency?: string
          id?: string
          is_published?: boolean
          price_cents?: number
          product_code: string
          product_codes: string[]
          slug: string
          sort_order?: number
          stripe_price_id?: string | null
          summary?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          currency?: string
          id?: string
          is_published?: boolean
          price_cents?: number
          product_code?: string
          product_codes?: string[]
          slug?: string
          sort_order?: number
          stripe_price_id?: string | null
          summary?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      academy_entitlements: {
        Row: {
          course_id: string | null
          granted_at: string
          id: string
          organization_id: string | null
          product_code: string | null
          revoked_at: string | null
          seats: number
          source: string
          stripe_checkout_session_id: string | null
          subject_type: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          course_id?: string | null
          granted_at?: string
          id?: string
          organization_id?: string | null
          product_code?: string | null
          revoked_at?: string | null
          seats: number
          source: string
          stripe_checkout_session_id?: string | null
          subject_type: string
          user_id?: string | null
        }
        Update: {
          course_id?: string | null
          granted_at?: string
          id?: string
          organization_id?: string | null
          product_code?: string | null
          revoked_at?: string | null
          seats?: number
          source?: string
          stripe_checkout_session_id?: string | null
          subject_type?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "academy_entitlements_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "academy_courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "academy_entitlements_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      academy_lessons: {
        Row: {
          body_md: string | null
          course_id: string
          created_at: string
          duration_minutes: number | null
          id: string
          is_preview: boolean
          slug: string
          sort_order: number
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          body_md?: string | null
          course_id: string
          created_at?: string
          duration_minutes?: number | null
          id?: string
          is_preview?: boolean
          slug: string
          sort_order?: number
          title: string
          updated_at?: string
        }
        Update: {
          body_md?: string | null
          course_id?: string
          created_at?: string
          duration_minutes?: number | null
          id?: string
          is_preview?: boolean
          slug?: string
          sort_order?: number
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "academy_lessons_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "academy_courses"
            referencedColumns: ["id"]
          },
        ]
      }
      academy_seat_assignments: {
        Row: {
          assigned_at: string
          entitlement_id: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          assigned_at?: string
          entitlement_id: string
          id?: string
          user_id: string
        }
        Update: {
          assigned_at?: string
          entitlement_id?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "academy_seat_assignments_entitlement_id_fkey"
            columns: ["entitlement_id"]
            isOneToOne: false
            referencedRelation: "academy_entitlements"
            referencedColumns: ["id"]
          },
        ]
      }
      agent_mentions: {
        Row: {
          agent: string
          author: string | null
          body: string | null
          created_at: string
          delivery_id: string
          error: string | null
          forward_status: number | null
          handle: string
          id: number
          kind: string | null
          number: number | null
          repo: string | null
          role: string
          status: string
          url: string | null
        }
        ComputedFields: never
        Insert: {
          agent: string
          author?: string | null
          body?: string | null
          created_at?: string
          delivery_id: string
          error?: string | null
          forward_status?: number | null
          handle: string
          id?: number
          kind?: string | null
          number?: number | null
          repo?: string | null
          role?: string
          status?: string
          url?: string | null
        }
        Update: {
          agent?: string
          author?: string | null
          body?: string | null
          created_at?: string
          delivery_id?: string
          error?: string | null
          forward_status?: number | null
          handle?: string
          id?: number
          kind?: string | null
          number?: number | null
          repo?: string | null
          role?: string
          status?: string
          url?: string | null
        }
        Relationships: []
      }
      agent_router_config: {
        Row: {
          key: string
          updated_at: string
          value: string
        }
        ComputedFields: never
        Insert: {
          key: string
          updated_at?: string
          value: string
        }
        Update: {
          key?: string
          updated_at?: string
          value?: string
        }
        Relationships: []
      }
      audit_events: {
        Row: {
          action: string
          actor_type: Database["public"]["Enums"]["actor_type"]
          actor_user_id: string | null
          after_json: Json | null
          before_json: Json | null
          created_at: string
          entity_id: string
          entity_type: string
          id: string
          organization_id: string | null
          service_provider_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_type: Database["public"]["Enums"]["actor_type"]
          actor_user_id?: string | null
          after_json?: Json | null
          before_json?: Json | null
          created_at?: string
          entity_id: string
          entity_type: string
          id?: string
          organization_id?: string | null
          service_provider_id?: string | null
        }
        Update: {
          action?: string
          actor_type?: Database["public"]["Enums"]["actor_type"]
          actor_user_id?: string | null
          after_json?: Json | null
          before_json?: Json | null
          created_at?: string
          entity_id?: string
          entity_type?: string
          id?: string
          organization_id?: string | null
          service_provider_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "audit_events_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "audit_events_service_provider_id_fkey"
            columns: ["service_provider_id"]
            isOneToOne: false
            referencedRelation: "service_providers"
            referencedColumns: ["id"]
          },
        ]
      }
      blog_post_likes: {
        Row: {
          created_at: string
          id: string
          slug: string
          visitor_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          slug: string
          visitor_id: string
        }
        Update: {
          created_at?: string
          id?: string
          slug?: string
          visitor_id?: string
        }
        Relationships: []
      }
      blog_post_views: {
        Row: {
          created_at: string
          id: string
          slug: string
          view_date: string
          visitor_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          slug: string
          view_date?: string
          visitor_id: string
        }
        Update: {
          created_at?: string
          id?: string
          slug?: string
          view_date?: string
          visitor_id?: string
        }
        Relationships: []
      }
      cloud_organization_links: {
        Row: {
          control_organization_id: string
          created_at: string
          hub_organization_id: string
          updated_at: string
          validated_at: string
        }
        ComputedFields: never
        Insert: {
          control_organization_id: string
          created_at?: string
          hub_organization_id: string
          updated_at?: string
          validated_at: string
        }
        Update: {
          control_organization_id?: string
          created_at?: string
          hub_organization_id?: string
          updated_at?: string
          validated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "cloud_organization_links_hub_organization_id_fkey"
            columns: ["hub_organization_id"]
            isOneToOne: true
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      conversations: {
        Row: {
          created_at: string
          id: string
          organization_id: string
          service_provider_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          organization_id: string
          service_provider_id: string
        }
        Update: {
          created_at?: string
          id?: string
          organization_id?: string
          service_provider_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "conversations_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversations_service_provider_id_fkey"
            columns: ["service_provider_id"]
            isOneToOne: false
            referencedRelation: "service_providers"
            referencedColumns: ["id"]
          },
        ]
      }
      credit_bundles: {
        Row: {
          billing_type: Database["public"]["Enums"]["billing_type"]
          created_at: string
          currency: string
          description: string | null
          hours: number
          id: string
          is_active: boolean
          monthly_consumption_cap_minutes: number | null
          monthly_hours: number | null
          name: string
          price_cents: number
          priority_level: string | null
          recommended_monthly_minutes: number | null
          recurring_interval: string | null
          service_provider_id: string
          stripe_price_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          billing_type?: Database["public"]["Enums"]["billing_type"]
          created_at?: string
          currency?: string
          description?: string | null
          hours: number
          id?: string
          is_active?: boolean
          monthly_consumption_cap_minutes?: number | null
          monthly_hours?: number | null
          name: string
          price_cents: number
          priority_level?: string | null
          recommended_monthly_minutes?: number | null
          recurring_interval?: string | null
          service_provider_id: string
          stripe_price_id?: string | null
          updated_at?: string
        }
        Update: {
          billing_type?: Database["public"]["Enums"]["billing_type"]
          created_at?: string
          currency?: string
          description?: string | null
          hours?: number
          id?: string
          is_active?: boolean
          monthly_consumption_cap_minutes?: number | null
          monthly_hours?: number | null
          name?: string
          price_cents?: number
          priority_level?: string | null
          recommended_monthly_minutes?: number | null
          recurring_interval?: string | null
          service_provider_id?: string
          stripe_price_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "credit_bundles_service_provider_id_fkey"
            columns: ["service_provider_id"]
            isOneToOne: false
            referencedRelation: "service_providers"
            referencedColumns: ["id"]
          },
        ]
      }
      credit_ledger_entries: {
        Row: {
          actor_type: Database["public"]["Enums"]["actor_type"]
          actor_user_id: string | null
          created_at: string
          entry_type: Database["public"]["Enums"]["ledger_entry_type"]
          id: string
          minutes_delta: number
          notes: string | null
          organization_id: string
          reason_code: Database["public"]["Enums"]["ledger_reason_code"]
          related_credit_lot_id: string | null
          related_order_id: string | null
          related_work_log_id: string | null
          service_provider_id: string
        }
        ComputedFields: never
        Insert: {
          actor_type?: Database["public"]["Enums"]["actor_type"]
          actor_user_id?: string | null
          created_at?: string
          entry_type: Database["public"]["Enums"]["ledger_entry_type"]
          id?: string
          minutes_delta: number
          notes?: string | null
          organization_id: string
          reason_code: Database["public"]["Enums"]["ledger_reason_code"]
          related_credit_lot_id?: string | null
          related_order_id?: string | null
          related_work_log_id?: string | null
          service_provider_id: string
        }
        Update: {
          actor_type?: Database["public"]["Enums"]["actor_type"]
          actor_user_id?: string | null
          created_at?: string
          entry_type?: Database["public"]["Enums"]["ledger_entry_type"]
          id?: string
          minutes_delta?: number
          notes?: string | null
          organization_id?: string
          reason_code?: Database["public"]["Enums"]["ledger_reason_code"]
          related_credit_lot_id?: string | null
          related_order_id?: string | null
          related_work_log_id?: string | null
          service_provider_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "credit_ledger_entries_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "credit_ledger_entries_related_credit_lot_id_fkey"
            columns: ["related_credit_lot_id"]
            isOneToOne: false
            referencedRelation: "credit_lots"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "credit_ledger_entries_related_order_id_fkey"
            columns: ["related_order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "credit_ledger_entries_service_provider_id_fkey"
            columns: ["service_provider_id"]
            isOneToOne: false
            referencedRelation: "service_providers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fk_related_work_log"
            columns: ["related_work_log_id"]
            isOneToOne: false
            referencedRelation: "work_logs"
            referencedColumns: ["id"]
          },
        ]
      }
      credit_lots: {
        Row: {
          billing_period_start: string | null
          created_at: string
          expires_at: string
          id: string
          minutes_purchased: number
          minutes_remaining: number
          order_id: string | null
          organization_id: string
          purchased_at: string
          service_provider_id: string
          status: Database["public"]["Enums"]["credit_lot_status"]
          subscription_id: string | null
        }
        ComputedFields: never
        Insert: {
          billing_period_start?: string | null
          created_at?: string
          expires_at: string
          id?: string
          minutes_purchased: number
          minutes_remaining: number
          order_id?: string | null
          organization_id: string
          purchased_at?: string
          service_provider_id: string
          status?: Database["public"]["Enums"]["credit_lot_status"]
          subscription_id?: string | null
        }
        Update: {
          billing_period_start?: string | null
          created_at?: string
          expires_at?: string
          id?: string
          minutes_purchased?: number
          minutes_remaining?: number
          order_id?: string | null
          organization_id?: string
          purchased_at?: string
          service_provider_id?: string
          status?: Database["public"]["Enums"]["credit_lot_status"]
          subscription_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "credit_lots_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "credit_lots_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "credit_lots_service_provider_id_fkey"
            columns: ["service_provider_id"]
            isOneToOne: false
            referencedRelation: "service_providers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "credit_lots_subscription_id_fkey"
            columns: ["subscription_id"]
            isOneToOne: false
            referencedRelation: "subscriptions"
            referencedColumns: ["id"]
          },
        ]
      }
      engagement_workspaces: {
        Row: {
          created_at: string
          id: string
          organization_id: string
          service_provider_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          organization_id: string
          service_provider_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          organization_id?: string
          service_provider_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      github_webhook_deliveries: {
        Row: {
          delivery_id: string
          event: string | null
          hook_id: string | null
          received_at: string
          repo: string | null
          target_id: string | null
          target_type: string | null
        }
        ComputedFields: never
        Insert: {
          delivery_id: string
          event?: string | null
          hook_id?: string | null
          received_at?: string
          repo?: string | null
          target_id?: string | null
          target_type?: string | null
        }
        Update: {
          delivery_id?: string
          event?: string | null
          hook_id?: string | null
          received_at?: string
          repo?: string | null
          target_id?: string | null
          target_type?: string | null
        }
        Relationships: []
      }
      invitations: {
        Row: {
          created_at: string
          email: string
          expires_at: string
          id: string
          invited_by: string
          organization_id: string
          role: Database["public"]["Enums"]["org_role"]
          status: string
          status_changed_at: string | null
          token_hash: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          expires_at: string
          id?: string
          invited_by: string
          organization_id: string
          role?: Database["public"]["Enums"]["org_role"]
          status?: string
          status_changed_at?: string | null
          token_hash?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          expires_at?: string
          id?: string
          invited_by?: string
          organization_id?: string
          role?: Database["public"]["Enums"]["org_role"]
          status?: string
          status_changed_at?: string | null
          token_hash?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "invitations_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      invoices: {
        Row: {
          created_at: string
          currency: string
          hosted_invoice_url: string | null
          id: string
          invoice_number: string | null
          invoice_pdf_url: string | null
          issued_at: string | null
          order_id: string | null
          organization_id: string
          paid_at: string | null
          service_provider_id: string
          status: Database["public"]["Enums"]["invoice_status"]
          stripe_invoice_id: string | null
          stripe_receipt_url: string | null
          subscription_id: string | null
          total_cents: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          currency?: string
          hosted_invoice_url?: string | null
          id?: string
          invoice_number?: string | null
          invoice_pdf_url?: string | null
          issued_at?: string | null
          order_id?: string | null
          organization_id: string
          paid_at?: string | null
          service_provider_id: string
          status?: Database["public"]["Enums"]["invoice_status"]
          stripe_invoice_id?: string | null
          stripe_receipt_url?: string | null
          subscription_id?: string | null
          total_cents: number
        }
        Update: {
          created_at?: string
          currency?: string
          hosted_invoice_url?: string | null
          id?: string
          invoice_number?: string | null
          invoice_pdf_url?: string | null
          issued_at?: string | null
          order_id?: string | null
          organization_id?: string
          paid_at?: string | null
          service_provider_id?: string
          status?: Database["public"]["Enums"]["invoice_status"]
          stripe_invoice_id?: string | null
          stripe_receipt_url?: string | null
          subscription_id?: string | null
          total_cents?: number
        }
        Relationships: [
          {
            foreignKeyName: "invoices_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: true
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoices_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoices_service_provider_id_fkey"
            columns: ["service_provider_id"]
            isOneToOne: false
            referencedRelation: "service_providers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoices_subscription_id_fkey"
            columns: ["subscription_id"]
            isOneToOne: false
            referencedRelation: "subscriptions"
            referencedColumns: ["id"]
          },
        ]
      }
      lab_progress: {
        Row: {
          course_id: string
          lab_id: string
          status: string
          step_id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          course_id: string
          lab_id: string
          status: string
          step_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          course_id?: string
          lab_id?: string
          status?: string
          step_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      lab_sessions: {
        Row: {
          course_id: string
          created_at: string
          ended_at: string | null
          id: string
          lab_id: string
          last_activity_at: string
          status: string
          tenant_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          course_id: string
          created_at?: string
          ended_at?: string | null
          id?: string
          lab_id: string
          last_activity_at?: string
          status?: string
          tenant_id: string
          user_id: string
        }
        Update: {
          course_id?: string
          created_at?: string
          ended_at?: string | null
          id?: string
          lab_id?: string
          last_activity_at?: string
          status?: string
          tenant_id?: string
          user_id?: string
        }
        Relationships: []
      }
      lot_consumptions: {
        Row: {
          adjustment_ledger_entry_id: string | null
          created_at: string
          credit_lot_id: string
          id: string
          minutes_consumed: number
          work_log_id: string | null
        }
        ComputedFields: never
        Insert: {
          adjustment_ledger_entry_id?: string | null
          created_at?: string
          credit_lot_id: string
          id?: string
          minutes_consumed: number
          work_log_id?: string | null
        }
        Update: {
          adjustment_ledger_entry_id?: string | null
          created_at?: string
          credit_lot_id?: string
          id?: string
          minutes_consumed?: number
          work_log_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "lot_consumptions_adjustment_ledger_entry_id_fkey"
            columns: ["adjustment_ledger_entry_id"]
            isOneToOne: false
            referencedRelation: "credit_ledger_entries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lot_consumptions_credit_lot_id_fkey"
            columns: ["credit_lot_id"]
            isOneToOne: false
            referencedRelation: "credit_lots"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lot_consumptions_work_log_id_fkey"
            columns: ["work_log_id"]
            isOneToOne: false
            referencedRelation: "work_logs"
            referencedColumns: ["id"]
          },
        ]
      }
      messages: {
        Row: {
          body: string
          conversation_id: string
          created_at: string
          id: string
          read_at: string | null
          sender_user_id: string
        }
        ComputedFields: never
        Insert: {
          body: string
          conversation_id: string
          created_at?: string
          id?: string
          read_at?: string | null
          sender_user_id: string
        }
        Update: {
          body?: string
          conversation_id?: string
          created_at?: string
          id?: string
          read_at?: string | null
          sender_user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      notification_preferences: {
        Row: {
          created_at: string
          email_enabled: boolean
          id: string
          newsletter_enabled: boolean
          notify_intro_call: boolean
          notify_new_message: boolean
          notify_org_invitation: boolean
          notify_purchase: boolean
          notify_subscription: boolean
          notify_work_digest: boolean
          notify_work_logged: boolean
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email_enabled?: boolean
          id?: string
          newsletter_enabled?: boolean
          notify_intro_call?: boolean
          notify_new_message?: boolean
          notify_org_invitation?: boolean
          notify_purchase?: boolean
          notify_subscription?: boolean
          notify_work_digest?: boolean
          notify_work_logged?: boolean
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          email_enabled?: boolean
          id?: string
          newsletter_enabled?: boolean
          notify_intro_call?: boolean
          notify_new_message?: boolean
          notify_org_invitation?: boolean
          notify_purchase?: boolean
          notify_subscription?: boolean
          notify_work_digest?: boolean
          notify_work_logged?: boolean
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      notifications: {
        Row: {
          action_url: string | null
          created_at: string
          dismissed_at: string | null
          id: string
          message: string
          payload: Json | null
          read_at: string | null
          title: string
          type: Database["public"]["Enums"]["notification_type"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          action_url?: string | null
          created_at?: string
          dismissed_at?: string | null
          id?: string
          message: string
          payload?: Json | null
          read_at?: string | null
          title: string
          type: Database["public"]["Enums"]["notification_type"]
          user_id: string
        }
        Update: {
          action_url?: string | null
          created_at?: string
          dismissed_at?: string | null
          id?: string
          message?: string
          payload?: Json | null
          read_at?: string | null
          title?: string
          type?: Database["public"]["Enums"]["notification_type"]
          user_id?: string
        }
        Relationships: []
      }
      orders: {
        Row: {
          amount_cents: number
          created_at: string
          created_by: string | null
          credit_bundle_id: string
          currency: string
          id: string
          organization_id: string
          paid_at: string | null
          refunded_amount_cents: number
          service_provider_id: string
          status: Database["public"]["Enums"]["order_status"]
          stripe_checkout_session_id: string | null
          stripe_payment_intent_id: string | null
        }
        ComputedFields: never
        Insert: {
          amount_cents: number
          created_at?: string
          created_by?: string | null
          credit_bundle_id: string
          currency?: string
          id?: string
          organization_id: string
          paid_at?: string | null
          refunded_amount_cents?: number
          service_provider_id: string
          status?: Database["public"]["Enums"]["order_status"]
          stripe_checkout_session_id?: string | null
          stripe_payment_intent_id?: string | null
        }
        Update: {
          amount_cents?: number
          created_at?: string
          created_by?: string | null
          credit_bundle_id?: string
          currency?: string
          id?: string
          organization_id?: string
          paid_at?: string | null
          refunded_amount_cents?: number
          service_provider_id?: string
          status?: Database["public"]["Enums"]["order_status"]
          stripe_checkout_session_id?: string | null
          stripe_payment_intent_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "orders_credit_bundle_id_fkey"
            columns: ["credit_bundle_id"]
            isOneToOne: false
            referencedRelation: "credit_bundles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_credit_bundle_id_fkey"
            columns: ["credit_bundle_id"]
            isOneToOne: false
            referencedRelation: "credit_bundles_public"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_service_provider_id_fkey"
            columns: ["service_provider_id"]
            isOneToOne: false
            referencedRelation: "service_providers"
            referencedColumns: ["id"]
          },
        ]
      }
      org_billing_profiles: {
        Row: {
          address_line1: string | null
          address_line2: string | null
          city: string | null
          company_legal_name: string | null
          country: string | null
          created_at: string
          id: string
          organization_id: string
          postal_code: string | null
          registration_number: string | null
          state_province: string | null
          updated_at: string
          vat_number: string | null
        }
        ComputedFields: never
        Insert: {
          address_line1?: string | null
          address_line2?: string | null
          city?: string | null
          company_legal_name?: string | null
          country?: string | null
          created_at?: string
          id?: string
          organization_id: string
          postal_code?: string | null
          registration_number?: string | null
          state_province?: string | null
          updated_at?: string
          vat_number?: string | null
        }
        Update: {
          address_line1?: string | null
          address_line2?: string | null
          city?: string | null
          company_legal_name?: string | null
          country?: string | null
          created_at?: string
          id?: string
          organization_id?: string
          postal_code?: string | null
          registration_number?: string | null
          state_province?: string | null
          updated_at?: string
          vat_number?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "org_billing_profiles_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: true
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      org_stripe_customers: {
        Row: {
          created_at: string
          livemode: boolean
          organization_id: string
          stripe_customer_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          livemode: boolean
          organization_id: string
          stripe_customer_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          livemode?: boolean
          organization_id?: string
          stripe_customer_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "org_stripe_customers_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      organization_members: {
        Row: {
          created_at: string
          id: string
          organization_id: string
          role: Database["public"]["Enums"]["org_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          organization_id: string
          role?: Database["public"]["Enums"]["org_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          organization_id?: string
          role?: Database["public"]["Enums"]["org_role"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "organization_members_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      organizations: {
        Row: {
          contact_email: string | null
          created_at: string
          created_by: string | null
          id: string
          logo_url: string | null
          name: string
          slug: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          contact_email?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          logo_url?: string | null
          name: string
          slug: string
          updated_at?: string
        }
        Update: {
          contact_email?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          logo_url?: string | null
          name?: string
          slug?: string
          updated_at?: string
        }
        Relationships: []
      }
      platform_admins: {
        Row: {
          created_at: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          user_id?: string
        }
        Relationships: []
      }
      products: {
        Row: {
          created_at: string
          currency: string
          description: string | null
          id: string
          includes_backports: boolean
          internal_only: boolean
          is_active: boolean
          kind: Database["public"]["Enums"]["product_kind"]
          name: string
          price_cents: number
          recurring_interval: string
          service_provider_id: string
          slot_limit: number | null
          slug: string
          stripe_price_id: string | null
          tier: string
          triage_response_business_days: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          currency?: string
          description?: string | null
          id?: string
          includes_backports?: boolean
          internal_only?: boolean
          is_active?: boolean
          kind?: Database["public"]["Enums"]["product_kind"]
          name: string
          price_cents: number
          recurring_interval?: string
          service_provider_id: string
          slot_limit?: number | null
          slug: string
          stripe_price_id?: string | null
          tier: string
          triage_response_business_days?: number | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          currency?: string
          description?: string | null
          id?: string
          includes_backports?: boolean
          internal_only?: boolean
          is_active?: boolean
          kind?: Database["public"]["Enums"]["product_kind"]
          name?: string
          price_cents?: number
          recurring_interval?: string
          service_provider_id?: string
          slot_limit?: number | null
          slug?: string
          stripe_price_id?: string | null
          tier?: string
          triage_response_business_days?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "products_service_provider_id_fkey"
            columns: ["service_provider_id"]
            isOneToOne: false
            referencedRelation: "service_providers"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          display_name: string | null
          email: string | null
          id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string | null
          email?: string | null
          id?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string | null
          email?: string | null
          id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      provider_customers: {
        Row: {
          created_at: string
          id: string
          organization_id: string
          service_provider_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          organization_id: string
          service_provider_id: string
        }
        Update: {
          created_at?: string
          id?: string
          organization_id?: string
          service_provider_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "provider_customers_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "provider_customers_service_provider_id_fkey"
            columns: ["service_provider_id"]
            isOneToOne: false
            referencedRelation: "service_providers"
            referencedColumns: ["id"]
          },
        ]
      }
      provider_integrations: {
        Row: {
          created_at: string
          id: string
          service_provider_id: string
          tidycal_api_token: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          service_provider_id: string
          tidycal_api_token?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          service_provider_id?: string
          tidycal_api_token?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "provider_integrations_service_provider_id_fkey"
            columns: ["service_provider_id"]
            isOneToOne: true
            referencedRelation: "service_providers"
            referencedColumns: ["id"]
          },
        ]
      }
      provider_members: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["provider_role"]
          service_provider_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["provider_role"]
          service_provider_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["provider_role"]
          service_provider_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "provider_members_service_provider_id_fkey"
            columns: ["service_provider_id"]
            isOneToOne: false
            referencedRelation: "service_providers"
            referencedColumns: ["id"]
          },
        ]
      }
      radar_adoption_stories: {
        Row: {
          consent_aggregate: boolean
          consent_case_study: boolean
          consent_public: boolean
          consent_reference: boolean
          created_at: string
          deployment_model: string
          duration: string
          elsa_version: string
          id: string
          industry: string
          organization_id: string
          production_status: string
          public_organization_name: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          scale: string
          status: string
          story: string
          submitted_by: string
          updated_at: string
          use_case: string
        }
        ComputedFields: never
        Insert: {
          consent_aggregate?: boolean
          consent_case_study?: boolean
          consent_public?: boolean
          consent_reference?: boolean
          created_at?: string
          deployment_model?: string
          duration?: string
          elsa_version?: string
          id?: string
          industry?: string
          organization_id: string
          production_status?: string
          public_organization_name?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          scale?: string
          status?: string
          story?: string
          submitted_by: string
          updated_at?: string
          use_case?: string
        }
        Update: {
          consent_aggregate?: boolean
          consent_case_study?: boolean
          consent_public?: boolean
          consent_reference?: boolean
          created_at?: string
          deployment_model?: string
          duration?: string
          elsa_version?: string
          id?: string
          industry?: string
          organization_id?: string
          production_status?: string
          public_organization_name?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          scale?: string
          status?: string
          story?: string
          submitted_by?: string
          updated_at?: string
          use_case?: string
        }
        Relationships: [
          {
            foreignKeyName: "radar_adoption_stories_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: true
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      radar_locations: {
        Row: {
          anonymous: boolean
          city: string | null
          company_logo_url: string | null
          company_name: string | null
          country: string
          created_at: string
          description: string | null
          id: string
          industry: string | null
          latitude: number
          longitude: number
          region: Database["public"]["Enums"]["radar_region"]
          rejection_reason: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          sort_order: number
          status: string
          submitted_at: string | null
          submitted_by: string | null
          submitted_contact_email: string | null
          updated_at: string
          using_since: number | null
          verification_token: string | null
          verification_token_expires_at: string | null
          verified_at: string | null
          website_url: string | null
          weight: number
        }
        ComputedFields: never
        Insert: {
          anonymous?: boolean
          city?: string | null
          company_logo_url?: string | null
          company_name?: string | null
          country: string
          created_at?: string
          description?: string | null
          id?: string
          industry?: string | null
          latitude: number
          longitude: number
          region: Database["public"]["Enums"]["radar_region"]
          rejection_reason?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          sort_order?: number
          status?: string
          submitted_at?: string | null
          submitted_by?: string | null
          submitted_contact_email?: string | null
          updated_at?: string
          using_since?: number | null
          verification_token?: string | null
          verification_token_expires_at?: string | null
          verified_at?: string | null
          website_url?: string | null
          weight?: number
        }
        Update: {
          anonymous?: boolean
          city?: string | null
          company_logo_url?: string | null
          company_name?: string | null
          country?: string
          created_at?: string
          description?: string | null
          id?: string
          industry?: string | null
          latitude?: number
          longitude?: number
          region?: Database["public"]["Enums"]["radar_region"]
          rejection_reason?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          sort_order?: number
          status?: string
          submitted_at?: string | null
          submitted_by?: string | null
          submitted_contact_email?: string | null
          updated_at?: string
          using_since?: number | null
          verification_token?: string | null
          verification_token_expires_at?: string | null
          verified_at?: string | null
          website_url?: string | null
          weight?: number
        }
        Relationships: []
      }
      radar_reference_requests: {
        Row: {
          created_at: string
          deployment_model: string
          id: string
          industry: string
          message: string
          production_status: string
          requester_id: string
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          deployment_model?: string
          id?: string
          industry?: string
          message: string
          production_status?: string
          requester_id: string
          status?: string
        }
        Update: {
          created_at?: string
          deployment_model?: string
          id?: string
          industry?: string
          message?: string
          production_status?: string
          requester_id?: string
          status?: string
        }
        Relationships: []
      }
      registry_grants: {
        Row: {
          created_at: string
          id: string
          issued_at: string | null
          issued_by: string | null
          notes: string | null
          organization_id: string
          registry_token_name: string
          revoked_at: string | null
          revoked_reason: string | null
          scope_map_name: string
          service_provider_id: string
          status: Database["public"]["Enums"]["registry_grant_status"]
          subscription_id: string
          token_expires_at: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          issued_at?: string | null
          issued_by?: string | null
          notes?: string | null
          organization_id: string
          registry_token_name: string
          revoked_at?: string | null
          revoked_reason?: string | null
          scope_map_name: string
          service_provider_id: string
          status?: Database["public"]["Enums"]["registry_grant_status"]
          subscription_id: string
          token_expires_at?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          issued_at?: string | null
          issued_by?: string | null
          notes?: string | null
          organization_id?: string
          registry_token_name?: string
          revoked_at?: string | null
          revoked_reason?: string | null
          scope_map_name?: string
          service_provider_id?: string
          status?: Database["public"]["Enums"]["registry_grant_status"]
          subscription_id?: string
          token_expires_at?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "registry_grants_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "registry_grants_service_provider_id_fkey"
            columns: ["service_provider_id"]
            isOneToOne: false
            referencedRelation: "service_providers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "registry_grants_subscription_id_fkey"
            columns: ["subscription_id"]
            isOneToOne: true
            referencedRelation: "subscriptions"
            referencedColumns: ["id"]
          },
        ]
      }
      review_request_dispatches: {
        Row: {
          comment_id: number | null
          comment_url: string | null
          created_at: string
          delivery_id: string | null
          head_sha: string
          pr_number: number
          repo: string
          sender: string | null
        }
        ComputedFields: never
        Insert: {
          comment_id?: number | null
          comment_url?: string | null
          created_at?: string
          delivery_id?: string | null
          head_sha: string
          pr_number: number
          repo: string
          sender?: string | null
        }
        Update: {
          comment_id?: number | null
          comment_url?: string | null
          created_at?: string
          delivery_id?: string | null
          head_sha?: string
          pr_number?: number
          repo?: string
          sender?: string | null
        }
        Relationships: []
      }
      roadmap_snapshots: {
        Row: {
          created_at: string
          id: string
          issue_number: number
          issue_updated_at: string | null
          parse_error: string | null
          parse_status: string
          parsed_json: Json | null
          raw_markdown: string
          source_url: string
          synced_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          issue_number: number
          issue_updated_at?: string | null
          parse_error?: string | null
          parse_status?: string
          parsed_json?: Json | null
          raw_markdown: string
          source_url: string
          synced_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          issue_number?: number
          issue_updated_at?: string | null
          parse_error?: string | null
          parse_status?: string
          parsed_json?: Json | null
          raw_markdown?: string
          source_url?: string
          synced_at?: string
        }
        Relationships: []
      }
      runtime_enquiries: {
        Row: {
          contact_email: string
          contact_name: string
          created_at: string
          id: string
          internal_notes: string | null
          message: string
          organization_name: string
          service_provider_id: string
          source_page: string | null
          status: string
          tier: string
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          contact_email: string
          contact_name: string
          created_at?: string
          id?: string
          internal_notes?: string | null
          message: string
          organization_name: string
          service_provider_id: string
          source_page?: string | null
          status?: string
          tier?: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          contact_email?: string
          contact_name?: string
          created_at?: string
          id?: string
          internal_notes?: string | null
          message?: string
          organization_name?: string
          service_provider_id?: string
          source_page?: string | null
          status?: string
          tier?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "runtime_enquiries_service_provider_id_fkey"
            columns: ["service_provider_id"]
            isOneToOne: false
            referencedRelation: "service_providers"
            referencedColumns: ["id"]
          },
        ]
      }
      service_providers: {
        Row: {
          accepting_new_purchases: boolean
          availability_status: string | null
          booking_url: string | null
          capacity_threshold_percent: number | null
          contact_email: string | null
          created_at: string
          enforce_capacity_gating: boolean
          enforce_consumption_caps: boolean
          estimated_lead_time_days: number | null
          id: string
          logo_url: string | null
          name: string
          purchase_pause_message: string | null
          slug: string
          total_available_minutes_per_month: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          accepting_new_purchases?: boolean
          availability_status?: string | null
          booking_url?: string | null
          capacity_threshold_percent?: number | null
          contact_email?: string | null
          created_at?: string
          enforce_capacity_gating?: boolean
          enforce_consumption_caps?: boolean
          estimated_lead_time_days?: number | null
          id?: string
          logo_url?: string | null
          name: string
          purchase_pause_message?: string | null
          slug: string
          total_available_minutes_per_month?: number | null
          updated_at?: string
        }
        Update: {
          accepting_new_purchases?: boolean
          availability_status?: string | null
          booking_url?: string | null
          capacity_threshold_percent?: number | null
          contact_email?: string | null
          created_at?: string
          enforce_capacity_gating?: boolean
          enforce_consumption_caps?: boolean
          estimated_lead_time_days?: number | null
          id?: string
          logo_url?: string | null
          name?: string
          purchase_pause_message?: string | null
          slug?: string
          total_available_minutes_per_month?: number | null
          updated_at?: string
        }
        Relationships: []
      }
      subscription_renewal_notices: {
        Row: {
          id: string
          organization_id: string
          period_end: string
          sent_at: string
          subscription_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          organization_id: string
          period_end: string
          sent_at?: string
          subscription_id: string
        }
        Update: {
          id?: string
          organization_id?: string
          period_end?: string
          sent_at?: string
          subscription_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "subscription_renewal_notices_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "subscription_renewal_notices_subscription_id_fkey"
            columns: ["subscription_id"]
            isOneToOne: false
            referencedRelation: "subscriptions"
            referencedColumns: ["id"]
          },
        ]
      }
      subscriptions: {
        Row: {
          cancel_at_period_end: boolean
          created_at: string
          credit_bundle_id: string | null
          current_period_end: string | null
          current_period_start: string | null
          id: string
          organization_id: string
          product_id: string | null
          service_provider_id: string
          status: string
          stripe_customer_id: string
          stripe_subscription_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          cancel_at_period_end?: boolean
          created_at?: string
          credit_bundle_id?: string | null
          current_period_end?: string | null
          current_period_start?: string | null
          id?: string
          organization_id: string
          product_id?: string | null
          service_provider_id: string
          status?: string
          stripe_customer_id: string
          stripe_subscription_id: string
          updated_at?: string
        }
        Update: {
          cancel_at_period_end?: boolean
          created_at?: string
          credit_bundle_id?: string | null
          current_period_end?: string | null
          current_period_start?: string | null
          id?: string
          organization_id?: string
          product_id?: string | null
          service_provider_id?: string
          status?: string
          stripe_customer_id?: string
          stripe_subscription_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "subscriptions_credit_bundle_id_fkey"
            columns: ["credit_bundle_id"]
            isOneToOne: false
            referencedRelation: "credit_bundles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "subscriptions_credit_bundle_id_fkey"
            columns: ["credit_bundle_id"]
            isOneToOne: false
            referencedRelation: "credit_bundles_public"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "subscriptions_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "subscriptions_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "subscriptions_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products_public"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "subscriptions_service_provider_id_fkey"
            columns: ["service_provider_id"]
            isOneToOne: false
            referencedRelation: "service_providers"
            referencedColumns: ["id"]
          },
        ]
      }
      training_leads: {
        Row: {
          company: string | null
          company_size: string | null
          contact_name: string | null
          created_at: string
          delivery: string | null
          email: string
          experience: string | null
          headcount: number | null
          id: string
          intent: string
          interest: string | null
          internal_notes: string | null
          languages: string[] | null
          notes: string | null
          offerings: string[] | null
          organization_name: string | null
          outline_url: string | null
          preferred_length: string | null
          regions: string[] | null
          role: string | null
          source_page: string | null
          start_month: string | null
          status: string
          timezone_region: string | null
          updated_at: string
          user_id: string | null
          website: string | null
        }
        ComputedFields: never
        Insert: {
          company?: string | null
          company_size?: string | null
          contact_name?: string | null
          created_at?: string
          delivery?: string | null
          email: string
          experience?: string | null
          headcount?: number | null
          id?: string
          intent: string
          interest?: string | null
          internal_notes?: string | null
          languages?: string[] | null
          notes?: string | null
          offerings?: string[] | null
          organization_name?: string | null
          outline_url?: string | null
          preferred_length?: string | null
          regions?: string[] | null
          role?: string | null
          source_page?: string | null
          start_month?: string | null
          status?: string
          timezone_region?: string | null
          updated_at?: string
          user_id?: string | null
          website?: string | null
        }
        Update: {
          company?: string | null
          company_size?: string | null
          contact_name?: string | null
          created_at?: string
          delivery?: string | null
          email?: string
          experience?: string | null
          headcount?: number | null
          id?: string
          intent?: string
          interest?: string | null
          internal_notes?: string | null
          languages?: string[] | null
          notes?: string | null
          offerings?: string[] | null
          organization_name?: string | null
          outline_url?: string | null
          preferred_length?: string | null
          regions?: string[] | null
          role?: string | null
          source_page?: string | null
          start_month?: string | null
          status?: string
          timezone_region?: string | null
          updated_at?: string
          user_id?: string | null
          website?: string | null
        }
        Relationships: []
      }
      unsubscribe_tokens: {
        Row: {
          created_at: string
          id: string
          token_hash: string
          used_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          token_hash: string
          used_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          token_hash?: string
          used_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      user_stripe_customers: {
        Row: {
          created_at: string
          livemode: boolean
          stripe_customer_id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          livemode: boolean
          stripe_customer_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          livemode?: boolean
          stripe_customer_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      weaver_documents: {
        Row: {
          body: string
          chunk_index: number
          commit_sha: string | null
          content_hash: string | null
          created_at: string
          embedding: string | null
          external_id: string
          id: string
          metadata: NonNullable<Json>
          path: string | null
          repo: string | null
          source: string
          title: string
          updated_at: string
          url: string | null
        }
        ComputedFields: never
        Insert: {
          body: string
          chunk_index?: number
          commit_sha?: string | null
          content_hash?: string | null
          created_at?: string
          embedding?: string | null
          external_id: string
          id?: string
          metadata?: NonNullable<Json>
          path?: string | null
          repo?: string | null
          source: string
          title: string
          updated_at?: string
          url?: string | null
        }
        Update: {
          body?: string
          chunk_index?: number
          commit_sha?: string | null
          content_hash?: string | null
          created_at?: string
          embedding?: string | null
          external_id?: string
          id?: string
          metadata?: NonNullable<Json>
          path?: string | null
          repo?: string | null
          source?: string
          title?: string
          updated_at?: string
          url?: string | null
        }
        Relationships: []
      }
      weaver_messages: {
        Row: {
          ai_sdk_id: string | null
          created_at: string
          id: string
          parts: NonNullable<Json>
          role: string
          thread_id: string
        }
        ComputedFields: never
        Insert: {
          ai_sdk_id?: string | null
          created_at?: string
          id?: string
          parts?: NonNullable<Json>
          role: string
          thread_id: string
        }
        Update: {
          ai_sdk_id?: string | null
          created_at?: string
          id?: string
          parts?: NonNullable<Json>
          role?: string
          thread_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "copilot_messages_thread_id_fkey"
            columns: ["thread_id"]
            isOneToOne: false
            referencedRelation: "weaver_threads"
            referencedColumns: ["id"]
          },
        ]
      }
      weaver_rate_events: {
        Row: {
          created_at: string
          id: number
          key: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: number
          key: string
        }
        Update: {
          created_at?: string
          id?: number
          key?: string
        }
        Relationships: []
      }
      weaver_threads: {
        Row: {
          created_at: string
          id: string
          last_message_at: string
          route_context: NonNullable<Json>
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          last_message_at?: string
          route_context?: NonNullable<Json>
          title?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          last_message_at?: string
          route_context?: NonNullable<Json>
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      work_digest_sends: {
        Row: {
          digest_date: string
          id: string
          organization_id: string
          sent_at: string
          service_provider_id: string
          total_minutes: number
          user_id: string
          work_log_count: number
        }
        ComputedFields: never
        Insert: {
          digest_date: string
          id?: string
          organization_id: string
          sent_at?: string
          service_provider_id: string
          total_minutes?: number
          user_id: string
          work_log_count?: number
        }
        Update: {
          digest_date?: string
          id?: string
          organization_id?: string
          sent_at?: string
          service_provider_id?: string
          total_minutes?: number
          user_id?: string
          work_log_count?: number
        }
        Relationships: []
      }
      work_log_attachments: {
        Row: {
          created_at: string
          created_by: string
          file_id: string
          id: string
          work_log_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by: string
          file_id: string
          id?: string
          work_log_id: string
        }
        Update: {
          created_at?: string
          created_by?: string
          file_id?: string
          id?: string
          work_log_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "work_log_attachments_file_id_fkey"
            columns: ["file_id"]
            isOneToOne: false
            referencedRelation: "workspace_files"
            referencedColumns: ["id"]
          },
        ]
      }
      work_logs: {
        Row: {
          category: Database["public"]["Enums"]["work_category"]
          created_at: string
          created_by: string
          description: string
          id: string
          is_billable: boolean
          minutes_spent: number
          organization_id: string
          performed_at: string
          performed_by: string
          service_provider_id: string
        }
        ComputedFields: never
        Insert: {
          category: Database["public"]["Enums"]["work_category"]
          created_at?: string
          created_by: string
          description: string
          id?: string
          is_billable?: boolean
          minutes_spent: number
          organization_id: string
          performed_at: string
          performed_by: string
          service_provider_id: string
        }
        Update: {
          category?: Database["public"]["Enums"]["work_category"]
          created_at?: string
          created_by?: string
          description?: string
          id?: string
          is_billable?: boolean
          minutes_spent?: number
          organization_id?: string
          performed_at?: string
          performed_by?: string
          service_provider_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "work_logs_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "work_logs_service_provider_id_fkey"
            columns: ["service_provider_id"]
            isOneToOne: false
            referencedRelation: "service_providers"
            referencedColumns: ["id"]
          },
        ]
      }
      workspace_files: {
        Row: {
          created_at: string
          description: string | null
          file_name: string
          id: string
          mime_type: string
          session_id: string | null
          size_bytes: number
          storage_path: string
          updated_at: string
          uploaded_by: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          file_name: string
          id?: string
          mime_type: string
          session_id?: string | null
          size_bytes: number
          storage_path: string
          updated_at?: string
          uploaded_by: string
          workspace_id: string
        }
        Update: {
          created_at?: string
          description?: string | null
          file_name?: string
          id?: string
          mime_type?: string
          session_id?: string | null
          size_bytes?: number
          storage_path?: string
          updated_at?: string
          uploaded_by?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "workspace_files_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "workspace_sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "workspace_files_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "engagement_workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      workspace_sessions: {
        Row: {
          ai_action_items: Json | null
          ai_generated_at: string | null
          ai_key_points: Json | null
          ai_summary: string | null
          created_at: string
          created_by: string
          duration_minutes: number | null
          id: string
          notes_markdown: string
          occurred_at: string
          participants: NonNullable<Json>
          related_work_log_id: string | null
          session_type: Database["public"]["Enums"]["session_type"]
          title: string
          updated_at: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          ai_action_items?: Json | null
          ai_generated_at?: string | null
          ai_key_points?: Json | null
          ai_summary?: string | null
          created_at?: string
          created_by: string
          duration_minutes?: number | null
          id?: string
          notes_markdown?: string
          occurred_at?: string
          participants?: NonNullable<Json>
          related_work_log_id?: string | null
          session_type?: Database["public"]["Enums"]["session_type"]
          title: string
          updated_at?: string
          workspace_id: string
        }
        Update: {
          ai_action_items?: Json | null
          ai_generated_at?: string | null
          ai_key_points?: Json | null
          ai_summary?: string | null
          created_at?: string
          created_by?: string
          duration_minutes?: number | null
          id?: string
          notes_markdown?: string
          occurred_at?: string
          participants?: NonNullable<Json>
          related_work_log_id?: string | null
          session_type?: Database["public"]["Enums"]["session_type"]
          title?: string
          updated_at?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "workspace_sessions_related_work_log_id_fkey"
            columns: ["related_work_log_id"]
            isOneToOne: false
            referencedRelation: "work_logs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "workspace_sessions_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "engagement_workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      credit_bundles_public: {
        Row: {
          billing_type: Database["public"]["Enums"]["billing_type"] | null
          currency: string | null
          description: string | null
          hours: number | null
          id: string | null
          monthly_hours: number | null
          name: string | null
          price_cents: number | null
          priority_level: string | null
          recurring_interval: string | null
        }
        ComputedFields: never
        Insert: {
          billing_type?: Database["public"]["Enums"]["billing_type"] | null
          currency?: string | null
          description?: string | null
          hours?: number | null
          id?: string | null
          monthly_hours?: number | null
          name?: string | null
          price_cents?: number | null
          priority_level?: string | null
          recurring_interval?: string | null
        }
        Update: {
          billing_type?: Database["public"]["Enums"]["billing_type"] | null
          currency?: string | null
          description?: string | null
          hours?: number | null
          id?: string | null
          monthly_hours?: number | null
          name?: string | null
          price_cents?: number | null
          priority_level?: string | null
          recurring_interval?: string | null
        }
        Relationships: []
      }
      invitations_secure: {
        Row: {
          created_at: string | null
          email: string | null
          expires_at: string | null
          id: string | null
          invited_by: string | null
          organization_id: string | null
          role: Database["public"]["Enums"]["org_role"] | null
          status: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          email?: never
          expires_at?: string | null
          id?: string | null
          invited_by?: string | null
          organization_id?: string | null
          role?: Database["public"]["Enums"]["org_role"] | null
          status?: string | null
        }
        Update: {
          created_at?: string | null
          email?: never
          expires_at?: string | null
          id?: string | null
          invited_by?: string | null
          organization_id?: string | null
          role?: Database["public"]["Enums"]["org_role"] | null
          status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "invitations_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      products_public: {
        Row: {
          currency: string | null
          description: string | null
          id: string | null
          includes_backports: boolean | null
          is_purchasable: boolean | null
          name: string | null
          price_cents: number | null
          recurring_interval: string | null
          service_provider_id: string | null
          slot_limit: number | null
          slug: string | null
          tier: string | null
          triage_response_business_days: number | null
        }
        ComputedFields: never
        Insert: {
          currency?: string | null
          description?: string | null
          id?: string | null
          includes_backports?: boolean | null
          is_purchasable?: never
          name?: string | null
          price_cents?: number | null
          recurring_interval?: string | null
          service_provider_id?: string | null
          slot_limit?: number | null
          slug?: string | null
          tier?: string | null
          triage_response_business_days?: number | null
        }
        Update: {
          currency?: string | null
          description?: string | null
          id?: string | null
          includes_backports?: boolean | null
          is_purchasable?: never
          name?: string | null
          price_cents?: number | null
          recurring_interval?: string | null
          service_provider_id?: string | null
          slot_limit?: number | null
          slug?: string | null
          tier?: string | null
          triage_response_business_days?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "products_service_provider_id_fkey"
            columns: ["service_provider_id"]
            isOneToOne: false
            referencedRelation: "service_providers"
            referencedColumns: ["id"]
          },
        ]
      }
      runtime_grant_reconciliation: {
        Row: {
          current_period_end: string | null
          grant_status:
            | Database["public"]["Enums"]["registry_grant_status"]
            | null
          organization_id: string | null
          organization_name: string | null
          product_id: string | null
          product_name: string | null
          reason: string | null
          registry_grant_id: string | null
          registry_token_name: string | null
          service_provider_id: string | null
          subscription_id: string | null
          subscription_status: string | null
          tier: string | null
          token_expires_at: string | null
        }
        ComputedFields: never
        Relationships: []
      }
    }
    Functions: {
      academy_course_outline: {
        Args: { p_course_id: string }
        Returns: {
          id: string
          is_preview: boolean
          slug: string
          sort_order: number
          title: string
        }[]
      }
      academy_product_codes_valid: {
        Args: { p_codes: string[] }
        Returns: boolean
      }
      accept_invitation: { Args: { p_token: string }; Returns: string }
      accept_invitation_by_id: {
        Args: { p_invitation_id: string }
        Returns: string
      }
      admin_delete_user: { Args: { p_user_id: string }; Returns: Json }
      admin_rename_organization: {
        Args: { p_name: string; p_org_id: string }
        Returns: string
      }
      assign_academy_seat: {
        Args: { p_entitlement_id: string; p_user_id: string }
        Returns: string
      }
      copilot_documents_summary: {
        Args: Record<PropertyKey, never>
        Returns: {
          chunk_count: number
          doc_count: number
          last_updated_at: string
          source: string
        }[]
      }
      create_credit_adjustment: {
        Args: {
          p_adjustment_type: string
          p_minutes: number
          p_notes: string
          p_org_id: string
          p_provider_id: string
          p_reason_code: string
        }
        Returns: string
      }
      create_work_log_and_allocate: {
        Args: {
          p_category: Database["public"]["Enums"]["work_category"]
          p_description: string
          p_minutes: number
          p_org_id: string
          p_performed_at: string
          p_provider_id: string
        }
        Returns: string
      }
      get_admin_audit_events: {
        Args: { p_entity_type?: string; p_limit?: number; p_offset?: number }
        Returns: {
          action: string
          actor_email: string
          actor_type: Database["public"]["Enums"]["actor_type"]
          after_json: Json
          before_json: Json
          created_at: string
          entity_id: string
          entity_type: string
          id: string
          organization_name: string
        }[]
      }
      get_admin_invitations: {
        Args: { p_limit?: number; p_offset?: number; p_status?: string }
        Returns: {
          created_at: string
          email: string
          expires_at: string
          id: string
          invited_by_email: string
          organization_id: string
          organization_name: string
          role: Database["public"]["Enums"]["org_role"]
          status: string
        }[]
      }
      get_admin_orders: {
        Args: { p_limit?: number; p_offset?: number; p_status?: string }
        Returns: {
          amount_cents: number
          bundle_name: string
          created_at: string
          currency: string
          hosted_invoice_url: string
          id: string
          invoice_number: string
          invoice_pdf_url: string
          organization_id: string
          organization_name: string
          paid_at: string
          status: Database["public"]["Enums"]["order_status"]
          stripe_receipt_url: string
        }[]
      }
      get_admin_organizations: {
        Args: { p_limit?: number; p_offset?: number; p_search?: string }
        Returns: {
          available_credits: number
          created_at: string
          id: string
          logo_url: string
          member_count: number
          name: string
          slug: string
          total_credits_purchased: number
        }[]
      }
      get_admin_overview_stats: {
        Args: Record<PropertyKey, never>
        Returns: {
          active_subscriptions: number
          pending_invitations: number
          total_orders: number
          total_organizations: number
          total_revenue_cents: number
          total_users: number
        }[]
      }
      get_admin_users: {
        Args: { p_limit?: number; p_offset?: number; p_search?: string }
        Returns: {
          avatar_url: string
          created_at: string
          display_name: string
          email: string
          organization_count: number
          user_id: string
        }[]
      }
      get_blog_like_counts: {
        Args: { p_slugs: string[] }
        Returns: {
          slug: string
          total: number
        }[]
      }
      get_blog_view_counts: {
        Args: { p_slugs: string[] }
        Returns: {
          slug: string
          total: number
        }[]
      }
      get_credit_balance: {
        Args: { p_org_id: string }
        Returns: {
          available_minutes: number
          expiring_soon_minutes: number
          service_provider_id: string
          total_minutes: number
          used_minutes: number
        }[]
      }
      get_invitation_by_token: {
        Args: { p_token: string }
        Returns: {
          email: string
          expires_at: string
          id: string
          organization_id: string
          organization_name: string
          organization_slug: string
          role: Database["public"]["Enums"]["org_role"]
          status: string
        }[]
      }
      get_or_create_conversation: {
        Args: { p_org_id: string; p_provider_id: string }
        Returns: string
      }
      get_or_create_engagement_workspace: {
        Args: { p_org_id: string; p_provider_id: string }
        Returns: string
      }
      get_org_audit_events: {
        Args: {
          p_entity_type?: string
          p_limit?: number
          p_offset?: number
          p_org_id: string
        }
        Returns: {
          action: string
          actor_display_name: string
          actor_type: Database["public"]["Enums"]["actor_type"]
          created_at: string
          entity_type: string
          id: string
          summary: string
        }[]
      }
      get_org_contact_email: { Args: { p_org_id: string }; Returns: string }
      get_provider_capacity_metrics: {
        Args: { p_provider_id: string }
        Returns: {
          projected_monthly_load: number
          recent_monthly_consumption: number
          sold_unused_minutes: number
          total_capacity: number
          utilization_percent: number
        }[]
      }
      get_provider_contact_email: {
        Args: { p_provider_id: string }
        Returns: string
      }
      get_provider_own_contact_email: {
        Args: { p_provider_id: string }
        Returns: string
      }
      get_user_provider_id: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      has_academy_access: { Args: { p_course_id: string }; Returns: boolean }
      hash_invitation_token: { Args: { p_token: string }; Returns: string }
      ignore_invitation: {
        Args: { p_invitation_id: string }
        Returns: undefined
      }
      is_engagement_member: {
        Args: { p_workspace_id: string }
        Returns: boolean
      }
      is_org_admin: { Args: { p_org_id: string }; Returns: boolean }
      is_org_admin_for_radar_contact: {
        Args: { p_org: string; p_user: string }
        Returns: boolean
      }
      is_org_member: { Args: { p_org_id: string }; Returns: boolean }
      is_platform_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_provider_admin: { Args: { p_provider_id: string }; Returns: boolean }
      is_provider_customer: { Args: { p_org_id: string }; Returns: boolean }
      is_provider_member: { Args: { p_provider_id: string }; Returns: boolean }
      match_copilot_documents: {
        Args: {
          match_count?: number
          query_embedding: string
          source_filter?: string
        }
        Returns: {
          body: string
          id: string
          metadata: Json
          similarity: number
          source: string
          title: string
          url: string
        }[]
      }
      process_expired_credit_lots: {
        Args: Record<PropertyKey, never>
        Returns: {
          lots_expired: number
          total_minutes_expired: number
        }[]
      }
      purge_stale_invitations: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      radar_admin_story_names: {
        Args: Record<PropertyKey, never>
        Returns: {
          organization_id: string
          organization_name: string
        }[]
      }
      radar_aggregate_count: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      radar_close_reference: {
        Args: { p_id: string; p_status: string }
        Returns: undefined
      }
      radar_moderator_contacts: {
        Args: Record<PropertyKey, never>
        Returns: {
          case_studies: boolean
          contact_email: string
          organization_name: string
          reference_calls: boolean
          story_id: string
        }[]
      }
      radar_public_locations: {
        Args: Record<PropertyKey, never>
        Returns: {
          anonymous: boolean
          city: string
          company_logo_url: string
          company_name: string
          country: string
          description: string
          has_submission: boolean
          id: string
          industry: string
          latitude: number
          longitude: number
          region: Database["public"]["Enums"]["radar_region"]
          sort_order: number
          status: string
          using_since: number
          website_url: string
          weight: number
        }[]
      }
      radar_public_stories: {
        Args: Record<PropertyKey, never>
        Returns: {
          deployment_model: string
          duration: string
          elsa_version: string
          id: string
          industry: string
          organization_name: string
          production_status: string
          scale: string
          story: string
          use_case: string
        }[]
      }
      radar_request_reference: { Args: { p: Json }; Returns: string }
      radar_requester_contact: { Args: { p_id: string }; Returns: string }
      radar_review_story: {
        Args: { p_id: string; p_status: string }
        Returns: undefined
      }
      radar_save_story: { Args: { p: Json }; Returns: string }
      radar_trim: { Args: { p: string }; Returns: string }
      radar_validate_input: {
        Args: { is_request?: boolean; p: Json }
        Returns: undefined
      }
      radar_withdraw_reference: { Args: { p_id: string }; Returns: undefined }
      radar_withdraw_story: { Args: { p_id: string }; Returns: undefined }
      record_blog_view: {
        Args: { p_slug: string; p_visitor_id: string }
        Returns: number
      }
      toggle_blog_like: {
        Args: { p_slug: string; p_visitor_id: string }
        Returns: {
          liked: boolean
          total: number
        }[]
      }
      unassign_academy_seat: {
        Args: { p_entitlement_id: string; p_user_id: string }
        Returns: undefined
      }
      update_work_log: {
        Args: {
          p_category: Database["public"]["Enums"]["work_category"]
          p_description: string
          p_minutes: number
          p_performed_at: string
          p_work_log_id: string
        }
        Returns: string
      }
      upsert_lab_progress: {
        Args: {
          p_course_id: string
          p_lab_id: string
          p_status: string
          p_step_id: string
          p_updated_at: string
          p_user_id: string
        }
        Returns: {
          course_id: string
          lab_id: string
          status: string
          step_id: string
          updated_at: string
          user_id: string
        }
        SetofOptions: {
          from: "*"
          to: "lab_progress"
          isOneToOne: true
          isSetofReturn: false
        }
      }
    }
    Enums: {
      actor_type: "user" | "system"
      billing_type: "one_time" | "recurring"
      credit_lot_status: "active" | "exhausted" | "expired" | "refunded"
      invoice_status:
        | "draft"
        | "issued"
        | "paid"
        | "void"
        | "refunded"
        | "partially_refunded"
      ledger_entry_type: "credit" | "debit"
      ledger_reason_code:
        | "purchase"
        | "usage"
        | "adjustment"
        | "expiry"
        | "refund"
        | "subscription_credit"
      notification_type:
        | "org_invitation"
        | "provider_invitation"
        | "work_logged"
        | "purchase_completed"
        | "subscription_renewed"
        | "intro_call_submitted"
        | "new_message"
        | "radar_submission"
        | "runtime_enquiry"
      order_status: "pending" | "paid" | "cancelled" | "refunded"
      org_role: "owner" | "admin" | "member"
      product_kind: "runtime_subscription"
      provider_role: "owner" | "admin" | "member"
      radar_region:
        | "Europe"
        | "North America"
        | "South America"
        | "Asia"
        | "Africa"
        | "Oceania"
      registry_grant_status: "pending" | "active" | "revoked" | "expired"
      session_type: "call" | "workshop" | "async_review" | "other"
      work_category:
        | "development"
        | "consulting"
        | "training"
        | "support"
        | "other"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      actor_type: ["user", "system"],
      billing_type: ["one_time", "recurring"],
      credit_lot_status: ["active", "exhausted", "expired", "refunded"],
      invoice_status: [
        "draft",
        "issued",
        "paid",
        "void",
        "refunded",
        "partially_refunded",
      ],
      ledger_entry_type: ["credit", "debit"],
      ledger_reason_code: [
        "purchase",
        "usage",
        "adjustment",
        "expiry",
        "refund",
        "subscription_credit",
      ],
      notification_type: [
        "org_invitation",
        "provider_invitation",
        "work_logged",
        "purchase_completed",
        "subscription_renewed",
        "intro_call_submitted",
        "new_message",
        "radar_submission",
        "runtime_enquiry",
      ],
      order_status: ["pending", "paid", "cancelled", "refunded"],
      org_role: ["owner", "admin", "member"],
      product_kind: ["runtime_subscription"],
      provider_role: ["owner", "admin", "member"],
      radar_region: [
        "Europe",
        "North America",
        "South America",
        "Asia",
        "Africa",
        "Oceania",
      ],
      registry_grant_status: ["pending", "active", "revoked", "expired"],
      session_type: ["call", "workshop", "async_review", "other"],
      work_category: [
        "development",
        "consulting",
        "training",
        "support",
        "other",
      ],
    },
  },
} as const

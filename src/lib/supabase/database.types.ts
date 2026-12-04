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
    PostgrestVersion: "17.1"
  }
  graphql_public: {
    Tables: {
      [_ in never]: never
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      graphql: {
        Args: {
          extensions?: Json
          operationName?: string
          query?: string
          variables?: Json
        }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  public: {
    Tables: {
      credit_transfers: {
        Row: {
          amount_cents: number
          created_at: string
          created_by: string
          event_id: string
          id: string
          note: string
          participant_id: string
        }
        ComputedFields: never
        Insert: {
          amount_cents: number
          created_at?: string
          created_by: string
          event_id: string
          id?: string
          note: string
          participant_id: string
        }
        Update: {
          amount_cents?: number
          created_at?: string
          created_by?: string
          event_id?: string
          id?: string
          note?: string
          participant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "credit_transfers_event_id_participant_id_fkey"
            columns: ["event_id", "participant_id"]
            isOneToOne: false
            referencedRelation: "event_participants"
            referencedColumns: ["event_id", "id"]
          },
        ]
      }
      event_activity: {
        Row: {
          action: string
          actor_participant_id: string | null
          actor_user_id: string | null
          created_at: string
          details: NonNullable<Json>
          event_id: string
          id: number
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_participant_id?: string | null
          actor_user_id?: string | null
          created_at?: string
          details?: NonNullable<Json>
          event_id: string
          id?: never
        }
        Update: {
          action?: string
          actor_participant_id?: string | null
          actor_user_id?: string | null
          created_at?: string
          details?: NonNullable<Json>
          event_id?: string
          id?: never
        }
        Relationships: [
          {
            foreignKeyName: "event_activity_event_id_actor_participant_id_fkey"
            columns: ["event_id", "actor_participant_id"]
            isOneToOne: false
            referencedRelation: "event_participants"
            referencedColumns: ["event_id", "id"]
          },
          {
            foreignKeyName: "event_activity_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      event_budget_items: {
        Row: {
          allocation_rule: string
          category: string
          created_at: string
          estimated_cents: number
          event_id: string
          id: string
          name: string
        }
        ComputedFields: never
        Insert: {
          allocation_rule?: string
          category: string
          created_at?: string
          estimated_cents: number
          event_id: string
          id?: string
          name: string
        }
        Update: {
          allocation_rule?: string
          category?: string
          created_at?: string
          estimated_cents?: number
          event_id?: string
          id?: string
          name?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_budget_items_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      event_date_options: {
        Row: {
          event_id: string
          id: string
          option_at: string
        }
        ComputedFields: never
        Insert: {
          event_id: string
          id?: string
          option_at: string
        }
        Update: {
          event_id?: string
          id?: string
          option_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_date_options_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      event_date_votes: {
        Row: {
          created_at: string
          event_id: string
          option_id: string
          participant_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event_id: string
          option_id: string
          participant_id: string
        }
        Update: {
          created_at?: string
          event_id?: string
          option_id?: string
          participant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_date_votes_event_id_option_id_fkey"
            columns: ["event_id", "option_id"]
            isOneToOne: false
            referencedRelation: "event_date_options"
            referencedColumns: ["event_id", "id"]
          },
          {
            foreignKeyName: "event_date_votes_event_id_participant_id_fkey"
            columns: ["event_id", "participant_id"]
            isOneToOne: true
            referencedRelation: "event_participants"
            referencedColumns: ["event_id", "id"]
          },
        ]
      }
      event_documents: {
        Row: {
          byte_size: number
          created_at: string
          created_by: string | null
          event_id: string
          id: string
          kind: string
          mime_type: string
          object_path: string
          original_name: string
          participant_id: string | null
        }
        ComputedFields: never
        Insert: {
          byte_size: number
          created_at?: string
          created_by?: string | null
          event_id: string
          id?: string
          kind: string
          mime_type: string
          object_path: string
          original_name: string
          participant_id?: string | null
        }
        Update: {
          byte_size?: number
          created_at?: string
          created_by?: string | null
          event_id?: string
          id?: string
          kind?: string
          mime_type?: string
          object_path?: string
          original_name?: string
          participant_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "event_documents_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_documents_event_id_participant_id_fkey"
            columns: ["event_id", "participant_id"]
            isOneToOne: false
            referencedRelation: "event_participants"
            referencedColumns: ["event_id", "id"]
          },
        ]
      }
      event_finance: {
        Row: {
          event_id: string
          pix_key: string
          pix_key_type: string
          receiver_city: string
          receiver_name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          event_id: string
          pix_key?: string
          pix_key_type?: string
          receiver_city?: string
          receiver_name: string
          updated_at?: string
        }
        Update: {
          event_id?: string
          pix_key?: string
          pix_key_type?: string
          receiver_city?: string
          receiver_name?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_finance_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: true
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      event_invites: {
        Row: {
          active: boolean
          code: string
          created_at: string
          event_id: string
          expires_at: string | null
          id: string
          revoked_at: string | null
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          code?: string
          created_at?: string
          event_id: string
          expires_at?: string | null
          id?: string
          revoked_at?: string | null
        }
        Update: {
          active?: boolean
          code?: string
          created_at?: string
          event_id?: string
          expires_at?: string | null
          id?: string
          revoked_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "event_invites_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      event_notices: {
        Row: {
          body: string
          created_at: string
          event_id: string
          id: string
          title: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          event_id: string
          id?: string
          title: string
        }
        Update: {
          body?: string
          created_at?: string
          event_id?: string
          id?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_notices_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      event_participants: {
        Row: {
          age_years: number | null
          cancellation_requested_at: string | null
          created_at: string
          display_name: string
          drinks_alcohol: boolean
          drinks_soft: boolean
          eats: boolean
          event_id: string
          id: string
          is_organizer: boolean
          keep_cost: boolean
          kind: string
          parent_id: string | null
          phone_digits: string | null
          request_id: string | null
          source: string
          status: string
          updated_at: string
          weight_bps: number
        }
        ComputedFields: never
        Insert: {
          age_years?: number | null
          cancellation_requested_at?: string | null
          created_at?: string
          display_name: string
          drinks_alcohol?: boolean
          drinks_soft?: boolean
          eats?: boolean
          event_id: string
          id?: string
          is_organizer?: boolean
          keep_cost?: boolean
          kind?: string
          parent_id?: string | null
          phone_digits?: string | null
          request_id?: string | null
          source: string
          status?: string
          updated_at?: string
          weight_bps?: number
        }
        Update: {
          age_years?: number | null
          cancellation_requested_at?: string | null
          created_at?: string
          display_name?: string
          drinks_alcohol?: boolean
          drinks_soft?: boolean
          eats?: boolean
          event_id?: string
          id?: string
          is_organizer?: boolean
          keep_cost?: boolean
          kind?: string
          parent_id?: string | null
          phone_digits?: string | null
          request_id?: string | null
          source?: string
          status?: string
          updated_at?: string
          weight_bps?: number
        }
        Relationships: [
          {
            foreignKeyName: "event_participants_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_participants_event_id_parent_id_fkey"
            columns: ["event_id", "parent_id"]
            isOneToOne: false
            referencedRelation: "event_participants"
            referencedColumns: ["event_id", "id"]
          },
        ]
      }
      event_staff: {
        Row: {
          active: boolean
          created_at: string
          event_id: string
          role: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          event_id: string
          role: string
          user_id: string
        }
        Update: {
          active?: boolean
          created_at?: string
          event_id?: string
          role?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_staff_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      event_tasks: {
        Row: {
          assignee_id: string | null
          category: string
          claimed_cents: number | null
          created_at: string
          description: string
          event_id: string
          expense_id: string | null
          guest_note: string
          id: string
          name: string
          receipt_document_id: string | null
          review_note: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          assignee_id?: string | null
          category?: string
          claimed_cents?: number | null
          created_at?: string
          description?: string
          event_id: string
          expense_id?: string | null
          guest_note?: string
          id?: string
          name: string
          receipt_document_id?: string | null
          review_note?: string
          status?: string
          updated_at?: string
        }
        Update: {
          assignee_id?: string | null
          category?: string
          claimed_cents?: number | null
          created_at?: string
          description?: string
          event_id?: string
          expense_id?: string | null
          guest_note?: string
          id?: string
          name?: string
          receipt_document_id?: string | null
          review_note?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_tasks_event_id_assignee_id_fkey"
            columns: ["event_id", "assignee_id"]
            isOneToOne: false
            referencedRelation: "event_participants"
            referencedColumns: ["event_id", "id"]
          },
          {
            foreignKeyName: "event_tasks_event_id_expense_id_fkey"
            columns: ["event_id", "expense_id"]
            isOneToOne: false
            referencedRelation: "expenses"
            referencedColumns: ["event_id", "id"]
          },
          {
            foreignKeyName: "event_tasks_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_tasks_event_id_receipt_document_id_fkey"
            columns: ["event_id", "receipt_document_id"]
            isOneToOne: false
            referencedRelation: "event_documents"
            referencedColumns: ["event_id", "id"]
          },
        ]
      }
      events: {
        Row: {
          actual_ended_at: string | null
          address: string
          advance_cents: number
          allow_companions: boolean
          allow_waitlist: boolean
          cancel_retain_costs: boolean
          category: string
          closed_at: string | null
          completed_at: string | null
          cover_document_id: string | null
          cover_preset: string
          created_at: string
          current_version: number | null
          description: string
          ends_at: string | null
          estimated_cents: number | null
          fixed_alcohol_cents: number
          fixed_food_cents: number
          fixed_general_cents: number
          fixed_soft_cents: number
          free_age: number
          half_age: number
          id: string
          latitude: number | null
          longitude: number | null
          max_participants: number | null
          owner_id: string
          payment_deadline: string | null
          place_name: string
          poll_closed: boolean
          rate_mode: string
          rsvp_deadline: string | null
          rsvp_stopped: boolean
          show_cost_estimate: boolean
          starts_at: string | null
          status: string
          timezone: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          actual_ended_at?: string | null
          address?: string
          advance_cents?: number
          allow_companions?: boolean
          allow_waitlist?: boolean
          cancel_retain_costs?: boolean
          category?: string
          closed_at?: string | null
          completed_at?: string | null
          cover_document_id?: string | null
          cover_preset?: string
          created_at?: string
          current_version?: number | null
          description?: string
          ends_at?: string | null
          estimated_cents?: number | null
          fixed_alcohol_cents?: number
          fixed_food_cents?: number
          fixed_general_cents?: number
          fixed_soft_cents?: number
          free_age?: number
          half_age?: number
          id?: string
          latitude?: number | null
          longitude?: number | null
          max_participants?: number | null
          owner_id: string
          payment_deadline?: string | null
          place_name?: string
          poll_closed?: boolean
          rate_mode?: string
          rsvp_deadline?: string | null
          rsvp_stopped?: boolean
          show_cost_estimate?: boolean
          starts_at?: string | null
          status?: string
          timezone?: string
          title: string
          updated_at?: string
        }
        Update: {
          actual_ended_at?: string | null
          address?: string
          advance_cents?: number
          allow_companions?: boolean
          allow_waitlist?: boolean
          cancel_retain_costs?: boolean
          category?: string
          closed_at?: string | null
          completed_at?: string | null
          cover_document_id?: string | null
          cover_preset?: string
          created_at?: string
          current_version?: number | null
          description?: string
          ends_at?: string | null
          estimated_cents?: number | null
          fixed_alcohol_cents?: number
          fixed_food_cents?: number
          fixed_general_cents?: number
          fixed_soft_cents?: number
          free_age?: number
          half_age?: number
          id?: string
          latitude?: number | null
          longitude?: number | null
          max_participants?: number | null
          owner_id?: string
          payment_deadline?: string | null
          place_name?: string
          poll_closed?: boolean
          rate_mode?: string
          rsvp_deadline?: string | null
          rsvp_stopped?: boolean
          show_cost_estimate?: boolean
          starts_at?: string | null
          status?: string
          timezone?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_cover_fk"
            columns: ["id", "cover_document_id"]
            isOneToOne: false
            referencedRelation: "event_documents"
            referencedColumns: ["event_id", "id"]
          },
          {
            foreignKeyName: "event_version_fk"
            columns: ["id", "current_version"]
            isOneToOne: false
            referencedRelation: "settlement_versions"
            referencedColumns: ["event_id", "version"]
          },
        ]
      }
      expense_splits: {
        Row: {
          event_id: string
          expense_id: string
          participant_id: string
        }
        ComputedFields: never
        Insert: {
          event_id: string
          expense_id: string
          participant_id: string
        }
        Update: {
          event_id?: string
          expense_id?: string
          participant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "expense_splits_event_id_expense_id_fkey"
            columns: ["event_id", "expense_id"]
            isOneToOne: false
            referencedRelation: "expenses"
            referencedColumns: ["event_id", "id"]
          },
          {
            foreignKeyName: "expense_splits_event_id_participant_id_fkey"
            columns: ["event_id", "participant_id"]
            isOneToOne: false
            referencedRelation: "event_participants"
            referencedColumns: ["event_id", "id"]
          },
        ]
      }
      expenses: {
        Row: {
          allocation_rule: string
          amount_cents: number
          category: string
          created_at: string
          created_by: string
          document_id: string | null
          event_id: string
          id: string
          invoice_item_id: string | null
          kind: string
          name: string
          note: string
          payer_id: string | null
          payer_name: string
          purchased_at: string | null
          refund_of: string | null
          replaces_expense_id: string | null
          split_mode: string
          voided_at: string | null
        }
        ComputedFields: never
        Insert: {
          allocation_rule?: string
          amount_cents: number
          category: string
          created_at?: string
          created_by: string
          document_id?: string | null
          event_id: string
          id?: string
          invoice_item_id?: string | null
          kind?: string
          name: string
          note?: string
          payer_id?: string | null
          payer_name: string
          purchased_at?: string | null
          refund_of?: string | null
          replaces_expense_id?: string | null
          split_mode?: string
          voided_at?: string | null
        }
        Update: {
          allocation_rule?: string
          amount_cents?: number
          category?: string
          created_at?: string
          created_by?: string
          document_id?: string | null
          event_id?: string
          id?: string
          invoice_item_id?: string | null
          kind?: string
          name?: string
          note?: string
          payer_id?: string | null
          payer_name?: string
          purchased_at?: string | null
          refund_of?: string | null
          replaces_expense_id?: string | null
          split_mode?: string
          voided_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "expense_refund_fk"
            columns: ["event_id", "refund_of"]
            isOneToOne: false
            referencedRelation: "expenses"
            referencedColumns: ["event_id", "id"]
          },
          {
            foreignKeyName: "expenses_event_id_document_id_fkey"
            columns: ["event_id", "document_id"]
            isOneToOne: false
            referencedRelation: "event_documents"
            referencedColumns: ["event_id", "id"]
          },
          {
            foreignKeyName: "expenses_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "expenses_event_id_invoice_item_id_fkey"
            columns: ["event_id", "invoice_item_id"]
            isOneToOne: false
            referencedRelation: "invoice_items"
            referencedColumns: ["event_id", "id"]
          },
          {
            foreignKeyName: "expenses_event_id_payer_id_fkey"
            columns: ["event_id", "payer_id"]
            isOneToOne: false
            referencedRelation: "event_participants"
            referencedColumns: ["event_id", "id"]
          },
          {
            foreignKeyName: "expenses_event_id_replaces_expense_id_fkey"
            columns: ["event_id", "replaces_expense_id"]
            isOneToOne: false
            referencedRelation: "expenses"
            referencedColumns: ["event_id", "id"]
          },
        ]
      }
      friend_group_contacts: {
        Row: {
          display_name: string
          group_id: string
          id: string
          phone_digits: string
        }
        ComputedFields: never
        Insert: {
          display_name: string
          group_id: string
          id?: string
          phone_digits: string
        }
        Update: {
          display_name?: string
          group_id?: string
          id?: string
          phone_digits?: string
        }
        Relationships: [
          {
            foreignKeyName: "friend_group_contacts_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "friend_groups"
            referencedColumns: ["id"]
          },
        ]
      }
      friend_groups: {
        Row: {
          created_at: string
          id: string
          name: string
          owner_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
          owner_id: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          owner_id?: string
        }
        Relationships: []
      }
      invoice_items: {
        Row: {
          allocation_rule: string
          amount_cents: number
          category: string
          discount_cents: number
          event_id: string
          id: string
          included: boolean
          invoice_id: string
          linked_expense_id: string | null
          name: string
          position: number
          quantity: number | null
          unit_price_cents: number | null
        }
        ComputedFields: never
        Insert: {
          allocation_rule?: string
          amount_cents: number
          category: string
          discount_cents?: number
          event_id: string
          id?: string
          included?: boolean
          invoice_id: string
          linked_expense_id?: string | null
          name: string
          position: number
          quantity?: number | null
          unit_price_cents?: number | null
        }
        Update: {
          allocation_rule?: string
          amount_cents?: number
          category?: string
          discount_cents?: number
          event_id?: string
          id?: string
          included?: boolean
          invoice_id?: string
          linked_expense_id?: string | null
          name?: string
          position?: number
          quantity?: number | null
          unit_price_cents?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "invoice_items_event_id_invoice_id_fkey"
            columns: ["event_id", "invoice_id"]
            isOneToOne: false
            referencedRelation: "invoices"
            referencedColumns: ["event_id", "id"]
          },
          {
            foreignKeyName: "linked_invoice_expense_fk"
            columns: ["event_id", "linked_expense_id"]
            isOneToOne: false
            referencedRelation: "expenses"
            referencedColumns: ["event_id", "id"]
          },
        ]
      }
      invoices: {
        Row: {
          created_at: string
          declared_total_cents: number | null
          document_id: string | null
          event_id: string
          extraction: NonNullable<Json>
          extraction_mode: string
          fiscal_key: string | null
          id: string
          merchant: string | null
          purchased_at: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          declared_total_cents?: number | null
          document_id?: string | null
          event_id: string
          extraction?: NonNullable<Json>
          extraction_mode?: string
          fiscal_key?: string | null
          id?: string
          merchant?: string | null
          purchased_at?: string | null
          status?: string
        }
        Update: {
          created_at?: string
          declared_total_cents?: number | null
          document_id?: string | null
          event_id?: string
          extraction?: NonNullable<Json>
          extraction_mode?: string
          fiscal_key?: string | null
          id?: string
          merchant?: string | null
          purchased_at?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "invoices_event_id_document_id_fkey"
            columns: ["event_id", "document_id"]
            isOneToOne: true
            referencedRelation: "event_documents"
            referencedColumns: ["event_id", "id"]
          },
          {
            foreignKeyName: "invoices_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      payment_allocations: {
        Row: {
          amount_cents: number
          event_id: string
          participant_id: string
          payment_id: string
        }
        ComputedFields: never
        Insert: {
          amount_cents: number
          event_id: string
          participant_id: string
          payment_id: string
        }
        Update: {
          amount_cents?: number
          event_id?: string
          participant_id?: string
          payment_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "payment_allocations_event_id_participant_id_fkey"
            columns: ["event_id", "participant_id"]
            isOneToOne: false
            referencedRelation: "event_participants"
            referencedColumns: ["event_id", "id"]
          },
          {
            foreignKeyName: "payment_allocations_event_id_payment_id_fkey"
            columns: ["event_id", "payment_id"]
            isOneToOne: false
            referencedRelation: "payments"
            referencedColumns: ["event_id", "id"]
          },
        ]
      }
      payments: {
        Row: {
          claimed_cents: number
          confirmed_by: string | null
          confirmed_cents: number
          created_at: string
          event_id: string
          guest_note: string
          id: string
          is_group: boolean
          method: string
          participant_id: string
          proof_document_id: string | null
          request_id: string
          review_note: string
          reviewed_as_receiver: boolean
          reviewed_at: string | null
          settlement_version: number | null
          status: string
        }
        ComputedFields: never
        Insert: {
          claimed_cents: number
          confirmed_by?: string | null
          confirmed_cents?: number
          created_at?: string
          event_id: string
          guest_note?: string
          id?: string
          is_group?: boolean
          method?: string
          participant_id: string
          proof_document_id?: string | null
          request_id?: string
          review_note?: string
          reviewed_as_receiver?: boolean
          reviewed_at?: string | null
          settlement_version?: number | null
          status?: string
        }
        Update: {
          claimed_cents?: number
          confirmed_by?: string | null
          confirmed_cents?: number
          created_at?: string
          event_id?: string
          guest_note?: string
          id?: string
          is_group?: boolean
          method?: string
          participant_id?: string
          proof_document_id?: string | null
          request_id?: string
          review_note?: string
          reviewed_as_receiver?: boolean
          reviewed_at?: string | null
          settlement_version?: number | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "payments_event_id_participant_id_fkey"
            columns: ["event_id", "participant_id"]
            isOneToOne: false
            referencedRelation: "event_participants"
            referencedColumns: ["event_id", "id"]
          },
          {
            foreignKeyName: "payments_event_id_proof_document_id_fkey"
            columns: ["event_id", "proof_document_id"]
            isOneToOne: false
            referencedRelation: "event_documents"
            referencedColumns: ["event_id", "id"]
          },
          {
            foreignKeyName: "payments_event_id_settlement_version_fkey"
            columns: ["event_id", "settlement_version"]
            isOneToOne: false
            referencedRelation: "settlement_versions"
            referencedColumns: ["event_id", "version"]
          },
        ]
      }
      profiles: {
        Row: {
          city: string
          created_at: string
          full_name: string
          id: string
          phone_digits: string
          timezone: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          city: string
          created_at?: string
          full_name: string
          id: string
          phone_digits: string
          timezone?: string
          updated_at?: string
        }
        Update: {
          city?: string
          created_at?: string
          full_name?: string
          id?: string
          phone_digits?: string
          timezone?: string
          updated_at?: string
        }
        Relationships: []
      }
      settlement_lines: {
        Row: {
          advanced_cents: number
          age_years: number | null
          alcohol_cents: number
          consumption: NonNullable<Json>
          credit_cents: number | null
          display_name: string
          due_cents: number | null
          event_id: string
          food_cents: number
          general_cents: number
          participant_id: string
          share_cents: number
          soft_cents: number
          version: number
          weight_bps: number
        }
        ComputedFields: never
        Insert: {
          advanced_cents: number
          age_years?: number | null
          alcohol_cents?: number
          consumption?: NonNullable<Json>
          credit_cents?: never
          display_name: string
          due_cents?: never
          event_id: string
          food_cents?: number
          general_cents?: number
          participant_id: string
          share_cents: number
          soft_cents?: number
          version: number
          weight_bps: number
        }
        Update: {
          advanced_cents?: number
          age_years?: number | null
          alcohol_cents?: number
          consumption?: NonNullable<Json>
          credit_cents?: never
          display_name?: string
          due_cents?: never
          event_id?: string
          food_cents?: number
          general_cents?: number
          participant_id?: string
          share_cents?: number
          soft_cents?: number
          version?: number
          weight_bps?: number
        }
        Relationships: [
          {
            foreignKeyName: "settlement_lines_event_id_participant_id_fkey"
            columns: ["event_id", "participant_id"]
            isOneToOne: false
            referencedRelation: "event_participants"
            referencedColumns: ["event_id", "id"]
          },
          {
            foreignKeyName: "settlement_lines_event_id_version_fkey"
            columns: ["event_id", "version"]
            isOneToOne: false
            referencedRelation: "settlement_versions"
            referencedColumns: ["event_id", "version"]
          },
        ]
      }
      settlement_versions: {
        Row: {
          created_at: string
          created_by: string
          event_id: string
          reason: string
          total_cents: number
          version: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by: string
          event_id: string
          reason: string
          total_cents: number
          version: number
        }
        Update: {
          created_at?: string
          created_by?: string
          event_id?: string
          reason?: string
          total_cents?: number
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "settlement_versions_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      shopping_items: {
        Row: {
          allocation_rule: string
          assigned_participant_id: string | null
          category: string
          checked: boolean
          created_at: string
          estimated_cents: number | null
          event_id: string
          expense_id: string | null
          id: string
          name: string
          quantity: string
        }
        ComputedFields: never
        Insert: {
          allocation_rule?: string
          assigned_participant_id?: string | null
          category?: string
          checked?: boolean
          created_at?: string
          estimated_cents?: number | null
          event_id: string
          expense_id?: string | null
          id?: string
          name: string
          quantity?: string
        }
        Update: {
          allocation_rule?: string
          assigned_participant_id?: string | null
          category?: string
          checked?: boolean
          created_at?: string
          estimated_cents?: number | null
          event_id?: string
          expense_id?: string | null
          id?: string
          name?: string
          quantity?: string
        }
        Relationships: [
          {
            foreignKeyName: "shopping_expense_fk"
            columns: ["event_id", "expense_id"]
            isOneToOne: false
            referencedRelation: "expenses"
            referencedColumns: ["event_id", "id"]
          },
          {
            foreignKeyName: "shopping_items_event_id_assigned_participant_id_fkey"
            columns: ["event_id", "assigned_participant_id"]
            isOneToOne: false
            referencedRelation: "event_participants"
            referencedColumns: ["event_id", "id"]
          },
          {
            foreignKeyName: "shopping_items_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      add_date_option: {
        Args: { p_at: string; p_event: string }
        Returns: string
      }
      add_expense: {
        Args: {
          p_adjust_reason?: string
          p_amount: number
          p_category: string
          p_doc?: string
          p_event: string
          p_kind?: string
          p_name: string
          p_note?: string
          p_payer?: string
          p_payer_name?: string
          p_replace?: string
          p_splits?: string[]
        }
        Returns: string
      }
      add_expense_v2: {
        Args: {
          p_amount: number
          p_category: string
          p_doc?: string
          p_event: string
          p_name: string
          p_note?: string
          p_payer?: string
          p_reason?: string
          p_rule?: string
          p_targets?: string[]
        }
        Returns: string
      }
      cancel_event_v2: {
        Args: { p_event: string; p_reason: string; p_retain: boolean }
        Returns: undefined
      }
      choose_event_date: {
        Args: { p_event: string; p_option: string }
        Returns: undefined
      }
      close_rate: { Args: { p_event: string }; Returns: number }
      complete_event: { Args: { p_event: string }; Returns: undefined }
      create_event: {
        Args: {
          p_category?: string
          p_pix?: string
          p_place?: string
          p_receiver_name?: string
          p_starts_at?: string
          p_status?: string
          p_title: string
        }
        Returns: string
      }
      delete_plan_item: {
        Args: { p_event: string; p_id: string; p_type: string }
        Returns: undefined
      }
      end_meeting: { Args: { p_event: string }; Returns: undefined }
      import_invoice: {
        Args: {
          p_adjust_reason?: string
          p_declared_total?: number
          p_document?: string
          p_event: string
          p_fiscal_key?: string
          p_items: Json
          p_merchant?: string
          p_mode?: string
          p_payer?: string
          p_payer_name?: string
        }
        Returns: string
      }
      import_invoice_v2: {
        Args: {
          p_declared_total?: number
          p_document?: string
          p_event: string
          p_fiscal_key?: string
          p_items: Json
          p_merchant?: string
          p_mode?: string
          p_payer?: string
          p_reason?: string
        }
        Returns: string
      }
      issue_guest_access: {
        Args: { p_event: string; p_participant: string }
        Returns: string
      }
      issue_receiver_access: { Args: { p_event: string }; Returns: string }
      link_shopping_expense: {
        Args: { p_event: string; p_expense: string; p_item: string }
        Returns: undefined
      }
      organizer_balances: {
        Args: { p_event: string }
        Returns: {
          balance_cents: number
          display_name: string
          participant_id: string
        }[]
      }
      preview_settlement: {
        Args: { p_event: string }
        Returns: {
          advanced_cents: number
          display_name: string
          participant_id: string
          share_cents: number
          weight_bps: number
        }[]
      }
      preview_settlement_v2: {
        Args: { p_event: string }
        Returns: {
          advanced_cents: number
          alcohol_cents: number
          display_name: string
          food_cents: number
          general_cents: number
          participant_id: string
          share_cents: number
          soft_cents: number
          weight_bps: number
        }[]
      }
      promote_waitlist: {
        Args: { p_event: string; p_root: string }
        Returns: undefined
      }
      purchase_shopping_item: {
        Args: {
          p_amount: number
          p_event: string
          p_item: string
          p_payer?: string
          p_reason?: string
        }
        Returns: string
      }
      record_credit_transfer: {
        Args: {
          p_amount: number
          p_event: string
          p_note: string
          p_participant: string
        }
        Returns: string
      }
      record_group_payment: {
        Args: {
          p_amount: number
          p_event: string
          p_method: string
          p_note: string
          p_proof?: string
          p_request: string
          p_root: string
        }
        Returns: string
      }
      record_manual_payment: {
        Args: {
          p_amount: number
          p_event: string
          p_method: string
          p_note: string
          p_participant: string
          p_proof?: string
          p_request: string
        }
        Returns: string
      }
      refund_expense: {
        Args: {
          p_amount: number
          p_event: string
          p_expense: string
          p_reason: string
        }
        Returns: string
      }
      review_event_task: {
        Args: {
          p_approve: boolean
          p_event: string
          p_reason?: string
          p_rule?: string
          p_task: string
        }
        Returns: undefined
      }
      review_payment: {
        Args: {
          p_amount?: number
          p_confirm: boolean
          p_event: string
          p_payment: string
          p_reason?: string
        }
        Returns: undefined
      }
      revoke_guest_access: {
        Args: { p_event: string; p_participant: string }
        Returns: undefined
      }
      revoke_receiver_access: { Args: { p_event: string }; Returns: undefined }
      rotate_invite: {
        Args: { p_event: string; p_expires?: string }
        Returns: string
      }
      save_budget_item: {
        Args: {
          p_amount: number
          p_category: string
          p_event: string
          p_id: string
          p_name: string
          p_rule?: string
        }
        Returns: string
      }
      save_event_task: {
        Args: {
          p_assignee?: string
          p_description: string
          p_event: string
          p_id: string
          p_name: string
        }
        Returns: string
      }
      save_friend_group: {
        Args: { p_event: string; p_group?: string; p_name: string }
        Returns: string
      }
      save_notice: {
        Args: { p_body: string; p_event: string; p_id: string; p_title: string }
        Returns: string
      }
      save_shopping_item: {
        Args: {
          p_amount: number
          p_assignee?: string
          p_category: string
          p_checked?: boolean
          p_event: string
          p_id: string
          p_name: string
          p_quantity: string
          p_rule?: string
        }
        Returns: string
      }
      server_cleanup_rate_limits: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      server_guest_cancel: {
        Args: { p_event: string; p_token: string }
        Returns: undefined
      }
      server_guest_document: {
        Args: { p_document: string; p_event: string; p_token: string }
        Returns: string
      }
      server_guest_get: {
        Args: { p_event: string; p_token: string }
        Returns: Json
      }
      server_guest_upload_context: {
        Args: { p_event: string; p_participant: string; p_token: string }
        Returns: string
      }
      server_public_cover: {
        Args: { p_code: string; p_document: string }
        Returns: string
      }
      server_public_invite: { Args: { p_code: string }; Returns: Json }
      server_rate_limit: {
        Args: {
          p_bucket: string
          p_fingerprint: string
          p_limit?: number
          p_window_seconds?: number
        }
        Returns: boolean
      }
      server_receiver_accept: {
        Args: { p_event: string; p_token: string }
        Returns: undefined
      }
      server_receiver_document: {
        Args: { p_document: string; p_event: string; p_token: string }
        Returns: string
      }
      server_receiver_get: {
        Args: { p_event: string; p_token: string }
        Returns: Json
      }
      server_receiver_review: {
        Args: {
          p_amount?: number
          p_confirm: boolean
          p_event: string
          p_payment: string
          p_reason?: string
          p_token: string
        }
        Returns: undefined
      }
      server_register_document: {
        Args: {
          p_event: string
          p_id: string
          p_kind: string
          p_mime: string
          p_name: string
          p_participant?: string
          p_size: number
          p_user: string
        }
        Returns: string
      }
      server_register_guest_proof: {
        Args: {
          p_event: string
          p_id: string
          p_mime: string
          p_name: string
          p_participant: string
          p_size: number
          p_token: string
        }
        Returns: string
      }
      server_register_task_receipt: {
        Args: {
          p_event: string
          p_id: string
          p_mime: string
          p_name: string
          p_size: number
          p_task: string
          p_token: string
        }
        Returns: string
      }
      server_rsvp: {
        Args: {
          p_adults?: number
          p_children?: number
          p_code: string
          p_name: string
          p_request: string
          p_token: string
        }
        Returns: Json
      }
      server_rsvp_v2: {
        Args: {
          p_code: string
          p_companions?: Json
          p_consumption: Json
          p_name: string
          p_phone: string
          p_request: string
          p_token: string
        }
        Returns: Json
      }
      server_submit_group_payment: {
        Args: {
          p_amount: number
          p_event: string
          p_note?: string
          p_proof?: string
          p_request: string
          p_token: string
        }
        Returns: string
      }
      server_submit_payment: {
        Args: {
          p_amount: number
          p_event: string
          p_note?: string
          p_participant: string
          p_proof?: string
          p_request: string
          p_token: string
        }
        Returns: string
      }
      server_submit_task: {
        Args: {
          p_amount: number
          p_category: string
          p_event: string
          p_note: string
          p_proof?: string
          p_task: string
          p_token: string
        }
        Returns: undefined
      }
      server_task_upload_context: {
        Args: { p_event: string; p_task: string; p_token: string }
        Returns: string
      }
      server_vote_date: {
        Args: { p_event: string; p_option: string; p_token: string }
        Returns: undefined
      }
      set_coorganizer: {
        Args: { p_active: boolean; p_event: string; p_user: string }
        Returns: undefined
      }
      set_event_status: {
        Args: { p_event: string; p_status: string }
        Returns: undefined
      }
      set_receiver: {
        Args: {
          p_city?: string
          p_event: string
          p_kind?: string
          p_name: string
          p_pix: string
        }
        Returns: undefined
      }
      update_event: {
        Args: { p_event: string; p_patch: Json }
        Returns: undefined
      }
      update_event_rules: {
        Args: { p_event: string; p_host?: Json; p_rules: Json }
        Returns: undefined
      }
      upsert_participant: {
        Args: {
          p_event: string
          p_id?: string
          p_kind?: string
          p_name: string
          p_parent?: string
          p_status?: string
          p_weight?: number
        }
        Returns: string
      }
      upsert_participant_v2: {
        Args: { p_data: Json; p_event: string; p_id: string; p_reason?: string }
        Returns: string
      }
      void_expense: {
        Args: { p_event: string; p_expense: string; p_reason: string }
        Returns: undefined
      }
    }
    Enums: {
      [_ in never]: never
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
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {},
  },
} as const

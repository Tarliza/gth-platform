// Public schema only. Regenerate with the Supabase CLI after local migration verification.
type Timestamps = { created_at: string; updated_at: string }
type Status = 'pending' | 'active' | 'suspended' | 'closed'
type Theme = 'system' | 'light' | 'dark'
type ProfileRelationship<Name extends string, OneToOne extends boolean> = [
  {
    foreignKeyName: Name
    columns: ['user_id']
    isOneToOne: OneToOne
    referencedRelation: 'customer_profiles'
    referencedColumns: ['user_id']
  },
]

export type Database = {
  public: {
    Tables: {
      customer_profiles: {
        Row: Timestamps & {
          user_id: string
          display_name: string | null
          full_name: string | null
          id_number: string | null
          country: string | null
          cellphone_number: string | null
        }
        Insert: Partial<Timestamps> & {
          user_id: string
          display_name?: string | null
          full_name?: string | null
          id_number?: string | null
          country?: string | null
          cellphone_number?: string | null
        }
        Update: {
          display_name?: string | null
          full_name?: string | null
          id_number?: string | null
          country?: string | null
          cellphone_number?: string | null
        }
        Relationships: []
      }
      customer_account_status: {
        Row: Timestamps & { user_id: string; status: Status }
        Insert: Partial<Timestamps> & { user_id: string; status?: Status }
        Update: { status?: Status }
        Relationships: ProfileRelationship<
          'customer_account_status_user_id_fkey',
          true
        >
      }
      user_preferences: {
        Row: Timestamps & { user_id: string; theme: Theme }
        Insert: Partial<Timestamps> & { user_id: string; theme?: Theme }
        Update: { theme?: Theme }
        Relationships: ProfileRelationship<
          'user_preferences_user_id_fkey',
          true
        >
      }
      policy_acceptances: {
        Row: {
          user_id: string
          policy_code: string
          policy_version: string
          accepted_at: string
        }
        Insert: {
          user_id: string
          policy_code: string
          policy_version: string
          accepted_at?: string
        }
        Update: never
        Relationships: ProfileRelationship<
          'policy_acceptances_user_id_fkey',
          false
        >
      }
      withdrawal_callback_requests: {
        Row: {
          id: string
          user_id: string
          full_name: string
          email: string
          amount_zar: number | null
          note: string | null
          status: 'pending' | 'in_review' | 'resolved' | 'cancelled'
          created_at: string
        }
        Insert: {
          user_id?: string
          full_name: string
          email: string
          amount_zar?: number | null
          note?: string | null
          status?: 'pending' | 'in_review' | 'resolved' | 'cancelled'
          created_at?: string
        }
        Update: { status?: 'pending' | 'in_review' | 'resolved' | 'cancelled' }
        Relationships: []
      }
      support_tickets: {
        Row: {
          id: string
          email: string
          message: string
          source: string
          status: 'open' | 'in_progress' | 'resolved' | 'closed'
          admin_notes: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          email: string
          message: string
          source?: string
          status?: 'open' | 'in_progress' | 'resolved' | 'closed'
          admin_notes?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          status?: 'open' | 'in_progress' | 'resolved' | 'closed'
          admin_notes?: string | null
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: Record<never, never>
    Functions: {
      current_user_role: {
        Args: Record<string, never>
        Returns: string | null
      }
      provision_my_account: {
        Args: {
          display_name?: string | null
          full_name?: string | null
          id_number?: string | null
          country?: string | null
          cellphone_number?: string | null
        }
        Returns: undefined
      }
      is_current_user_administrator: {
        Args: Record<string, never>
        Returns: boolean
      }
      admin_list_customers: {
        Args: Record<string, never>
        Returns: Array<{
          user_id: string
          display_name: string | null
          status: string
          created_at: string
          updated_at: string
        }>
      }
      admin_set_account_status: {
        Args: { target_user_id: string; next_status: string }
        Returns: Database['public']['Tables']['customer_account_status']['Row']
      }
      admin_list_audit_events: {
        Args: { limit_count?: number }
        Returns: Array<{
          id: string
          actor_user_id: string | null
          subject_user_id: string | null
          action: string
          occurred_at: string
        }>
      }
    }
    Enums: Record<never, never>
    CompositeTypes: Record<never, never>
  }
}

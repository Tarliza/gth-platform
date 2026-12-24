// Public schema only. Regenerate with the Supabase CLI after local migration verification.
type Timestamps = { created_at: string; updated_at: string }
type Status = 'active' | 'suspended' | 'closed'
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
        Row: Timestamps & {
          user_id: string
          theme: Theme
          preferred_currency: 'ZAR' | 'USD'
        }
        Insert: Partial<Timestamps> & {
          user_id: string
          theme?: Theme
          preferred_currency?: 'ZAR' | 'USD'
        }
        Update: { theme?: Theme; preferred_currency?: 'ZAR' | 'USD' }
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
          subject: string
          source: string
          user_id: string | null
          channel: 'ticket' | 'chat'
          status: 'open' | 'in_progress' | 'resolved' | 'closed'
          admin_notes: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          email: string
          message: string
          subject?: string
          source?: string
          user_id?: string | null
          channel?: 'ticket' | 'chat'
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
      platform_settings: {
        Row: {
          key: string
          value: Record<string, unknown>
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          key: string
          value: Record<string, unknown>
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          value?: Record<string, unknown>
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      financial_accounts: {
        Row: {
          user_id: string
          available_balance_zar: number
          created_at: string
          updated_at: string
        }
        Insert: {
          user_id: string
          available_balance_zar?: number
          created_at?: string
          updated_at?: string
        }
        Update: { available_balance_zar?: number; updated_at?: string }
        Relationships: []
      }
      ledger_entries: {
        Row: {
          id: string
          user_id: string
          transfer_id: string | null
          entry_type: string
          amount_zar: number
          balance_delta_zar: number
          created_at: string
          metadata: Record<string, unknown>
        }
        Insert: Partial<
          Database['public']['Tables']['ledger_entries']['Row']
        > & {
          user_id: string
          entry_type: string
          amount_zar: number
          balance_delta_zar: number
        }
        Update: never
        Relationships: []
      }
      transfer_requests: {
        Row: {
          id: string
          user_id: string
          transfer_type: 'DEPOSIT' | 'WITHDRAWAL'
          status: 'PENDING' | 'APPROVED' | 'REJECTED'
          amount_zar: number
          reference_code: string
          reference_used: string
          note: string | null
          pop_path: string | null
          withdrawal_bank_name: string | null
          withdrawal_account_holder: string | null
          withdrawal_account_number: string | null
          withdrawal_branch_code: string | null
          withdrawal_account_type: string | null
          rejection_reason: string | null
          reviewed_by: string | null
          reviewed_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: Partial<
          Database['public']['Tables']['transfer_requests']['Row']
        > & {
          user_id: string
          transfer_type: 'DEPOSIT' | 'WITHDRAWAL'
          amount_zar: number
          reference_code: string
          reference_used: string
        }
        Update: Partial<
          Database['public']['Tables']['transfer_requests']['Row']
        >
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
      admin_list_finance_balances: {
        Args: Record<string, never>
        Returns: Array<{
          user_id: string
          user_email: string | null
          user_name: string | null
          account_status: string | null
          available_balance_zar: number
          updated_at: string
        }>
      }
      get_eft_bank_details: {
        Args: Record<string, never>
        Returns: Record<string, unknown> | null
      }
      create_deposit_request: {
        Args: {
          request_amount: number
          request_reference: string
          request_note?: string | null
          request_pop_path?: string | null
        }
        Returns: Database['public']['Tables']['transfer_requests']['Row']
      }
      create_withdrawal_request: {
        Args: {
          request_amount: number
          request_bank_name: string
          request_account_holder: string
          request_account_number: string
          request_branch_code: string
          request_account_type: string
          request_note?: string | null
        }
        Returns: Database['public']['Tables']['transfer_requests']['Row']
      }
      list_my_transfer_requests: {
        Args: Record<string, never>
        Returns: Database['public']['Tables']['transfer_requests']['Row'][]
      }
      get_my_available_balance: { Args: Record<string, never>; Returns: number }
      admin_list_transfer_requests: {
        Args: { request_type?: string | null; request_status?: string | null }
        Returns: Array<
          Database['public']['Tables']['transfer_requests']['Row'] & {
            user_email: string | null
            user_name: string | null
          }
        >
      }
      admin_review_transfer: {
        Args: {
          request_id: string
          next_status: string
          reason?: string | null
        }
        Returns: Database['public']['Tables']['transfer_requests']['Row']
      }
      admin_update_eft_bank_details: {
        Args: { details: Record<string, unknown> }
        Returns: Record<string, unknown>
      }
    }
    Enums: Record<never, never>
    CompositeTypes: Record<never, never>
  }
}

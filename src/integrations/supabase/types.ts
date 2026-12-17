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
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      activity_reactions: {
        Row: {
          activity_id: string
          created_at: string
          emoji: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          activity_id: string
          created_at?: string
          emoji: string
          id?: string
          user_id: string
        }
        Update: {
          activity_id?: string
          created_at?: string
          emoji?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "activity_reactions_activity_id_fkey"
            columns: ["activity_id"]
            isOneToOne: false
            referencedRelation: "friend_activities"
            referencedColumns: ["id"]
          },
        ]
      }
      attachments: {
        Row: {
          duration_ms: number | null
          height: number | null
          id: string
          kind: Database["public"]["Enums"]["attachment_kind"]
          message_id: string
          url: string
          width: number | null
        }
        ComputedFields: never
        Insert: {
          duration_ms?: number | null
          height?: number | null
          id?: string
          kind: Database["public"]["Enums"]["attachment_kind"]
          message_id: string
          url: string
          width?: number | null
        }
        Update: {
          duration_ms?: number | null
          height?: number | null
          id?: string
          kind?: Database["public"]["Enums"]["attachment_kind"]
          message_id?: string
          url?: string
          width?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "attachments_message_id_fkey"
            columns: ["message_id"]
            isOneToOne: false
            referencedRelation: "messages"
            referencedColumns: ["id"]
          },
        ]
      }
      bible_verses: {
        Row: {
          book: string
          chapter: number
          created_at: string
          id: string
          translation: string
          updated_at: string
          verse_number: number
          verse_text: string
        }
        ComputedFields: never
        Insert: {
          book: string
          chapter: number
          created_at?: string
          id?: string
          translation?: string
          updated_at?: string
          verse_number: number
          verse_text: string
        }
        Update: {
          book?: string
          chapter?: number
          created_at?: string
          id?: string
          translation?: string
          updated_at?: string
          verse_number?: number
          verse_text?: string
        }
        Relationships: []
      }
      blocks: {
        Row: {
          blocked_id: string
          blocker_id: string
          created_at: string
          id: string
        }
        ComputedFields: never
        Insert: {
          blocked_id: string
          blocker_id: string
          created_at?: string
          id?: string
        }
        Update: {
          blocked_id?: string
          blocker_id?: string
          created_at?: string
          id?: string
        }
        Relationships: []
      }
      calendar_reminders: {
        Row: {
          created_at: string
          event_date: string
          id: string
          notes: string
          remind_at: string
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event_date: string
          id?: string
          notes?: string
          remind_at: string
          title: string
          user_id: string
        }
        Update: {
          created_at?: string
          event_date?: string
          id?: string
          notes?: string
          remind_at?: string
          title?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "calendar_reminders_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      completed_chapters: {
        Row: {
          book_key: string
          chapter: number
          completed_at: string
          created_at: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          book_key: string
          chapter: number
          completed_at?: string
          created_at?: string
          id?: string
          user_id: string
        }
        Update: {
          book_key?: string
          chapter?: number
          completed_at?: string
          created_at?: string
          id?: string
          user_id?: string
        }
        Relationships: []
      }
      conversation_participants: {
        Row: {
          conversation_id: string
          id: string
          joined_at: string
          role: Database["public"]["Enums"]["participant_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          conversation_id: string
          id?: string
          joined_at?: string
          role?: Database["public"]["Enums"]["participant_role"]
          user_id: string
        }
        Update: {
          conversation_id?: string
          id?: string
          joined_at?: string
          role?: Database["public"]["Enums"]["participant_role"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "conversation_participants_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      conversations: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          title: string | null
          type: Database["public"]["Enums"]["conversation_type"]
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          title?: string | null
          type: Database["public"]["Enums"]["conversation_type"]
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          title?: string | null
          type?: Database["public"]["Enums"]["conversation_type"]
        }
        Relationships: []
      }
      daily_verses: {
        Row: {
          active: boolean
          id: string
          reference: string
          sort_order: number
          verse_text: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          id?: string
          reference: string
          sort_order: number
          verse_text: string
        }
        Update: {
          active?: boolean
          id?: string
          reference?: string
          sort_order?: number
          verse_text?: string
        }
        Relationships: []
      }
      donations: {
        Row: {
          amount: number
          checkout_session_id: string | null
          created_at: string
          currency: string
          donated_at: string
          donation_type: string
          friend_notifications_processed_at: string | null
          id: string
          refunded_amount: number
          status: string
          stripe_charge_id: string | null
          stripe_payment_intent_id: string | null
          thank_you_sent_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          checkout_session_id?: string | null
          created_at?: string
          currency?: string
          donated_at?: string
          donation_type?: string
          friend_notifications_processed_at?: string | null
          id?: string
          refunded_amount?: number
          status?: string
          stripe_charge_id?: string | null
          stripe_payment_intent_id?: string | null
          thank_you_sent_at?: string | null
          user_id: string
        }
        Update: {
          amount?: number
          checkout_session_id?: string | null
          created_at?: string
          currency?: string
          donated_at?: string
          donation_type?: string
          friend_notifications_processed_at?: string | null
          id?: string
          refunded_amount?: number
          status?: string
          stripe_charge_id?: string | null
          stripe_payment_intent_id?: string | null
          thank_you_sent_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      fast_calendar: {
        Row: {
          created_at: string
          date: string
          id: string
          is_fast: boolean
          label: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          date: string
          id?: string
          is_fast?: boolean
          label: string
        }
        Update: {
          created_at?: string
          date?: string
          id?: string
          is_fast?: boolean
          label?: string
        }
        Relationships: []
      }
      fasting_reminders: {
        Row: {
          created_at: string
          event_date: string
          event_name: string
          event_tradition: string
          event_type: string
          id: string
          reminder_days_before: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event_date: string
          event_name: string
          event_tradition: string
          event_type: string
          id?: string
          reminder_days_before?: number
          user_id: string
        }
        Update: {
          created_at?: string
          event_date?: string
          event_name?: string
          event_tradition?: string
          event_type?: string
          id?: string
          reminder_days_before?: number
          user_id?: string
        }
        Relationships: []
      }
      friend_activities: {
        Row: {
          activity_data: NonNullable<Json>
          activity_type: string
          created_at: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          activity_data?: NonNullable<Json>
          activity_type: string
          created_at?: string
          id?: string
          user_id: string
        }
        Update: {
          activity_data?: NonNullable<Json>
          activity_type?: string
          created_at?: string
          id?: string
          user_id?: string
        }
        Relationships: []
      }
      friend_donation_notifications: {
        Row: {
          created_at: string
          donation_id: string
          donor_id: string
          donor_name: string
          id: string
          push_sent_at: string | null
          read_at: string | null
          recipient_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          donation_id: string
          donor_id: string
          donor_name: string
          id?: string
          push_sent_at?: string | null
          read_at?: string | null
          recipient_id: string
        }
        Update: {
          created_at?: string
          donation_id?: string
          donor_id?: string
          donor_name?: string
          id?: string
          push_sent_at?: string | null
          read_at?: string | null
          recipient_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "friend_donation_notifications_donation_id_fkey"
            columns: ["donation_id"]
            isOneToOne: false
            referencedRelation: "donations"
            referencedColumns: ["id"]
          },
        ]
      }
      friend_request_notifications: {
        Row: {
          created_at: string
          id: string
          read: boolean
          receiver_id: string
          request_id: string
          sender_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          read?: boolean
          receiver_id: string
          request_id: string
          sender_id: string
        }
        Update: {
          created_at?: string
          id?: string
          read?: boolean
          receiver_id?: string
          request_id?: string
          sender_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "friend_request_notifications_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "friend_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      friend_requests: {
        Row: {
          created_at: string
          id: string
          receiver_id: string
          sender_id: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          receiver_id: string
          sender_id: string
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          receiver_id?: string
          sender_id?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      friends: {
        Row: {
          created_at: string
          friend_id: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          friend_id: string
          id?: string
          user_id: string
        }
        Update: {
          created_at?: string
          friend_id?: string
          id?: string
          user_id?: string
        }
        Relationships: []
      }
      group_activities: {
        Row: {
          activity_data: NonNullable<Json>
          activity_type: string
          created_at: string
          group_id: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          activity_data?: NonNullable<Json>
          activity_type: string
          created_at?: string
          group_id: string
          id?: string
          user_id: string
        }
        Update: {
          activity_data?: NonNullable<Json>
          activity_type?: string
          created_at?: string
          group_id?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "group_activities_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
        ]
      }
      group_invitation_notifications: {
        Row: {
          created_at: string
          id: string
          invitation_id: string
          read: boolean
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          invitation_id: string
          read?: boolean
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          invitation_id?: string
          read?: boolean
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "group_invitation_notifications_invitation_id_fkey"
            columns: ["invitation_id"]
            isOneToOne: false
            referencedRelation: "group_invitations"
            referencedColumns: ["id"]
          },
        ]
      }
      group_invitations: {
        Row: {
          created_at: string
          group_id: string
          id: string
          invitee_id: string
          inviter_id: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          group_id: string
          id?: string
          invitee_id: string
          inviter_id: string
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          group_id?: string
          id?: string
          invitee_id?: string
          inviter_id?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "group_invitations_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
        ]
      }
      group_join_requests: {
        Row: {
          created_at: string
          group_id: string
          id: string
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          group_id: string
          id?: string
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          group_id?: string
          id?: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "group_join_requests_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
        ]
      }
      group_members: {
        Row: {
          group_id: string
          id: string
          joined_at: string
          role: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          group_id: string
          id?: string
          joined_at?: string
          role?: string
          user_id: string
        }
        Update: {
          group_id?: string
          id?: string
          joined_at?: string
          role?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "group_members_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
        ]
      }
      group_monthly_rankings: {
        Row: {
          consecutive_rank_count: number
          created_at: string
          group_id: string
          id: string
          month_date: string
          rank: number | null
          total_points: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          consecutive_rank_count?: number
          created_at?: string
          group_id: string
          id?: string
          month_date: string
          rank?: number | null
          total_points?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          consecutive_rank_count?: number
          created_at?: string
          group_id?: string
          id?: string
          month_date?: string
          rank?: number | null
          total_points?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "group_monthly_rankings_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
        ]
      }
      groups: {
        Row: {
          avatar_url: string | null
          created_at: string
          created_by: string
          description: string | null
          id: string
          is_public: boolean
          name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          created_by: string
          description?: string | null
          id?: string
          is_public?: boolean
          name: string
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          created_by?: string
          description?: string | null
          id?: string
          is_public?: boolean
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
      history_highlights: {
        Row: {
          campaign_id: string
          created_at: string
          highlight_color: string | null
          id: string
          island_id: string
          sentence_index: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          campaign_id: string
          created_at?: string
          highlight_color?: string | null
          id?: string
          island_id: string
          sentence_index: number
          user_id: string
        }
        Update: {
          campaign_id?: string
          created_at?: string
          highlight_color?: string | null
          id?: string
          island_id?: string
          sentence_index?: number
          user_id?: string
        }
        Relationships: []
      }
      journal_entries: {
        Row: {
          attachments: Json | null
          content: string | null
          created_at: string
          folder_id: string | null
          id: string
          pinned: boolean
          pinned_media_type: string | null
          pinned_media_url: string | null
          title: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          attachments?: Json | null
          content?: string | null
          created_at?: string
          folder_id?: string | null
          id?: string
          pinned?: boolean
          pinned_media_type?: string | null
          pinned_media_url?: string | null
          title?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          attachments?: Json | null
          content?: string | null
          created_at?: string
          folder_id?: string | null
          id?: string
          pinned?: boolean
          pinned_media_type?: string | null
          pinned_media_url?: string | null
          title?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "journal_entries_folder_id_fkey"
            columns: ["folder_id"]
            isOneToOne: false
            referencedRelation: "journal_folders"
            referencedColumns: ["id"]
          },
        ]
      }
      journal_folders: {
        Row: {
          created_at: string
          id: string
          is_default: boolean
          name: string
          parent_id: string | null
          sort_order: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_default?: boolean
          name: string
          parent_id?: string | null
          sort_order?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_default?: boolean
          name?: string
          parent_id?: string | null
          sort_order?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "journal_folders_parent_owner_fk"
            columns: ["user_id", "parent_id"]
            isOneToOne: false
            referencedRelation: "journal_folders"
            referencedColumns: ["user_id", "id"]
          },
        ]
      }
      leaderboard_notifications: {
        Row: {
          created_at: string
          id: string
          month_date: string
          passed_by_user_id: string
          push_sent_at: string | null
          read: boolean
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          month_date: string
          passed_by_user_id: string
          push_sent_at?: string | null
          read?: boolean
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          month_date?: string
          passed_by_user_id?: string
          push_sent_at?: string | null
          read?: boolean
          user_id?: string
        }
        Relationships: []
      }
      message_reads: {
        Row: {
          id: string
          message_id: string
          read_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          message_id: string
          read_at?: string
          user_id: string
        }
        Update: {
          id?: string
          message_id?: string
          read_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "message_reads_message_id_fkey"
            columns: ["message_id"]
            isOneToOne: false
            referencedRelation: "messages"
            referencedColumns: ["id"]
          },
        ]
      }
      message_reports: {
        Row: {
          created_at: string
          id: string
          message_id: string
          note: string | null
          reason: Database["public"]["Enums"]["report_reason"]
          reporter_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          message_id: string
          note?: string | null
          reason: Database["public"]["Enums"]["report_reason"]
          reporter_id: string
        }
        Update: {
          created_at?: string
          id?: string
          message_id?: string
          note?: string | null
          reason?: Database["public"]["Enums"]["report_reason"]
          reporter_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "message_reports_message_id_fkey"
            columns: ["message_id"]
            isOneToOne: false
            referencedRelation: "messages"
            referencedColumns: ["id"]
          },
        ]
      }
      messages: {
        Row: {
          body: string | null
          conversation_id: string
          created_at: string
          edited_at: string | null
          id: string
          is_deleted: boolean
          sender_id: string
        }
        ComputedFields: never
        Insert: {
          body?: string | null
          conversation_id: string
          created_at?: string
          edited_at?: string | null
          id?: string
          is_deleted?: boolean
          sender_id: string
        }
        Update: {
          body?: string | null
          conversation_id?: string
          created_at?: string
          edited_at?: string | null
          id?: string
          is_deleted?: boolean
          sender_id?: string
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
      monthly_leaderboard: {
        Row: {
          chapters_completed: number | null
          created_at: string
          history_islands_completed: number | null
          id: string
          month_date: string
          saints_read_count: number | null
          streak_penalty_applied: boolean | null
          total_points: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          chapters_completed?: number | null
          created_at?: string
          history_islands_completed?: number | null
          id?: string
          month_date: string
          saints_read_count?: number | null
          streak_penalty_applied?: boolean | null
          total_points?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          chapters_completed?: number | null
          created_at?: string
          history_islands_completed?: number | null
          id?: string
          month_date?: string
          saints_read_count?: number | null
          streak_penalty_applied?: boolean | null
          total_points?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      monthly_podium_views: {
        Row: {
          id: string
          month_date: string
          user_id: string
          viewed_at: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          month_date: string
          user_id: string
          viewed_at?: string
        }
        Update: {
          id?: string
          month_date?: string
          user_id?: string
          viewed_at?: string
        }
        Relationships: []
      }
      notification_log: {
        Row: {
          id: string
          local_date: string
          sent_at: string
          type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          local_date: string
          sent_at?: string
          type: string
          user_id: string
        }
        Update: {
          id?: string
          local_date?: string
          sent_at?: string
          type?: string
          user_id?: string
        }
        Relationships: []
      }
      orthodox_history_progress: {
        Row: {
          campaign_id: string
          completed: boolean
          completed_at: string | null
          created_at: string
          id: string
          island_id: string
          quiz_score: number | null
          updated_at: string
          user_id: string
          xp_earned: number
        }
        ComputedFields: never
        Insert: {
          campaign_id: string
          completed?: boolean
          completed_at?: string | null
          created_at?: string
          id?: string
          island_id: string
          quiz_score?: number | null
          updated_at?: string
          user_id: string
          xp_earned?: number
        }
        Update: {
          campaign_id?: string
          completed?: boolean
          completed_at?: string | null
          created_at?: string
          id?: string
          island_id?: string
          quiz_score?: number | null
          updated_at?: string
          user_id?: string
          xp_earned?: number
        }
        Relationships: []
      }
      pinned_groups: {
        Row: {
          group_id: string
          id: string
          pinned_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          group_id: string
          id?: string
          pinned_at?: string
          user_id: string
        }
        Update: {
          group_id?: string
          id?: string
          pinned_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "pinned_groups_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
        ]
      }
      pinned_prayers: {
        Row: {
          filter_context: string
          id: string
          pinned_at: string
          prayer_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          filter_context?: string
          id?: string
          pinned_at?: string
          prayer_id: string
          user_id: string
        }
        Update: {
          filter_context?: string
          id?: string
          pinned_at?: string
          prayer_id?: string
          user_id?: string
        }
        Relationships: []
      }
      prayer_highlights: {
        Row: {
          created_at: string
          highlight_color: string
          id: string
          prayer_id: string
          sentence_index: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          highlight_color: string
          id?: string
          prayer_id: string
          sentence_index: number
          user_id: string
        }
        Update: {
          created_at?: string
          highlight_color?: string
          id?: string
          prayer_id?: string
          sentence_index?: number
          user_id?: string
        }
        Relationships: []
      }
      profile_identity_tags: {
        Row: {
          age: number | null
          branch: string | null
          country_code: string | null
          patron_saint_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          age?: number | null
          branch?: string | null
          country_code?: string | null
          patron_saint_id?: string | null
          user_id: string
        }
        Update: {
          age?: number | null
          branch?: string | null
          country_code?: string | null
          patron_saint_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "profile_identity_tags_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          activity_visible: boolean | null
          calendar_oriental_family: string | null
          calendar_system: string
          calendar_tradition: string | null
          created_at: string
          display_name: string | null
          donor_anonymous: boolean
          fasting_notifications_enabled: boolean | null
          fasting_reminder_days: number[] | null
          friends_notifications_enabled: boolean | null
          id: string
          journal_view_mode: string | null
          leaderboard_notifications_enabled: boolean | null
          profile_picture_url: string | null
          reaction_notifications_enabled: boolean | null
          referral_code: string | null
          streak_notifications_enabled: boolean | null
          streak_visible: boolean
          timezone: string | null
          updated_at: string
          username: string | null
          verse_notifications_enabled: boolean
          voice_recording_enabled: boolean | null
          wednesday_notifications_enabled: boolean | null
        }
        ComputedFields: never
        Insert: {
          activity_visible?: boolean | null
          calendar_oriental_family?: string | null
          calendar_system?: string
          calendar_tradition?: string | null
          created_at?: string
          display_name?: string | null
          donor_anonymous?: boolean
          fasting_notifications_enabled?: boolean | null
          fasting_reminder_days?: number[] | null
          friends_notifications_enabled?: boolean | null
          id: string
          journal_view_mode?: string | null
          leaderboard_notifications_enabled?: boolean | null
          profile_picture_url?: string | null
          reaction_notifications_enabled?: boolean | null
          referral_code?: string | null
          streak_notifications_enabled?: boolean | null
          streak_visible?: boolean
          timezone?: string | null
          updated_at?: string
          username?: string | null
          verse_notifications_enabled?: boolean
          voice_recording_enabled?: boolean | null
          wednesday_notifications_enabled?: boolean | null
        }
        Update: {
          activity_visible?: boolean | null
          calendar_oriental_family?: string | null
          calendar_system?: string
          calendar_tradition?: string | null
          created_at?: string
          display_name?: string | null
          donor_anonymous?: boolean
          fasting_notifications_enabled?: boolean | null
          fasting_reminder_days?: number[] | null
          friends_notifications_enabled?: boolean | null
          id?: string
          journal_view_mode?: string | null
          leaderboard_notifications_enabled?: boolean | null
          profile_picture_url?: string | null
          reaction_notifications_enabled?: boolean | null
          referral_code?: string | null
          streak_notifications_enabled?: boolean | null
          streak_visible?: boolean
          timezone?: string | null
          updated_at?: string
          username?: string | null
          verse_notifications_enabled?: boolean
          voice_recording_enabled?: boolean | null
          wednesday_notifications_enabled?: boolean | null
        }
        Relationships: []
      }
      push_tokens: {
        Row: {
          created_at: string
          id: string
          platform: string
          token: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          platform: string
          token: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          platform?: string
          token?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      reading_progress: {
        Row: {
          book_key: string | null
          completed: boolean | null
          created_at: string | null
          current_chapter: number | null
          current_verse: number | null
          id: string
          last_read_at: string | null
          progress: number | null
          scripture_passage: string
          scripture_title: string
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          book_key?: string | null
          completed?: boolean | null
          created_at?: string | null
          current_chapter?: number | null
          current_verse?: number | null
          id?: string
          last_read_at?: string | null
          progress?: number | null
          scripture_passage: string
          scripture_title: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          book_key?: string | null
          completed?: boolean | null
          created_at?: string | null
          current_chapter?: number | null
          current_verse?: number | null
          id?: string
          last_read_at?: string | null
          progress?: number | null
          scripture_passage?: string
          scripture_title?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      saint_icon_overrides: {
        Row: {
          focus_x: number
          focus_y: number
          image_attribution: string | null
          image_license: string | null
          image_source: string | null
          image_url: string | null
          saint_id: string
          updated_at: string
          updated_by: string | null
          zoom: number
        }
        ComputedFields: never
        Insert: {
          focus_x?: number
          focus_y?: number
          image_attribution?: string | null
          image_license?: string | null
          image_source?: string | null
          image_url?: string | null
          saint_id: string
          updated_at?: string
          updated_by?: string | null
          zoom?: number
        }
        Update: {
          focus_x?: number
          focus_y?: number
          image_attribution?: string | null
          image_license?: string | null
          image_source?: string | null
          image_url?: string | null
          saint_id?: string
          updated_at?: string
          updated_by?: string | null
          zoom?: number
        }
        Relationships: []
      }
      saints_read: {
        Row: {
          created_at: string
          id: string
          read_at: string
          saint_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          read_at?: string
          saint_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          read_at?: string
          saint_id?: string
          user_id?: string
        }
        Relationships: []
      }
      scheduler_secrets: {
        Row: {
          name: string
          secret: string
        }
        ComputedFields: never
        Insert: {
          name: string
          secret?: string
        }
        Update: {
          name?: string
          secret?: string
        }
        Relationships: []
      }
      streak_nudges: {
        Row: {
          created_at: string
          id: string
          nudge_date: string
          receiver_id: string
          sender_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          nudge_date?: string
          receiver_id: string
          sender_id: string
        }
        Update: {
          created_at?: string
          id?: string
          nudge_date?: string
          receiver_id?: string
          sender_id?: string
        }
        Relationships: []
      }
      user_avatars: {
        Row: {
          beard_option: string
          created_at: string
          equipped_armor: NonNullable<Json>
          eye_color: string
          gender: string
          hairstyle: string
          hearts: number
          id: string
          outfit_palette: string
          skin_tone: string
          total_xp: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          beard_option?: string
          created_at?: string
          equipped_armor?: NonNullable<Json>
          eye_color?: string
          gender?: string
          hairstyle?: string
          hearts?: number
          id?: string
          outfit_palette?: string
          skin_tone?: string
          total_xp?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          beard_option?: string
          created_at?: string
          equipped_armor?: NonNullable<Json>
          eye_color?: string
          gender?: string
          hairstyle?: string
          hearts?: number
          id?: string
          outfit_palette?: string
          skin_tone?: string
          total_xp?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      user_streaks: {
        Row: {
          created_at: string
          current_streak: number
          guardian_angel_percentage: number | null
          guardian_angel_saves: number | null
          guardian_last_save_month: string | null
          id: string
          last_activity_date: string | null
          last_completion_date: string | null
          longest_streak: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          current_streak?: number
          guardian_angel_percentage?: number | null
          guardian_angel_saves?: number | null
          guardian_last_save_month?: string | null
          id?: string
          last_activity_date?: string | null
          last_completion_date?: string | null
          longest_streak?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          current_streak?: number
          guardian_angel_percentage?: number | null
          guardian_angel_saves?: number | null
          guardian_last_save_month?: string | null
          id?: string
          last_activity_date?: string | null
          last_completion_date?: string | null
          longest_streak?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      verse_bookmarks: {
        Row: {
          chapter: number
          created_at: string
          id: string
          scripture_title: string
          user_id: string
          verse_number: number
        }
        ComputedFields: never
        Insert: {
          chapter: number
          created_at?: string
          id?: string
          scripture_title: string
          user_id: string
          verse_number: number
        }
        Update: {
          chapter?: number
          created_at?: string
          id?: string
          scripture_title?: string
          user_id?: string
          verse_number?: number
        }
        Relationships: []
      }
      verse_highlights: {
        Row: {
          chapter: number
          created_at: string
          highlight_color: string | null
          id: string
          scripture_title: string
          user_id: string
          verse_number: number
        }
        ComputedFields: never
        Insert: {
          chapter: number
          created_at?: string
          highlight_color?: string | null
          id?: string
          scripture_title: string
          user_id: string
          verse_number: number
        }
        Update: {
          chapter?: number
          created_at?: string
          highlight_color?: string | null
          id?: string
          scripture_title?: string
          user_id?: string
          verse_number?: number
        }
        Relationships: []
      }
      verse_of_the_day: {
        Row: {
          created_at: string
          date: string
          id: string
          verse_reference: string
          verse_text: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          date: string
          id?: string
          verse_reference: string
          verse_text: string
        }
        Update: {
          created_at?: string
          date?: string
          id?: string
          verse_reference?: string
          verse_text?: string
        }
        Relationships: []
      }
      widget_tokens: {
        Row: {
          created_at: string
          id: string
          label: string | null
          last_used_at: string | null
          revoked_at: string | null
          token_hash: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          label?: string | null
          last_used_at?: string | null
          revoked_at?: string | null
          token_hash: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          label?: string | null
          last_used_at?: string | null
          revoked_at?: string | null
          token_hash?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "widget_tokens_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      accept_friend_request: {
        Args: { request_id: string }
        Returns: undefined
      }
      accept_group_invitation: {
        Args: { p_invitation_id: string }
        Returns: string
      }
      apply_streak_loss_penalty: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      award_avatar_xp: { Args: { p_xp: number }; Returns: undefined }
      award_leaderboard_point: {
        Args: { p_activity: string }
        Returns: undefined
      }
      can_view_leaderboard_entry: {
        Args: { _owner: string; _viewer: string }
        Returns: boolean
      }
      create_notification_channels: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      delete_user_account: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      find_dm_conversation: {
        Args: { user_a: string; user_b: string }
        Returns: {
          id: string
        }[]
      }
      get_friend_profile_card: {
        Args: { p_user_id: string }
        Returns: {
          age: number
          branch: string
          country_code: string
          donation_count: number
          lifetime_cents: number
          patron_saint_id: string
        }[]
      }
      get_friend_request_profiles: {
        Args: { request_ids: string[] }
        Returns: {
          profile_picture_url: string
          receiver_id: string
          request_id: string
          username: string
        }[]
      }
      get_group_member_points: {
        Args: { p_group_id: string; p_month: string }
        Returns: {
          total_points: number
          user_id: string
        }[]
      }
      get_monthly_leaderboard: {
        Args: { p_limit?: number; p_month: string }
        Returns: {
          total_points: number
          user_id: string
        }[]
      }
      get_my_leaderboard_rank: {
        Args: { p_month: string }
        Returns: {
          ahead: number
          total_points: number
        }[]
      }
      get_public_profiles_for_leaderboard: {
        Args: { p_user_ids: string[] }
        Returns: {
          display_name: string
          id: string
          profile_picture_url: string
          username: string
        }[]
      }
      get_received_request_profiles: {
        Args: Record<PropertyKey, never>
        Returns: {
          created_at: string
          profile_picture_url: string
          request_id: string
          sender_id: string
          username: string
        }[]
      }
      get_saint_icon_overrides: {
        Args: Record<PropertyKey, never>
        Returns: {
          focus_x: number
          focus_y: number
          image_attribution: string
          image_license: string
          image_source: string
          image_url: string
          saint_id: string
          zoom: number
        }[]
      }
      get_top_donators: {
        Args: { limit_count?: number }
        Returns: {
          profile_picture_url: string
          total_donated: number
          user_id: string
          username: string
        }[]
      }
      get_verse_of_the_day: {
        Args: { p_date?: string }
        Returns: {
          reference: string
          verse_text: string
        }[]
      }
      has_active_group_invitation: {
        Args: { _group_id: string; _user_id: string }
        Returns: boolean
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_conversation_admin: {
        Args: { conversation_uuid: string; user_uuid: string }
        Returns: boolean
      }
      is_conversation_participant: {
        Args: { conversation_uuid: string; user_uuid: string }
        Returns: boolean
      }
      is_group_admin: {
        Args: { _group_id: string; _user_id: string }
        Returns: boolean
      }
      is_group_member: {
        Args: { _group_id: string; _user_id: string }
        Returns: boolean
      }
      is_group_owner: {
        Args: { _group_id: string; _user_id: string }
        Returns: boolean
      }
      is_user_blocked: {
        Args: { user_a: string; user_b: string }
        Returns: boolean
      }
      log_friend_activity: {
        Args: { p_activity_data?: Json; p_activity_type: string }
        Returns: string
      }
      process_streak_check: {
        Args: Record<PropertyKey, never>
        Returns: {
          current_streak: number
          guardian_angel_percentage: number
          guardian_angel_saves: number
          saved: boolean
        }[]
      }
      queue_friend_donation_notifications: {
        Args: { p_donation_id: string }
        Returns: {
          created_at: string
          donation_id: string
          donor_id: string
          donor_name: string
          id: string
          push_sent_at: string | null
          read_at: string | null
          recipient_id: string
        }[]
        SetofOptions: {
          from: "*"
          to: "friend_donation_notifications"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      record_daily_activity: {
        Args: Record<PropertyKey, never>
        Returns: {
          current_streak: number
          longest_streak: number
          was_incremented: boolean
        }[]
      }
      reorder_journal_folders: {
        Args: { p_ids: string[]; p_parent_id: string }
        Returns: undefined
      }
      search_user_for_friend_request: {
        Args: { search_term: string }
        Returns: string
      }
      search_user_profile_for_friend_request: {
        Args: { search_term: string }
        Returns: {
          display_name: string
          id: string
          profile_picture_url: string
          username: string
        }[]
      }
    }
    Enums: {
      app_role: "admin" | "user"
      attachment_kind: "image" | "audio" | "video"
      conversation_type: "dm" | "group"
      participant_role: "owner" | "admin" | "member"
      report_reason: "abuse" | "spam" | "inappropriate" | "other"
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
      app_role: ["admin", "user"],
      attachment_kind: ["image", "audio", "video"],
      conversation_type: ["dm", "group"],
      participant_role: ["owner", "admin", "member"],
      report_reason: ["abuse", "spam", "inappropriate", "other"],
    },
  },
} as const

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
      agreements: {
        Row: {
          agreement_type: string
          auto_renew: boolean | null
          contact_id: string | null
          created_at: string
          created_by: string | null
          document_url: string | null
          end_date: string | null
          id: string
          start_date: string | null
          status: string
          terms_summary: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          agreement_type?: string
          auto_renew?: boolean | null
          contact_id?: string | null
          created_at?: string
          created_by?: string | null
          document_url?: string | null
          end_date?: string | null
          id?: string
          start_date?: string | null
          status?: string
          terms_summary?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          agreement_type?: string
          auto_renew?: boolean | null
          contact_id?: string | null
          created_at?: string
          created_by?: string | null
          document_url?: string | null
          end_date?: string | null
          id?: string
          start_date?: string | null
          status?: string
          terms_summary?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "agreements_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "crm_contacts"
            referencedColumns: ["id"]
          },
        ]
      }
      article_editorial_reviews: {
        Row: {
          article_id: string
          checklist: NonNullable<Json>
          created_at: string
          notes: string | null
          reader_question: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          reviewer_name: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          article_id: string
          checklist?: NonNullable<Json>
          created_at?: string
          notes?: string | null
          reader_question?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          reviewer_name?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          article_id?: string
          checklist?: NonNullable<Json>
          created_at?: string
          notes?: string | null
          reader_question?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          reviewer_name?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "article_editorial_reviews_article_id_fkey"
            columns: ["article_id"]
            isOneToOne: true
            referencedRelation: "articles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "article_editorial_reviews_article_id_fkey"
            columns: ["article_id"]
            isOneToOne: true
            referencedRelation: "insights_story_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      article_likes: {
        Row: {
          article_id: string
          created_at: string
          fingerprint: string
          id: string
        }
        ComputedFields: never
        Insert: {
          article_id: string
          created_at?: string
          fingerprint: string
          id?: string
        }
        Update: {
          article_id?: string
          created_at?: string
          fingerprint?: string
          id?: string
        }
        Relationships: []
      }
      article_shares: {
        Row: {
          article_id: string
          created_at: string
          fingerprint: string | null
          id: string
        }
        ComputedFields: never
        Insert: {
          article_id: string
          created_at?: string
          fingerprint?: string | null
          id?: string
        }
        Update: {
          article_id?: string
          created_at?: string
          fingerprint?: string | null
          id?: string
        }
        Relationships: []
      }
      articles: {
        Row: {
          author: string
          body: string | null
          category: string
          collection_id: string | null
          collection_part: number | null
          companion_of: string | null
          content_type: Database["public"]["Enums"]["post_content_type"]
          created_at: string
          created_by: string | null
          excerpt: string | null
          file_url: string | null
          format: Database["public"]["Enums"]["article_format"]
          id: string
          is_featured: boolean
          item_date: string | null
          lesson_number: number | null
          lesson_title: string | null
          media_kind: string
          media_url: string | null
          meta_description: string | null
          meta_title: string | null
          post_type: string | null
          published_at: string | null
          read_time: string | null
          search_text: string | null
          source_url: string | null
          status: Database["public"]["Enums"]["content_status"]
          sub_category: string | null
          tags: string[]
          thumbnail_url: string | null
          title: string
          topic_number: number | null
          topic_title: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          author?: string
          body?: string | null
          category: string
          collection_id?: string | null
          collection_part?: number | null
          companion_of?: string | null
          content_type?: Database["public"]["Enums"]["post_content_type"]
          created_at?: string
          created_by?: string | null
          excerpt?: string | null
          file_url?: string | null
          format?: Database["public"]["Enums"]["article_format"]
          id?: string
          is_featured?: boolean
          item_date?: string | null
          lesson_number?: number | null
          lesson_title?: string | null
          media_kind?: string
          media_url?: string | null
          meta_description?: string | null
          meta_title?: string | null
          post_type?: string | null
          published_at?: string | null
          read_time?: string | null
          search_text?: never
          source_url?: string | null
          status?: Database["public"]["Enums"]["content_status"]
          sub_category?: string | null
          tags?: string[]
          thumbnail_url?: string | null
          title: string
          topic_number?: number | null
          topic_title?: string | null
          updated_at?: string
        }
        Update: {
          author?: string
          body?: string | null
          category?: string
          collection_id?: string | null
          collection_part?: number | null
          companion_of?: string | null
          content_type?: Database["public"]["Enums"]["post_content_type"]
          created_at?: string
          created_by?: string | null
          excerpt?: string | null
          file_url?: string | null
          format?: Database["public"]["Enums"]["article_format"]
          id?: string
          is_featured?: boolean
          item_date?: string | null
          lesson_number?: number | null
          lesson_title?: string | null
          media_kind?: string
          media_url?: string | null
          meta_description?: string | null
          meta_title?: string | null
          post_type?: string | null
          published_at?: string | null
          read_time?: string | null
          search_text?: never
          source_url?: string | null
          status?: Database["public"]["Enums"]["content_status"]
          sub_category?: string | null
          tags?: string[]
          thumbnail_url?: string | null
          title?: string
          topic_number?: number | null
          topic_title?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "articles_collection_id_fkey"
            columns: ["collection_id"]
            isOneToOne: false
            referencedRelation: "content_collections"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "articles_companion_of_fkey"
            columns: ["companion_of"]
            isOneToOne: false
            referencedRelation: "articles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "articles_companion_of_fkey"
            columns: ["companion_of"]
            isOneToOne: false
            referencedRelation: "insights_story_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      attendance_logs: {
        Row: {
          address_snapshot: string | null
          check_in: string | null
          check_out: string | null
          created_at: string
          employee_id: string
          hr_approved: boolean
          hr_approved_at: string | null
          hr_approved_by: string | null
          id: string
          latitude: number | null
          location_type: string
          log_date: string
          longitude: number | null
          notes: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          address_snapshot?: string | null
          check_in?: string | null
          check_out?: string | null
          created_at?: string
          employee_id: string
          hr_approved?: boolean
          hr_approved_at?: string | null
          hr_approved_by?: string | null
          id?: string
          latitude?: number | null
          location_type?: string
          log_date: string
          longitude?: number | null
          notes?: string | null
          status?: string
        }
        Update: {
          address_snapshot?: string | null
          check_in?: string | null
          check_out?: string | null
          created_at?: string
          employee_id?: string
          hr_approved?: boolean
          hr_approved_at?: string | null
          hr_approved_by?: string | null
          id?: string
          latitude?: number | null
          location_type?: string
          log_date?: string
          longitude?: number | null
          notes?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "attendance_logs_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "attendance_logs_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "public_team_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      attendance_policies: {
        Row: {
          description: string | null
          id: string
          label: string
          policy_key: string
          policy_value: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          description?: string | null
          id?: string
          label: string
          policy_key: string
          policy_value: string
          updated_at?: string
        }
        Update: {
          description?: string | null
          id?: string
          label?: string
          policy_key?: string
          policy_value?: string
          updated_at?: string
        }
        Relationships: []
      }
      audit_logs: {
        Row: {
          action: string
          created_at: string
          details: Json | null
          entity_id: string | null
          entity_type: string
          id: string
          ip_address: string | null
          source: string
          user_agent: string | null
          user_email: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          created_at?: string
          details?: Json | null
          entity_id?: string | null
          entity_type: string
          id?: string
          ip_address?: string | null
          source?: string
          user_agent?: string | null
          user_email?: string | null
          user_id?: string | null
        }
        Update: {
          action?: string
          created_at?: string
          details?: Json | null
          entity_id?: string | null
          entity_type?: string
          id?: string
          ip_address?: string | null
          source?: string
          user_agent?: string | null
          user_email?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      awareness: {
        Row: {
          author: string
          body: string | null
          category: string
          created_at: string
          created_by: string | null
          excerpt: string | null
          id: string
          item_date: string | null
          media_url: string | null
          published_at: string | null
          read_time: string | null
          status: Database["public"]["Enums"]["content_status"]
          thumbnail_url: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          author?: string
          body?: string | null
          category: string
          created_at?: string
          created_by?: string | null
          excerpt?: string | null
          id?: string
          item_date?: string | null
          media_url?: string | null
          published_at?: string | null
          read_time?: string | null
          status?: Database["public"]["Enums"]["content_status"]
          thumbnail_url?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          author?: string
          body?: string | null
          category?: string
          created_at?: string
          created_by?: string | null
          excerpt?: string | null
          id?: string
          item_date?: string | null
          media_url?: string | null
          published_at?: string | null
          read_time?: string | null
          status?: Database["public"]["Enums"]["content_status"]
          thumbnail_url?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      bank_accounts: {
        Row: {
          account_name: string
          account_number: string
          account_type: string
          bank_name: string
          branch: string | null
          created_at: string
          id: string
          ifsc_code: string
          is_active: boolean
          is_primary: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          account_name: string
          account_number: string
          account_type?: string
          bank_name: string
          branch?: string | null
          created_at?: string
          id?: string
          ifsc_code?: string
          is_active?: boolean
          is_primary?: boolean
          updated_at?: string
        }
        Update: {
          account_name?: string
          account_number?: string
          account_type?: string
          bank_name?: string
          branch?: string | null
          created_at?: string
          id?: string
          ifsc_code?: string
          is_active?: boolean
          is_primary?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      bulletins: {
        Row: {
          created_at: string
          created_by: string | null
          description: string
          expires_at: string | null
          id: string
          priority: Database["public"]["Enums"]["bulletin_priority"]
          published_at: string | null
          status: Database["public"]["Enums"]["content_status"]
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          description: string
          expires_at?: string | null
          id?: string
          priority?: Database["public"]["Enums"]["bulletin_priority"]
          published_at?: string | null
          status?: Database["public"]["Enums"]["content_status"]
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          description?: string
          expires_at?: string | null
          id?: string
          priority?: Database["public"]["Enums"]["bulletin_priority"]
          published_at?: string | null
          status?: Database["public"]["Enums"]["content_status"]
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      calculator_ai_logs: {
        Row: {
          calc_type: string
          created_at: string
          id: string
          lead_captured: boolean
          session_id: string
          turn_count: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          calc_type: string
          created_at?: string
          id?: string
          lead_captured?: boolean
          session_id: string
          turn_count?: number
          updated_at?: string
        }
        Update: {
          calc_type?: string
          created_at?: string
          id?: string
          lead_captured?: boolean
          session_id?: string
          turn_count?: number
          updated_at?: string
        }
        Relationships: []
      }
      calculator_leads: {
        Row: {
          calculated_result: Json | null
          created_at: string
          email: string | null
          goal_text: string
          id: string
          name: string
          phone: string
          product_type: string
        }
        ComputedFields: never
        Insert: {
          calculated_result?: Json | null
          created_at?: string
          email?: string | null
          goal_text: string
          id?: string
          name: string
          phone: string
          product_type?: string
        }
        Update: {
          calculated_result?: Json | null
          created_at?: string
          email?: string | null
          goal_text?: string
          id?: string
          name?: string
          phone?: string
          product_type?: string
        }
        Relationships: []
      }
      campaign_links: {
        Row: {
          campaign_id: string
          created_at: string
          destination_url: string
          id: string
          label: string
          tracked_url: string
          utm_campaign: string
          utm_content: string | null
          utm_medium: string
          utm_source: string
          utm_term: string | null
        }
        ComputedFields: never
        Insert: {
          campaign_id: string
          created_at?: string
          destination_url: string
          id?: string
          label: string
          tracked_url: string
          utm_campaign: string
          utm_content?: string | null
          utm_medium: string
          utm_source: string
          utm_term?: string | null
        }
        Update: {
          campaign_id?: string
          created_at?: string
          destination_url?: string
          id?: string
          label?: string
          tracked_url?: string
          utm_campaign?: string
          utm_content?: string | null
          utm_medium?: string
          utm_source?: string
          utm_term?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "campaign_links_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      campaigns: {
        Row: {
          budget: number | null
          campaign_type: string
          created_at: string
          created_by: string | null
          description: string | null
          end_date: string | null
          id: string
          name: string
          start_date: string | null
          status: string
          target_audience: string | null
          updated_at: string
          utm_campaign: string | null
          utm_medium: string | null
          utm_source: string | null
        }
        ComputedFields: never
        Insert: {
          budget?: number | null
          campaign_type?: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          end_date?: string | null
          id?: string
          name: string
          start_date?: string | null
          status?: string
          target_audience?: string | null
          updated_at?: string
          utm_campaign?: string | null
          utm_medium?: string | null
          utm_source?: string | null
        }
        Update: {
          budget?: number | null
          campaign_type?: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          end_date?: string | null
          id?: string
          name?: string
          start_date?: string | null
          status?: string
          target_audience?: string | null
          updated_at?: string
          utm_campaign?: string | null
          utm_medium?: string | null
          utm_source?: string | null
        }
        Relationships: []
      }
      canned_responses: {
        Row: {
          body: string
          category: string | null
          created_at: string
          created_by: string | null
          id: string
          is_active: boolean | null
          shortcode: string
          title: string
          updated_at: string
          usage_count: number | null
        }
        ComputedFields: never
        Insert: {
          body: string
          category?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          is_active?: boolean | null
          shortcode: string
          title: string
          updated_at?: string
          usage_count?: number | null
        }
        Update: {
          body?: string
          category?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          is_active?: boolean | null
          shortcode?: string
          title?: string
          updated_at?: string
          usage_count?: number | null
        }
        Relationships: []
      }
      circulars: {
        Row: {
          category: string
          created_at: string
          created_by: string | null
          id: string
          is_rss: boolean | null
          link: string | null
          published_at: string | null
          rss_feed_url: string | null
          source: string
          status: Database["public"]["Enums"]["content_status"]
          summary: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_at?: string
          created_by?: string | null
          id?: string
          is_rss?: boolean | null
          link?: string | null
          published_at?: string | null
          rss_feed_url?: string | null
          source: string
          status?: Database["public"]["Enums"]["content_status"]
          summary?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          category?: string
          created_at?: string
          created_by?: string | null
          id?: string
          is_rss?: boolean | null
          link?: string | null
          published_at?: string | null
          rss_feed_url?: string | null
          source?: string
          status?: Database["public"]["Enums"]["content_status"]
          summary?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      cms_settings: {
        Row: {
          id: string
          key: string
          updated_at: string
          updated_by: string | null
          value: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          id?: string
          key: string
          updated_at?: string
          updated_by?: string | null
          value?: NonNullable<Json>
        }
        Update: {
          id?: string
          key?: string
          updated_at?: string
          updated_by?: string | null
          value?: NonNullable<Json>
        }
        Relationships: []
      }
      commission_claims: {
        Row: {
          claim_amount: number
          claim_period: string
          commission_rate: number | null
          created_at: string
          created_by: string | null
          gross_aum: number | null
          id: string
          notes: string | null
          principal_contact_id: string
          product_category: string | null
          received_date: string | null
          reference_number: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          claim_amount?: number
          claim_period: string
          commission_rate?: number | null
          created_at?: string
          created_by?: string | null
          gross_aum?: number | null
          id?: string
          notes?: string | null
          principal_contact_id: string
          product_category?: string | null
          received_date?: string | null
          reference_number?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          claim_amount?: number
          claim_period?: string
          commission_rate?: number | null
          created_at?: string
          created_by?: string | null
          gross_aum?: number | null
          id?: string
          notes?: string | null
          principal_contact_id?: string
          product_category?: string | null
          received_date?: string | null
          reference_number?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "commission_claims_principal_contact_id_fkey"
            columns: ["principal_contact_id"]
            isOneToOne: false
            referencedRelation: "crm_contacts"
            referencedColumns: ["id"]
          },
        ]
      }
      contact_branches: {
        Row: {
          address_line1: string | null
          address_line2: string | null
          address_line3: string | null
          address_type: string | null
          branch_city: string
          contact_id: string
          created_at: string
          id: string
          is_head_office: boolean | null
          office_type: string | null
          ownership: string | null
          phone: string | null
          pincode: string | null
        }
        ComputedFields: never
        Insert: {
          address_line1?: string | null
          address_line2?: string | null
          address_line3?: string | null
          address_type?: string | null
          branch_city: string
          contact_id: string
          created_at?: string
          id?: string
          is_head_office?: boolean | null
          office_type?: string | null
          ownership?: string | null
          phone?: string | null
          pincode?: string | null
        }
        Update: {
          address_line1?: string | null
          address_line2?: string | null
          address_line3?: string | null
          address_type?: string | null
          branch_city?: string
          contact_id?: string
          created_at?: string
          id?: string
          is_head_office?: boolean | null
          office_type?: string | null
          ownership?: string | null
          phone?: string | null
          pincode?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "contact_branches_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "crm_contacts"
            referencedColumns: ["id"]
          },
        ]
      }
      contact_kmp: {
        Row: {
          contact_id: string
          created_at: string | null
          department: string | null
          designation: string
          email: string | null
          escalation_level: number | null
          full_name: string
          id: string
          is_escalation: boolean | null
          phone: string | null
          sort_order: number | null
        }
        ComputedFields: never
        Insert: {
          contact_id: string
          created_at?: string | null
          department?: string | null
          designation?: string
          email?: string | null
          escalation_level?: number | null
          full_name: string
          id?: string
          is_escalation?: boolean | null
          phone?: string | null
          sort_order?: number | null
        }
        Update: {
          contact_id?: string
          created_at?: string | null
          department?: string | null
          designation?: string
          email?: string | null
          escalation_level?: number | null
          full_name?: string
          id?: string
          is_escalation?: boolean | null
          phone?: string | null
          sort_order?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "contact_kmp_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "crm_contacts"
            referencedColumns: ["id"]
          },
        ]
      }
      content_collections: {
        Row: {
          category: string | null
          cover_url: string | null
          created_at: string
          description: string
          estimated_learning_time: string | null
          format: string
          id: string
          kind: string
          learning_outcomes: string | null
          learning_path: string | null
          meta_description: string | null
          meta_title: string | null
          post_type: string | null
          prerequisites: string | null
          related_publication_ids: string[]
          slug: string
          status: string
          sub_category: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          cover_url?: string | null
          created_at?: string
          description: string
          estimated_learning_time?: string | null
          format?: string
          id?: string
          kind: string
          learning_outcomes?: string | null
          learning_path?: string | null
          meta_description?: string | null
          meta_title?: string | null
          post_type?: string | null
          prerequisites?: string | null
          related_publication_ids?: string[]
          slug: string
          status?: string
          sub_category?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          category?: string | null
          cover_url?: string | null
          created_at?: string
          description?: string
          estimated_learning_time?: string | null
          format?: string
          id?: string
          kind?: string
          learning_outcomes?: string | null
          learning_path?: string | null
          meta_description?: string | null
          meta_title?: string | null
          post_type?: string | null
          prerequisites?: string | null
          related_publication_ids?: string[]
          slug?: string
          status?: string
          sub_category?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      content_distribution: {
        Row: {
          article_id: string
          campaign_id: string
          copy_text: string | null
          created_at: string
          id: string
          platform: string
          posted_on: string | null
          published_url: string | null
          status: string
          tracked_url: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          article_id: string
          campaign_id: string
          copy_text?: string | null
          created_at?: string
          id?: string
          platform: string
          posted_on?: string | null
          published_url?: string | null
          status?: string
          tracked_url?: string | null
          updated_at?: string
        }
        Update: {
          article_id?: string
          campaign_id?: string
          copy_text?: string | null
          created_at?: string
          id?: string
          platform?: string
          posted_on?: string | null
          published_url?: string | null
          status?: string
          tracked_url?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "content_distribution_article_id_fkey"
            columns: ["article_id"]
            isOneToOne: false
            referencedRelation: "articles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "content_distribution_article_id_fkey"
            columns: ["article_id"]
            isOneToOne: false
            referencedRelation: "insights_story_posts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "content_distribution_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      content_summaries: {
        Row: {
          content_id: string
          content_type: string
          created_at: string
          id: string
          key_points: NonNullable<Json>
          read_time: string
          sentiment: string
          tldr: string
        }
        ComputedFields: never
        Insert: {
          content_id: string
          content_type: string
          created_at?: string
          id?: string
          key_points?: NonNullable<Json>
          read_time?: string
          sentiment?: string
          tldr: string
        }
        Update: {
          content_id?: string
          content_type?: string
          created_at?: string
          id?: string
          key_points?: NonNullable<Json>
          read_time?: string
          sentiment?: string
          tldr?: string
        }
        Relationships: []
      }
      corporate_events: {
        Row: {
          amount: string | null
          company_name: string
          created_at: string
          created_by: string | null
          event_date: string
          event_details: string | null
          event_type: string
          ex_date: string | null
          id: string
          record_date: string | null
          status: string
          ticker: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount?: string | null
          company_name: string
          created_at?: string
          created_by?: string | null
          event_date: string
          event_details?: string | null
          event_type?: string
          ex_date?: string | null
          id?: string
          record_date?: string | null
          status?: string
          ticker?: string | null
          updated_at?: string
        }
        Update: {
          amount?: string | null
          company_name?: string
          created_at?: string
          created_by?: string | null
          event_date?: string
          event_details?: string | null
          event_type?: string
          ex_date?: string | null
          id?: string
          record_date?: string | null
          status?: string
          ticker?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      crm_activities: {
        Row: {
          activity_type: Database["public"]["Enums"]["crm_activity_type"]
          completed_at: string | null
          contact_id: string | null
          created_at: string
          created_by: string | null
          deal_id: string | null
          description: string | null
          due_date: string | null
          duration_minutes: number | null
          id: string
          is_completed: boolean
          lead_id: string | null
          outcome: string | null
          subject: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          activity_type?: Database["public"]["Enums"]["crm_activity_type"]
          completed_at?: string | null
          contact_id?: string | null
          created_at?: string
          created_by?: string | null
          deal_id?: string | null
          description?: string | null
          due_date?: string | null
          duration_minutes?: number | null
          id?: string
          is_completed?: boolean
          lead_id?: string | null
          outcome?: string | null
          subject: string
          updated_at?: string
        }
        Update: {
          activity_type?: Database["public"]["Enums"]["crm_activity_type"]
          completed_at?: string | null
          contact_id?: string | null
          created_at?: string
          created_by?: string | null
          deal_id?: string | null
          description?: string | null
          due_date?: string | null
          duration_minutes?: number | null
          id?: string
          is_completed?: boolean
          lead_id?: string | null
          outcome?: string | null
          subject?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "crm_activities_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "crm_contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_activities_deal_id_fkey"
            columns: ["deal_id"]
            isOneToOne: false
            referencedRelation: "crm_deals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_activities_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
        ]
      }
      crm_contacts: {
        Row: {
          aadhaar: string | null
          alternate_phone: string | null
          assigned_to: string | null
          cin: string | null
          city: string | null
          ckyc_number: string | null
          company_name: string | null
          contact_type: string
          created_at: string
          created_by: string | null
          date_of_birth: string | null
          date_of_incorporation: string | null
          email: string | null
          entity_sub_type: string | null
          full_name: string
          gender: string | null
          gstin: string | null
          id: string
          lead_id: string | null
          notes: string | null
          pan: string | null
          phone: string | null
          relationship_meta: Json | null
          relationship_type: Database["public"]["Enums"]["contact_relationship"]
          source: string | null
          state: string | null
          tags: string[] | null
          tan: string | null
          tax_status: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          aadhaar?: string | null
          alternate_phone?: string | null
          assigned_to?: string | null
          cin?: string | null
          city?: string | null
          ckyc_number?: string | null
          company_name?: string | null
          contact_type?: string
          created_at?: string
          created_by?: string | null
          date_of_birth?: string | null
          date_of_incorporation?: string | null
          email?: string | null
          entity_sub_type?: string | null
          full_name: string
          gender?: string | null
          gstin?: string | null
          id?: string
          lead_id?: string | null
          notes?: string | null
          pan?: string | null
          phone?: string | null
          relationship_meta?: Json | null
          relationship_type?: Database["public"]["Enums"]["contact_relationship"]
          source?: string | null
          state?: string | null
          tags?: string[] | null
          tan?: string | null
          tax_status?: string | null
          updated_at?: string
        }
        Update: {
          aadhaar?: string | null
          alternate_phone?: string | null
          assigned_to?: string | null
          cin?: string | null
          city?: string | null
          ckyc_number?: string | null
          company_name?: string | null
          contact_type?: string
          created_at?: string
          created_by?: string | null
          date_of_birth?: string | null
          date_of_incorporation?: string | null
          email?: string | null
          entity_sub_type?: string | null
          full_name?: string
          gender?: string | null
          gstin?: string | null
          id?: string
          lead_id?: string | null
          notes?: string | null
          pan?: string | null
          phone?: string | null
          relationship_meta?: Json | null
          relationship_type?: Database["public"]["Enums"]["contact_relationship"]
          source?: string | null
          state?: string | null
          tags?: string[] | null
          tan?: string | null
          tax_status?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "crm_contacts_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
        ]
      }
      crm_deals: {
        Row: {
          assigned_to: string | null
          contact_id: string | null
          created_at: string
          created_by: string | null
          deal_value: number | null
          expected_close_date: string | null
          id: string
          lead_id: string | null
          lost_reason: string | null
          probability: number | null
          product_id: string | null
          product_interest: string | null
          stage: Database["public"]["Enums"]["crm_stage"]
          sub_status: Database["public"]["Enums"]["crm_sub_status"]
          title: string
          updated_at: string
          won_date: string | null
        }
        ComputedFields: never
        Insert: {
          assigned_to?: string | null
          contact_id?: string | null
          created_at?: string
          created_by?: string | null
          deal_value?: number | null
          expected_close_date?: string | null
          id?: string
          lead_id?: string | null
          lost_reason?: string | null
          probability?: number | null
          product_id?: string | null
          product_interest?: string | null
          stage?: Database["public"]["Enums"]["crm_stage"]
          sub_status?: Database["public"]["Enums"]["crm_sub_status"]
          title: string
          updated_at?: string
          won_date?: string | null
        }
        Update: {
          assigned_to?: string | null
          contact_id?: string | null
          created_at?: string
          created_by?: string | null
          deal_value?: number | null
          expected_close_date?: string | null
          id?: string
          lead_id?: string | null
          lost_reason?: string | null
          probability?: number | null
          product_id?: string | null
          product_interest?: string | null
          stage?: Database["public"]["Enums"]["crm_stage"]
          sub_status?: Database["public"]["Enums"]["crm_sub_status"]
          title?: string
          updated_at?: string
          won_date?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "crm_deals_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "crm_contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_deals_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      crm_stage_history: {
        Row: {
          changed_by: string | null
          created_at: string
          deal_id: string
          from_stage: Database["public"]["Enums"]["crm_stage"] | null
          from_sub_status: Database["public"]["Enums"]["crm_sub_status"] | null
          id: string
          notes: string | null
          to_stage: Database["public"]["Enums"]["crm_stage"]
          to_sub_status: Database["public"]["Enums"]["crm_sub_status"]
        }
        ComputedFields: never
        Insert: {
          changed_by?: string | null
          created_at?: string
          deal_id: string
          from_stage?: Database["public"]["Enums"]["crm_stage"] | null
          from_sub_status?: Database["public"]["Enums"]["crm_sub_status"] | null
          id?: string
          notes?: string | null
          to_stage: Database["public"]["Enums"]["crm_stage"]
          to_sub_status: Database["public"]["Enums"]["crm_sub_status"]
        }
        Update: {
          changed_by?: string | null
          created_at?: string
          deal_id?: string
          from_stage?: Database["public"]["Enums"]["crm_stage"] | null
          from_sub_status?: Database["public"]["Enums"]["crm_sub_status"] | null
          id?: string
          notes?: string | null
          to_stage?: Database["public"]["Enums"]["crm_stage"]
          to_sub_status?: Database["public"]["Enums"]["crm_sub_status"]
        }
        Relationships: [
          {
            foreignKeyName: "crm_stage_history_deal_id_fkey"
            columns: ["deal_id"]
            isOneToOne: false
            referencedRelation: "crm_deals"
            referencedColumns: ["id"]
          },
        ]
      }
      crm_stage_requirements: {
        Row: {
          created_at: string
          field_label: string
          id: string
          is_active: boolean
          required_field: string
          stage: Database["public"]["Enums"]["crm_stage"]
          sub_status: Database["public"]["Enums"]["crm_sub_status"] | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          field_label: string
          id?: string
          is_active?: boolean
          required_field: string
          stage: Database["public"]["Enums"]["crm_stage"]
          sub_status?: Database["public"]["Enums"]["crm_sub_status"] | null
        }
        Update: {
          created_at?: string
          field_label?: string
          id?: string
          is_active?: boolean
          required_field?: string
          stage?: Database["public"]["Enums"]["crm_stage"]
          sub_status?: Database["public"]["Enums"]["crm_sub_status"] | null
        }
        Relationships: []
      }
      crm_transition_rules: {
        Row: {
          created_at: string
          from_stage: Database["public"]["Enums"]["crm_stage"]
          from_sub_status: Database["public"]["Enums"]["crm_sub_status"] | null
          id: string
          is_active: boolean
          requires_approval: boolean
          to_stage: Database["public"]["Enums"]["crm_stage"]
          to_sub_status: Database["public"]["Enums"]["crm_sub_status"]
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          from_stage: Database["public"]["Enums"]["crm_stage"]
          from_sub_status?: Database["public"]["Enums"]["crm_sub_status"] | null
          id?: string
          is_active?: boolean
          requires_approval?: boolean
          to_stage: Database["public"]["Enums"]["crm_stage"]
          to_sub_status: Database["public"]["Enums"]["crm_sub_status"]
        }
        Update: {
          created_at?: string
          from_stage?: Database["public"]["Enums"]["crm_stage"]
          from_sub_status?: Database["public"]["Enums"]["crm_sub_status"] | null
          id?: string
          is_active?: boolean
          requires_approval?: boolean
          to_stage?: Database["public"]["Enums"]["crm_stage"]
          to_sub_status?: Database["public"]["Enums"]["crm_sub_status"]
        }
        Relationships: []
      }
      dashboard_collection_batches: {
        Row: {
          detail: string
          held: number
          inserted: number
          run_id: string
          skipped: number
          source_id: string
          status: string
        }
        ComputedFields: never
        Insert: {
          detail?: string
          held?: number
          inserted?: number
          run_id: string
          skipped?: number
          source_id: string
          status: string
        }
        Update: {
          detail?: string
          held?: number
          inserted?: number
          run_id?: string
          skipped?: number
          source_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "dashboard_collection_batches_run_id_fkey"
            columns: ["run_id"]
            isOneToOne: false
            referencedRelation: "dashboard_collection_runs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "dashboard_collection_batches_source_id_fkey"
            columns: ["source_id"]
            isOneToOne: false
            referencedRelation: "dashboard_collection_sources"
            referencedColumns: ["id"]
          },
        ]
      }
      dashboard_collection_candidates: {
        Row: {
          created_at: string
          decided_at: string | null
          decided_by: string | null
          decision_note: string | null
          id: string
          observation: NonNullable<Json>
          previous_observation: Json | null
          reason: string
          run_id: string
          source_id: string
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          decided_at?: string | null
          decided_by?: string | null
          decision_note?: string | null
          id?: string
          observation: NonNullable<Json>
          previous_observation?: Json | null
          reason: string
          run_id: string
          source_id: string
          status?: string
        }
        Update: {
          created_at?: string
          decided_at?: string | null
          decided_by?: string | null
          decision_note?: string | null
          id?: string
          observation?: NonNullable<Json>
          previous_observation?: Json | null
          reason?: string
          run_id?: string
          source_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "dashboard_collection_candidates_run_id_fkey"
            columns: ["run_id"]
            isOneToOne: false
            referencedRelation: "dashboard_collection_runs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "dashboard_collection_candidates_source_id_fkey"
            columns: ["source_id"]
            isOneToOne: false
            referencedRelation: "dashboard_collection_sources"
            referencedColumns: ["id"]
          },
        ]
      }
      dashboard_collection_release_dates: {
        Row: {
          evidence_url: string
          period_end: string
          release_date: string
          review_note: string
          reviewed_by: string
          source_id: string
        }
        ComputedFields: never
        Insert: {
          evidence_url: string
          period_end: string
          release_date: string
          review_note: string
          reviewed_by?: string
          source_id: string
        }
        Update: {
          evidence_url?: string
          period_end?: string
          release_date?: string
          review_note?: string
          reviewed_by?: string
          source_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "dashboard_collection_release_dates_source_id_fkey"
            columns: ["source_id"]
            isOneToOne: false
            referencedRelation: "dashboard_collection_sources"
            referencedColumns: ["id"]
          },
        ]
      }
      dashboard_collection_runs: {
        Row: {
          completed_at: string | null
          id: string
          started_at: string
          summary: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          id: string
          started_at?: string
          summary?: NonNullable<Json>
        }
        Update: {
          completed_at?: string | null
          id?: string
          started_at?: string
          summary?: NonNullable<Json>
        }
        Relationships: []
      }
      dashboard_collection_sources: {
        Row: {
          checked_at: string | null
          content_hash: string | null
          dashboard: string
          detail: string
          etag: string | null
          id: string
          last_modified: string | null
          status: string
          title: string
        }
        ComputedFields: never
        Insert: {
          checked_at?: string | null
          content_hash?: string | null
          dashboard: string
          detail?: string
          etag?: string | null
          id: string
          last_modified?: string | null
          status?: string
          title: string
        }
        Update: {
          checked_at?: string | null
          content_hash?: string | null
          dashboard?: string
          detail?: string
          etag?: string | null
          id?: string
          last_modified?: string | null
          status?: string
          title?: string
        }
        Relationships: []
      }
      dashboard_fund_portfolio_candidates: {
        Row: {
          checked_at: string
          id: string
          old_snapshot: NonNullable<Json>
          period_end: string
          proposed_snapshot: NonNullable<Json>
          scheme_key: string
          source_url: string
        }
        ComputedFields: never
        Insert: {
          checked_at?: string
          id?: string
          old_snapshot: NonNullable<Json>
          period_end: string
          proposed_snapshot: NonNullable<Json>
          scheme_key: string
          source_url: string
        }
        Update: {
          checked_at?: string
          id?: string
          old_snapshot?: NonNullable<Json>
          period_end?: string
          proposed_snapshot?: NonNullable<Json>
          scheme_key?: string
          source_url?: string
        }
        Relationships: []
      }
      dashboard_fund_portfolios: {
        Row: {
          amc: string
          holdings: NonNullable<Json>
          id: string
          note: string
          period_end: string
          published_on: string | null
          scheme_key: string
          scheme_name: string
          source_name: string
          source_url: string
          verified_on: string
        }
        ComputedFields: never
        Insert: {
          amc: string
          holdings: NonNullable<Json>
          id?: string
          note: string
          period_end: string
          published_on?: string | null
          scheme_key: string
          scheme_name: string
          source_name: string
          source_url: string
          verified_on: string
        }
        Update: {
          amc?: string
          holdings?: NonNullable<Json>
          id?: string
          note?: string
          period_end?: string
          published_on?: string | null
          scheme_key?: string
          scheme_name?: string
          source_name?: string
          source_url?: string
          verified_on?: string
        }
        Relationships: []
      }
      dashboard_initial_collection_staging: {
        Row: {
          payload: NonNullable<Json>
          source_id: string
        }
        ComputedFields: never
        Insert: {
          payload: NonNullable<Json>
          source_id: string
        }
        Update: {
          payload?: NonNullable<Json>
          source_id?: string
        }
        Relationships: []
      }
      dashboard_observation_revisions: {
        Row: {
          candidate_id: string
          created_at: string
          id: string
          previous_observation: NonNullable<Json>
          replacement_observation: NonNullable<Json>
          review_note: string
          reviewed_by: string
        }
        ComputedFields: never
        Insert: {
          candidate_id: string
          created_at?: string
          id?: string
          previous_observation: NonNullable<Json>
          replacement_observation: NonNullable<Json>
          review_note: string
          reviewed_by: string
        }
        Update: {
          candidate_id?: string
          created_at?: string
          id?: string
          previous_observation?: NonNullable<Json>
          replacement_observation?: NonNullable<Json>
          review_note?: string
          reviewed_by?: string
        }
        Relationships: [
          {
            foreignKeyName: "dashboard_observation_revisions_candidate_id_fkey"
            columns: ["candidate_id"]
            isOneToOne: false
            referencedRelation: "dashboard_collection_candidates"
            referencedColumns: ["id"]
          },
        ]
      }
      dashboard_observations: {
        Row: {
          id: string
          metric: string
          note: string
          period_end: string
          period_label: string
          release_date: string
          source_name: string
          source_url: string
          unit: string
          value: number
          verified_on: string | null
        }
        ComputedFields: never
        Insert: {
          id?: string
          metric: string
          note?: string
          period_end: string
          period_label: string
          release_date: string
          source_name: string
          source_url: string
          unit?: string
          value: number
          verified_on?: string | null
        }
        Update: {
          id?: string
          metric?: string
          note?: string
          period_end?: string
          period_label?: string
          release_date?: string
          source_name?: string
          source_url?: string
          unit?: string
          value?: number
          verified_on?: string | null
        }
        Relationships: []
      }
      dashboard_portfolio_import_staging: {
        Row: {
          payload: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          payload: NonNullable<Json>
        }
        Update: {
          payload?: NonNullable<Json>
        }
        Relationships: []
      }
      department_shifts: {
        Row: {
          created_at: string
          department_name: string
          grace_minutes: number
          id: string
          is_active: boolean
          saturday_end: string
          saturday_start: string
          updated_at: string
          weekday_end: string
          weekday_start: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          department_name: string
          grace_minutes?: number
          id?: string
          is_active?: boolean
          saturday_end?: string
          saturday_start?: string
          updated_at?: string
          weekday_end?: string
          weekday_start?: string
        }
        Update: {
          created_at?: string
          department_name?: string
          grace_minutes?: number
          id?: string
          is_active?: boolean
          saturday_end?: string
          saturday_start?: string
          updated_at?: string
          weekday_end?: string
          weekday_start?: string
        }
        Relationships: []
      }
      departments: {
        Row: {
          code: string
          created_at: string
          description: string | null
          id: string
          is_active: boolean
          name: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          name: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          code?: string
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          name?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      designations: {
        Row: {
          created_at: string
          department_id: string | null
          id: string
          is_active: boolean
          level: number
          sort_order: number
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          department_id?: string | null
          id?: string
          is_active?: boolean
          level?: number
          sort_order?: number
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          department_id?: string | null
          id?: string
          is_active?: boolean
          level?: number
          sort_order?: number
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "designations_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "departments"
            referencedColumns: ["id"]
          },
        ]
      }
      download_items: {
        Row: {
          created_at: string
          href: string
          id: string
          note: string | null
          section: string
          sort_order: number
          status: string
          tab: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          href: string
          id?: string
          note?: string | null
          section: string
          sort_order?: number
          status?: string
          tab: string
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          href?: string
          id?: string
          note?: string | null
          section?: string
          sort_order?: number
          status?: string
          tab?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      economic_events: {
        Row: {
          actual_value: string | null
          category: string
          country: string
          created_at: string
          created_by: string | null
          description: string | null
          event_date: string
          event_name: string
          event_time: string | null
          forecast_value: string | null
          id: string
          impact: string
          previous_value: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          actual_value?: string | null
          category?: string
          country?: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          event_date: string
          event_name: string
          event_time?: string | null
          forecast_value?: string | null
          id?: string
          impact?: string
          previous_value?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          actual_value?: string | null
          category?: string
          country?: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          event_date?: string
          event_name?: string
          event_time?: string | null
          forecast_value?: string | null
          id?: string
          impact?: string
          previous_value?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      employee_documents: {
        Row: {
          created_at: string
          document_type: string
          employee_id: string
          file_url: string | null
          id: string
          notes: string | null
          title: string
          updated_at: string
          uploaded_by: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          document_type?: string
          employee_id: string
          file_url?: string | null
          id?: string
          notes?: string | null
          title: string
          updated_at?: string
          uploaded_by?: string | null
        }
        Update: {
          created_at?: string
          document_type?: string
          employee_id?: string
          file_url?: string | null
          id?: string
          notes?: string | null
          title?: string
          updated_at?: string
          uploaded_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "employee_documents_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "employee_documents_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "public_team_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      employee_exits: {
        Row: {
          created_at: string
          deductions: number | null
          employee_id: string
          exit_type: string
          fnf_total: number | null
          gratuity_amount: number | null
          handover_notes: string | null
          id: string
          last_working_day: string | null
          leave_encashment_amount: number | null
          notice_period_days: number | null
          pending_salary: number | null
          processed_at: string | null
          processed_by: string | null
          reason: string | null
          resignation_date: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          deductions?: number | null
          employee_id: string
          exit_type?: string
          fnf_total?: number | null
          gratuity_amount?: number | null
          handover_notes?: string | null
          id?: string
          last_working_day?: string | null
          leave_encashment_amount?: number | null
          notice_period_days?: number | null
          pending_salary?: number | null
          processed_at?: string | null
          processed_by?: string | null
          reason?: string | null
          resignation_date?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          deductions?: number | null
          employee_id?: string
          exit_type?: string
          fnf_total?: number | null
          gratuity_amount?: number | null
          handover_notes?: string | null
          id?: string
          last_working_day?: string | null
          leave_encashment_amount?: number | null
          notice_period_days?: number | null
          pending_salary?: number | null
          processed_at?: string | null
          processed_by?: string | null
          reason?: string | null
          resignation_date?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "employee_exits_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "employee_exits_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "public_team_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      employee_loans: {
        Row: {
          approved_by: string | null
          created_at: string
          disbursed_on: string | null
          emi_amount: number
          emis_paid: number
          employee_id: string
          id: string
          loan_type: string
          notes: string | null
          outstanding: number
          principal_amount: number
          status: string
          total_emis: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          approved_by?: string | null
          created_at?: string
          disbursed_on?: string | null
          emi_amount?: number
          emis_paid?: number
          employee_id: string
          id?: string
          loan_type?: string
          notes?: string | null
          outstanding?: number
          principal_amount?: number
          status?: string
          total_emis?: number
          updated_at?: string
        }
        Update: {
          approved_by?: string | null
          created_at?: string
          disbursed_on?: string | null
          emi_amount?: number
          emis_paid?: number
          employee_id?: string
          id?: string
          loan_type?: string
          notes?: string | null
          outstanding?: number
          principal_amount?: number
          status?: string
          total_emis?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "employee_loans_approved_by_fkey"
            columns: ["approved_by"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "employee_loans_approved_by_fkey"
            columns: ["approved_by"]
            isOneToOne: false
            referencedRelation: "public_team_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "employee_loans_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "employee_loans_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "public_team_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      employees: {
        Row: {
          bio: string | null
          created_at: string
          date_of_joining: string | null
          date_of_leaving: string | null
          department: string
          designation: string
          email: string | null
          employee_code: string | null
          employment_type: string
          full_name: string
          id: string
          is_public: boolean | null
          phone: string | null
          photo_url: string | null
          reporting_to: string | null
          sort_order: number | null
          status: string
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          bio?: string | null
          created_at?: string
          date_of_joining?: string | null
          date_of_leaving?: string | null
          department?: string
          designation?: string
          email?: string | null
          employee_code?: string | null
          employment_type?: string
          full_name: string
          id?: string
          is_public?: boolean | null
          phone?: string | null
          photo_url?: string | null
          reporting_to?: string | null
          sort_order?: number | null
          status?: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          bio?: string | null
          created_at?: string
          date_of_joining?: string | null
          date_of_leaving?: string | null
          department?: string
          designation?: string
          email?: string | null
          employee_code?: string | null
          employment_type?: string
          full_name?: string
          id?: string
          is_public?: boolean | null
          phone?: string | null
          photo_url?: string | null
          reporting_to?: string | null
          sort_order?: number | null
          status?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "employees_reporting_to_fkey"
            columns: ["reporting_to"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "employees_reporting_to_fkey"
            columns: ["reporting_to"]
            isOneToOne: false
            referencedRelation: "public_team_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      event_registrations: {
        Row: {
          attended: boolean | null
          company: string | null
          created_at: string
          email: string | null
          event_id: string
          id: string
          lead_id: string | null
          name: string
          phone: string
          status: string
        }
        ComputedFields: never
        Insert: {
          attended?: boolean | null
          company?: string | null
          created_at?: string
          email?: string | null
          event_id: string
          id?: string
          lead_id?: string | null
          name: string
          phone: string
          status?: string
        }
        Update: {
          attended?: boolean | null
          company?: string | null
          created_at?: string
          email?: string | null
          event_id?: string
          id?: string
          lead_id?: string | null
          name?: string
          phone?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_registrations_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_registrations_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
        ]
      }
      events: {
        Row: {
          campaign_id: string | null
          capacity: number | null
          created_at: string
          created_by: string | null
          description: string | null
          duration_minutes: number | null
          event_date: string
          event_time: string | null
          event_type: string
          id: string
          meeting_link: string | null
          speaker: string | null
          status: string
          title: string
          updated_at: string
          venue: string | null
        }
        ComputedFields: never
        Insert: {
          campaign_id?: string | null
          capacity?: number | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          duration_minutes?: number | null
          event_date: string
          event_time?: string | null
          event_type?: string
          id?: string
          meeting_link?: string | null
          speaker?: string | null
          status?: string
          title: string
          updated_at?: string
          venue?: string | null
        }
        Update: {
          campaign_id?: string | null
          capacity?: number | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          duration_minutes?: number | null
          event_date?: string
          event_time?: string | null
          event_type?: string
          id?: string
          meeting_link?: string | null
          speaker?: string | null
          status?: string
          title?: string
          updated_at?: string
          venue?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "events_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      excerpt_staging: {
        Row: {
          excerpt: string
          id: string
        }
        ComputedFields: never
        Insert: {
          excerpt: string
          id: string
        }
        Update: {
          excerpt?: string
          id?: string
        }
        Relationships: []
      }
      expense_claims: {
        Row: {
          amount: number
          approved_at: string | null
          approved_by: string | null
          category: string
          claim_date: string
          created_at: string
          description: string
          employee_id: string
          id: string
          notes: string | null
          receipt_url: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount?: number
          approved_at?: string | null
          approved_by?: string | null
          category?: string
          claim_date?: string
          created_at?: string
          description: string
          employee_id: string
          id?: string
          notes?: string | null
          receipt_url?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          amount?: number
          approved_at?: string | null
          approved_by?: string | null
          category?: string
          claim_date?: string
          created_at?: string
          description?: string
          employee_id?: string
          id?: string
          notes?: string | null
          receipt_url?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "expense_claims_approved_by_fkey"
            columns: ["approved_by"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "expense_claims_approved_by_fkey"
            columns: ["approved_by"]
            isOneToOne: false
            referencedRelation: "public_team_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "expense_claims_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "expense_claims_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "public_team_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      feeds: {
        Row: {
          category: string
          created_at: string
          created_by: string | null
          feed_type: Database["public"]["Enums"]["feed_type"]
          id: string
          is_rss: boolean | null
          link: string | null
          published_at: string | null
          rss_feed_url: string | null
          source: string
          status: Database["public"]["Enums"]["content_status"]
          sub_category: string | null
          summary: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_at?: string
          created_by?: string | null
          feed_type?: Database["public"]["Enums"]["feed_type"]
          id?: string
          is_rss?: boolean | null
          link?: string | null
          published_at?: string | null
          rss_feed_url?: string | null
          source: string
          status?: Database["public"]["Enums"]["content_status"]
          sub_category?: string | null
          summary?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          category?: string
          created_at?: string
          created_by?: string | null
          feed_type?: Database["public"]["Enums"]["feed_type"]
          id?: string
          is_rss?: boolean | null
          link?: string | null
          published_at?: string | null
          rss_feed_url?: string | null
          source?: string
          status?: Database["public"]["Enums"]["content_status"]
          sub_category?: string | null
          summary?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      firm_profile: {
        Row: {
          amfi_registration: string | null
          arn_number: string | null
          bank_details: Json | null
          cin: string | null
          city: string | null
          created_at: string
          email: string | null
          gstin: string | null
          id: string
          legal_name: string
          logo_url: string | null
          pan: string | null
          phone: string | null
          pincode: string | null
          registered_address: string | null
          state: string | null
          trade_name: string | null
          updated_at: string
          website: string | null
        }
        ComputedFields: never
        Insert: {
          amfi_registration?: string | null
          arn_number?: string | null
          bank_details?: Json | null
          cin?: string | null
          city?: string | null
          created_at?: string
          email?: string | null
          gstin?: string | null
          id?: string
          legal_name?: string
          logo_url?: string | null
          pan?: string | null
          phone?: string | null
          pincode?: string | null
          registered_address?: string | null
          state?: string | null
          trade_name?: string | null
          updated_at?: string
          website?: string | null
        }
        Update: {
          amfi_registration?: string | null
          arn_number?: string | null
          bank_details?: Json | null
          cin?: string | null
          city?: string | null
          created_at?: string
          email?: string | null
          gstin?: string | null
          id?: string
          legal_name?: string
          logo_url?: string | null
          pan?: string | null
          phone?: string | null
          pincode?: string | null
          registered_address?: string | null
          state?: string | null
          trade_name?: string | null
          updated_at?: string
          website?: string | null
        }
        Relationships: []
      }
      increment_letters: {
        Row: {
          created_at: string
          effective_date: string
          employee_id: string
          id: string
          increment_pct: number | null
          issued_at: string | null
          issued_by: string | null
          letter_html: string | null
          new_ctc: number
          old_ctc: number
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          effective_date: string
          employee_id: string
          id?: string
          increment_pct?: number | null
          issued_at?: string | null
          issued_by?: string | null
          letter_html?: string | null
          new_ctc?: number
          old_ctc?: number
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          effective_date?: string
          employee_id?: string
          id?: string
          increment_pct?: number | null
          issued_at?: string | null
          issued_by?: string | null
          letter_html?: string | null
          new_ctc?: number
          old_ctc?: number
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "increment_letters_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "increment_letters_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "public_team_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      internal_config: {
        Row: {
          key: string
          value: string
        }
        ComputedFields: never
        Insert: {
          key: string
          value: string
        }
        Update: {
          key?: string
          value?: string
        }
        Relationships: []
      }
      invoice_items: {
        Row: {
          amount: number
          description: string
          id: string
          invoice_id: string
          quantity: number
          sort_order: number | null
          unit_price: number
        }
        ComputedFields: never
        Insert: {
          amount?: number
          description: string
          id?: string
          invoice_id: string
          quantity?: number
          sort_order?: number | null
          unit_price?: number
        }
        Update: {
          amount?: number
          description?: string
          id?: string
          invoice_id?: string
          quantity?: number
          sort_order?: number | null
          unit_price?: number
        }
        Relationships: [
          {
            foreignKeyName: "invoice_items_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "invoices"
            referencedColumns: ["id"]
          },
        ]
      }
      invoices: {
        Row: {
          contact_id: string | null
          created_at: string
          created_by: string | null
          due_date: string | null
          id: string
          invoice_date: string
          invoice_number: string
          notes: string | null
          status: string
          subtotal: number
          tax_amount: number
          total: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          contact_id?: string | null
          created_at?: string
          created_by?: string | null
          due_date?: string | null
          id?: string
          invoice_date?: string
          invoice_number: string
          notes?: string | null
          status?: string
          subtotal?: number
          tax_amount?: number
          total?: number
          updated_at?: string
        }
        Update: {
          contact_id?: string | null
          created_at?: string
          created_by?: string | null
          due_date?: string | null
          id?: string
          invoice_date?: string
          invoice_number?: string
          notes?: string | null
          status?: string
          subtotal?: number
          tax_amount?: number
          total?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "invoices_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "crm_contacts"
            referencedColumns: ["id"]
          },
        ]
      }
      job_applications: {
        Row: {
          applied_at: string
          cover_note: string | null
          email: string
          full_name: string
          id: string
          job_id: string | null
          notes: string | null
          phone: string | null
          preferred_role: string | null
          resume_url: string | null
          reviewed_by: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          applied_at?: string
          cover_note?: string | null
          email: string
          full_name: string
          id?: string
          job_id?: string | null
          notes?: string | null
          phone?: string | null
          preferred_role?: string | null
          resume_url?: string | null
          reviewed_by?: string | null
          status?: string
        }
        Update: {
          applied_at?: string
          cover_note?: string | null
          email?: string
          full_name?: string
          id?: string
          job_id?: string | null
          notes?: string | null
          phone?: string | null
          preferred_role?: string | null
          resume_url?: string | null
          reviewed_by?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "job_applications_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "job_openings"
            referencedColumns: ["id"]
          },
        ]
      }
      job_openings: {
        Row: {
          created_at: string
          created_by: string | null
          department: string
          description: string | null
          id: string
          is_featured: boolean | null
          job_type: string
          location: string
          published_at: string | null
          requirements: string | null
          status: Database["public"]["Enums"]["content_status"]
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          department: string
          description?: string | null
          id?: string
          is_featured?: boolean | null
          job_type?: string
          location?: string
          published_at?: string | null
          requirements?: string | null
          status?: Database["public"]["Enums"]["content_status"]
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          department?: string
          description?: string | null
          id?: string
          is_featured?: boolean | null
          job_type?: string
          location?: string
          published_at?: string | null
          requirements?: string | null
          status?: Database["public"]["Enums"]["content_status"]
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      kb_articles: {
        Row: {
          body: string | null
          category: string
          category_code: string | null
          created_at: string
          created_by: string | null
          documents_required: string[] | null
          escalation_level: number | null
          escalation_trigger: string | null
          first_response_sla_hours: number | null
          helpful_count: number | null
          id: string
          impact_type: string | null
          internal_escalation_note: string | null
          is_featured: boolean | null
          issue_code: string | null
          issue_short_description: string | null
          issue_type: string | null
          owner_team: string | null
          possible_reasons: string | null
          priority: string | null
          product: string | null
          published_at: string | null
          question_variants: string[] | null
          regulatory_tag: string | null
          resolution_sla_hours: number | null
          resolution_steps: string | null
          resolution_timeline: string | null
          search_keywords: string[] | null
          short_summary: string | null
          slug: string
          status: Database["public"]["Enums"]["content_status"]
          sub_product: string | null
          suggested_article_group: string | null
          tags: string[] | null
          title: string
          updated_at: string
          view_count: number | null
          visibility: string | null
          what_to_check: string | null
          when_to_raise_ticket: string | null
        }
        ComputedFields: never
        Insert: {
          body?: string | null
          category?: string
          category_code?: string | null
          created_at?: string
          created_by?: string | null
          documents_required?: string[] | null
          escalation_level?: number | null
          escalation_trigger?: string | null
          first_response_sla_hours?: number | null
          helpful_count?: number | null
          id?: string
          impact_type?: string | null
          internal_escalation_note?: string | null
          is_featured?: boolean | null
          issue_code?: string | null
          issue_short_description?: string | null
          issue_type?: string | null
          owner_team?: string | null
          possible_reasons?: string | null
          priority?: string | null
          product?: string | null
          published_at?: string | null
          question_variants?: string[] | null
          regulatory_tag?: string | null
          resolution_sla_hours?: number | null
          resolution_steps?: string | null
          resolution_timeline?: string | null
          search_keywords?: string[] | null
          short_summary?: string | null
          slug: string
          status?: Database["public"]["Enums"]["content_status"]
          sub_product?: string | null
          suggested_article_group?: string | null
          tags?: string[] | null
          title: string
          updated_at?: string
          view_count?: number | null
          visibility?: string | null
          what_to_check?: string | null
          when_to_raise_ticket?: string | null
        }
        Update: {
          body?: string | null
          category?: string
          category_code?: string | null
          created_at?: string
          created_by?: string | null
          documents_required?: string[] | null
          escalation_level?: number | null
          escalation_trigger?: string | null
          first_response_sla_hours?: number | null
          helpful_count?: number | null
          id?: string
          impact_type?: string | null
          internal_escalation_note?: string | null
          is_featured?: boolean | null
          issue_code?: string | null
          issue_short_description?: string | null
          issue_type?: string | null
          owner_team?: string | null
          possible_reasons?: string | null
          priority?: string | null
          product?: string | null
          published_at?: string | null
          question_variants?: string[] | null
          regulatory_tag?: string | null
          resolution_sla_hours?: number | null
          resolution_steps?: string | null
          resolution_timeline?: string | null
          search_keywords?: string[] | null
          short_summary?: string | null
          slug?: string
          status?: Database["public"]["Enums"]["content_status"]
          sub_product?: string | null
          suggested_article_group?: string | null
          tags?: string[] | null
          title?: string
          updated_at?: string
          view_count?: number | null
          visibility?: string | null
          what_to_check?: string | null
          when_to_raise_ticket?: string | null
        }
        Relationships: []
      }
      leads: {
        Row: {
          assigned_to: string | null
          contact_permission: string
          context: Json | null
          converted_contact_id: string | null
          created_at: string
          email: string | null
          handoff_at: string | null
          handoff_status: string
          id: string
          lead_type: string
          name: string
          notes: string | null
          phone: string
          qualification_status: string
          source: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          assigned_to?: string | null
          contact_permission?: string
          context?: Json | null
          converted_contact_id?: string | null
          created_at?: string
          email?: string | null
          handoff_at?: string | null
          handoff_status?: string
          id?: string
          lead_type?: string
          name: string
          notes?: string | null
          phone: string
          qualification_status?: string
          source?: string
          status?: string
          updated_at?: string
        }
        Update: {
          assigned_to?: string | null
          contact_permission?: string
          context?: Json | null
          converted_contact_id?: string | null
          created_at?: string
          email?: string | null
          handoff_at?: string | null
          handoff_status?: string
          id?: string
          lead_type?: string
          name?: string
          notes?: string | null
          phone?: string
          qualification_status?: string
          source?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "leads_converted_contact_id_fkey"
            columns: ["converted_contact_id"]
            isOneToOne: false
            referencedRelation: "crm_contacts"
            referencedColumns: ["id"]
          },
        ]
      }
      leave_balances: {
        Row: {
          accrued: number
          created_at: string
          employee_id: string
          id: string
          leave_type_id: string
          opening_balance: number
          updated_at: string
          year: number
        }
        ComputedFields: never
        Insert: {
          accrued?: number
          created_at?: string
          employee_id: string
          id?: string
          leave_type_id: string
          opening_balance?: number
          updated_at?: string
          year: number
        }
        Update: {
          accrued?: number
          created_at?: string
          employee_id?: string
          id?: string
          leave_type_id?: string
          opening_balance?: number
          updated_at?: string
          year?: number
        }
        Relationships: [
          {
            foreignKeyName: "leave_balances_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "leave_balances_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "public_team_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "leave_balances_leave_type_id_fkey"
            columns: ["leave_type_id"]
            isOneToOne: false
            referencedRelation: "leave_types"
            referencedColumns: ["id"]
          },
        ]
      }
      leave_requests: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          created_at: string
          days_count: number
          employee_id: string
          end_date: string
          id: string
          leave_type_id: string
          reason: string | null
          start_date: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string
          days_count?: number
          employee_id: string
          end_date: string
          id?: string
          leave_type_id: string
          reason?: string | null
          start_date: string
          status?: string
          updated_at?: string
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string
          days_count?: number
          employee_id?: string
          end_date?: string
          id?: string
          leave_type_id?: string
          reason?: string | null
          start_date?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "leave_requests_approved_by_fkey"
            columns: ["approved_by"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "leave_requests_approved_by_fkey"
            columns: ["approved_by"]
            isOneToOne: false
            referencedRelation: "public_team_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "leave_requests_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "leave_requests_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "public_team_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "leave_requests_leave_type_id_fkey"
            columns: ["leave_type_id"]
            isOneToOne: false
            referencedRelation: "leave_types"
            referencedColumns: ["id"]
          },
        ]
      }
      leave_types: {
        Row: {
          applicable_gender: string | null
          carry_forward: boolean | null
          code: string
          created_at: string
          default_days: number
          description: string | null
          encashable: boolean | null
          id: string
          is_active: boolean
          is_paid: boolean
          max_carry_days: number | null
          min_service_days: number | null
          name: string
          sort_order: number | null
        }
        ComputedFields: never
        Insert: {
          applicable_gender?: string | null
          carry_forward?: boolean | null
          code: string
          created_at?: string
          default_days?: number
          description?: string | null
          encashable?: boolean | null
          id?: string
          is_active?: boolean
          is_paid?: boolean
          max_carry_days?: number | null
          min_service_days?: number | null
          name: string
          sort_order?: number | null
        }
        Update: {
          applicable_gender?: string | null
          carry_forward?: boolean | null
          code?: string
          created_at?: string
          default_days?: number
          description?: string | null
          encashable?: boolean | null
          id?: string
          is_active?: boolean
          is_paid?: boolean
          max_carry_days?: number | null
          min_service_days?: number | null
          name?: string
          sort_order?: number | null
        }
        Relationships: []
      }
      legal_pages: {
        Row: {
          body: string | null
          id: string
          last_reviewed_on: string | null
          published_at: string | null
          slug: string
          title: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          body?: string | null
          id?: string
          last_reviewed_on?: string | null
          published_at?: string | null
          slug: string
          title: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          body?: string | null
          id?: string
          last_reviewed_on?: string | null
          published_at?: string | null
          slug?: string
          title?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      locations: {
        Row: {
          address: string | null
          city: string
          created_at: string
          id: string
          is_active: boolean
          location_type: string
          name: string
          pincode: string | null
          sort_order: number
          state: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          city: string
          created_at?: string
          id?: string
          is_active?: boolean
          location_type?: string
          name: string
          pincode?: string | null
          sort_order?: number
          state?: string | null
          updated_at?: string
        }
        Update: {
          address?: string | null
          city?: string
          created_at?: string
          id?: string
          is_active?: boolean
          location_type?: string
          name?: string
          pincode?: string | null
          sort_order?: number
          state?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      market_holidays: {
        Row: {
          created_at: string
          created_by: string | null
          day_of_week: string | null
          holiday_date: string
          holiday_name: string
          holiday_type: string[]
          id: string
          markets: string
          notes: string | null
          status: string
          updated_at: string
          year: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          day_of_week?: string | null
          holiday_date: string
          holiday_name: string
          holiday_type?: string[]
          id?: string
          markets?: string
          notes?: string | null
          status?: string
          updated_at?: string
          year?: number
        }
        Update: {
          created_at?: string
          created_by?: string | null
          day_of_week?: string | null
          holiday_date?: string
          holiday_name?: string
          holiday_type?: string[]
          id?: string
          markets?: string
          notes?: string | null
          status?: string
          updated_at?: string
          year?: number
        }
        Relationships: []
      }
      news_items: {
        Row: {
          category: string
          created_at: string
          created_by: string | null
          id: string
          is_rss: boolean | null
          link: string | null
          published_at: string | null
          rss_feed_url: string | null
          source: string
          status: Database["public"]["Enums"]["content_status"]
          summary: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_at?: string
          created_by?: string | null
          id?: string
          is_rss?: boolean | null
          link?: string | null
          published_at?: string | null
          rss_feed_url?: string | null
          source: string
          status?: Database["public"]["Enums"]["content_status"]
          summary?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          category?: string
          created_at?: string
          created_by?: string | null
          id?: string
          is_rss?: boolean | null
          link?: string | null
          published_at?: string | null
          rss_feed_url?: string | null
          source?: string
          status?: Database["public"]["Enums"]["content_status"]
          summary?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      newsletter_subscribers: {
        Row: {
          consent_evidence: string | null
          consent_recorded_at: string | null
          consent_recorded_by: string | null
          created_at: string
          email: string
          first_name: string
          id: string
          last_name: string | null
          lead_id: string | null
          preferences: string[]
          status: string
          subscribed_at: string
          unsubscribed_at: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          consent_evidence?: string | null
          consent_recorded_at?: string | null
          consent_recorded_by?: string | null
          created_at?: string
          email: string
          first_name: string
          id?: string
          last_name?: string | null
          lead_id?: string | null
          preferences?: string[]
          status?: string
          subscribed_at?: string
          unsubscribed_at?: string | null
          updated_at?: string
        }
        Update: {
          consent_evidence?: string | null
          consent_recorded_at?: string | null
          consent_recorded_by?: string | null
          created_at?: string
          email?: string
          first_name?: string
          id?: string
          last_name?: string | null
          lead_id?: string | null
          preferences?: string[]
          status?: string
          subscribed_at?: string
          unsubscribed_at?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "newsletter_subscribers_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
        ]
      }
      newsletters: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          body: string | null
          category: string
          created_at: string
          created_by: string | null
          id: string
          preview_text: string | null
          recipient_count: number | null
          scheduled_at: string | null
          sent_at: string | null
          sent_by: string | null
          status: string
          subject: string
          target_preferences: string[] | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          body?: string | null
          category?: string
          created_at?: string
          created_by?: string | null
          id?: string
          preview_text?: string | null
          recipient_count?: number | null
          scheduled_at?: string | null
          sent_at?: string | null
          sent_by?: string | null
          status?: string
          subject: string
          target_preferences?: string[] | null
          updated_at?: string
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          body?: string | null
          category?: string
          created_at?: string
          created_by?: string | null
          id?: string
          preview_text?: string | null
          recipient_count?: number | null
          scheduled_at?: string | null
          sent_at?: string | null
          sent_by?: string | null
          status?: string
          subject?: string
          target_preferences?: string[] | null
          updated_at?: string
        }
        Relationships: []
      }
      partner_payouts: {
        Row: {
          created_at: string
          created_by: string | null
          gross_revenue: number
          id: string
          notes: string | null
          paid_date: string | null
          partner_contact_id: string
          payout_amount: number
          payout_period: string
          reference_number: string | null
          share_pct: number
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          gross_revenue?: number
          id?: string
          notes?: string | null
          paid_date?: string | null
          partner_contact_id: string
          payout_amount?: number
          payout_period: string
          reference_number?: string | null
          share_pct?: number
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          gross_revenue?: number
          id?: string
          notes?: string | null
          paid_date?: string | null
          partner_contact_id?: string
          payout_amount?: number
          payout_period?: string
          reference_number?: string | null
          share_pct?: number
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "partner_payouts_partner_contact_id_fkey"
            columns: ["partner_contact_id"]
            isOneToOne: false
            referencedRelation: "crm_contacts"
            referencedColumns: ["id"]
          },
        ]
      }
      payment_terms: {
        Row: {
          created_at: string
          days: number
          description: string | null
          id: string
          is_active: boolean
          is_default: boolean
          name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          days?: number
          description?: string | null
          id?: string
          is_active?: boolean
          is_default?: boolean
          name: string
        }
        Update: {
          created_at?: string
          days?: number
          description?: string | null
          id?: string
          is_active?: boolean
          is_default?: boolean
          name?: string
        }
        Relationships: []
      }
      payroll_entries: {
        Row: {
          basic: number
          created_at: string
          days_present: number
          employee_id: string
          esi_employee: number
          esi_employer: number
          gross: number
          hra: number
          id: string
          lop_days: number
          lta: number
          medical_allowance: number
          net_pay: number
          other_allowance: number
          payroll_run_id: string
          pf_employee: number
          pf_employer: number
          professional_tax: number
          salary_structure_id: string | null
          special_allowance: number
          tds: number
          total_deductions: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          basic?: number
          created_at?: string
          days_present?: number
          employee_id: string
          esi_employee?: number
          esi_employer?: number
          gross?: number
          hra?: number
          id?: string
          lop_days?: number
          lta?: number
          medical_allowance?: number
          net_pay?: number
          other_allowance?: number
          payroll_run_id: string
          pf_employee?: number
          pf_employer?: number
          professional_tax?: number
          salary_structure_id?: string | null
          special_allowance?: number
          tds?: number
          total_deductions?: number
          updated_at?: string
        }
        Update: {
          basic?: number
          created_at?: string
          days_present?: number
          employee_id?: string
          esi_employee?: number
          esi_employer?: number
          gross?: number
          hra?: number
          id?: string
          lop_days?: number
          lta?: number
          medical_allowance?: number
          net_pay?: number
          other_allowance?: number
          payroll_run_id?: string
          pf_employee?: number
          pf_employer?: number
          professional_tax?: number
          salary_structure_id?: string | null
          special_allowance?: number
          tds?: number
          total_deductions?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "payroll_entries_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payroll_entries_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "public_team_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payroll_entries_payroll_run_id_fkey"
            columns: ["payroll_run_id"]
            isOneToOne: false
            referencedRelation: "employee_payroll_periods"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payroll_entries_payroll_run_id_fkey"
            columns: ["payroll_run_id"]
            isOneToOne: false
            referencedRelation: "payroll_runs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payroll_entries_salary_structure_id_fkey"
            columns: ["salary_structure_id"]
            isOneToOne: false
            referencedRelation: "salary_structures"
            referencedColumns: ["id"]
          },
        ]
      }
      payroll_records: {
        Row: {
          allowances: number
          basic_salary: number
          created_at: string
          created_by: string | null
          deductions: number
          employee_id: string
          id: string
          net_pay: number
          notes: string | null
          pay_date: string
          pay_period: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          allowances?: number
          basic_salary?: number
          created_at?: string
          created_by?: string | null
          deductions?: number
          employee_id: string
          id?: string
          net_pay?: number
          notes?: string | null
          pay_date: string
          pay_period: string
          status?: string
          updated_at?: string
        }
        Update: {
          allowances?: number
          basic_salary?: number
          created_at?: string
          created_by?: string | null
          deductions?: number
          employee_id?: string
          id?: string
          net_pay?: number
          notes?: string | null
          pay_date?: string
          pay_period?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "payroll_records_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payroll_records_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "public_team_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      payroll_runs: {
        Row: {
          created_at: string
          employee_count: number
          id: string
          month: number
          processed_at: string | null
          processed_by: string | null
          status: string
          total_deductions: number
          total_esi: number
          total_gross: number
          total_lop_days: number | null
          total_net_pay: number
          total_pf: number
          updated_at: string
          working_days: number
          year: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          employee_count?: number
          id?: string
          month: number
          processed_at?: string | null
          processed_by?: string | null
          status?: string
          total_deductions?: number
          total_esi?: number
          total_gross?: number
          total_lop_days?: number | null
          total_net_pay?: number
          total_pf?: number
          updated_at?: string
          working_days?: number
          year: number
        }
        Update: {
          created_at?: string
          employee_count?: number
          id?: string
          month?: number
          processed_at?: string | null
          processed_by?: string | null
          status?: string
          total_deductions?: number
          total_esi?: number
          total_gross?: number
          total_lop_days?: number | null
          total_net_pay?: number
          total_pf?: number
          updated_at?: string
          working_days?: number
          year?: number
        }
        Relationships: []
      }
      permission_presets: {
        Row: {
          created_at: string
          department: string
          id: string
          is_default: boolean
          module_keys: string[]
          name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          department: string
          id?: string
          is_default?: boolean
          module_keys?: string[]
          name: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          department?: string
          id?: string
          is_default?: boolean
          module_keys?: string[]
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
      pipeline_stages: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          pipeline_key: string
          product_id: string | null
          sort_order: number
          stage_color: string
          stage_key: string
          stage_label: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          pipeline_key?: string
          product_id?: string | null
          sort_order?: number
          stage_color?: string
          stage_key: string
          stage_label: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          pipeline_key?: string
          product_id?: string | null
          sort_order?: number
          stage_color?: string
          stage_key?: string
          stage_label?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "pipeline_stages_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      pipeline_sub_statuses: {
        Row: {
          color_class: string
          created_at: string
          id: string
          is_active: boolean
          sort_order: number
          stage_id: string
          sub_status_key: string
          sub_status_label: string
        }
        ComputedFields: never
        Insert: {
          color_class?: string
          created_at?: string
          id?: string
          is_active?: boolean
          sort_order?: number
          stage_id: string
          sub_status_key: string
          sub_status_label: string
        }
        Update: {
          color_class?: string
          created_at?: string
          id?: string
          is_active?: boolean
          sort_order?: number
          stage_id?: string
          sub_status_key?: string
          sub_status_label?: string
        }
        Relationships: [
          {
            foreignKeyName: "pipeline_sub_statuses_stage_id_fkey"
            columns: ["stage_id"]
            isOneToOne: false
            referencedRelation: "pipeline_stages"
            referencedColumns: ["id"]
          },
        ]
      }
      poll_likes: {
        Row: {
          created_at: string
          fingerprint: string
          id: string
          poll_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          fingerprint: string
          id?: string
          poll_id: string
        }
        Update: {
          created_at?: string
          fingerprint?: string
          id?: string
          poll_id?: string
        }
        Relationships: []
      }
      poll_options: {
        Row: {
          id: string
          label: string
          poll_id: string
          sort_order: number | null
        }
        ComputedFields: never
        Insert: {
          id?: string
          label: string
          poll_id: string
          sort_order?: number | null
        }
        Update: {
          id?: string
          label?: string
          poll_id?: string
          sort_order?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "poll_options_poll_id_fkey"
            columns: ["poll_id"]
            isOneToOne: false
            referencedRelation: "polls"
            referencedColumns: ["id"]
          },
        ]
      }
      poll_votes: {
        Row: {
          created_at: string
          id: string
          option_id: string
          poll_id: string
          voter_fingerprint: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          option_id: string
          poll_id: string
          voter_fingerprint?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          option_id?: string
          poll_id?: string
          voter_fingerprint?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "poll_votes_option_id_fkey"
            columns: ["option_id"]
            isOneToOne: false
            referencedRelation: "poll_options"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "poll_votes_poll_id_fkey"
            columns: ["poll_id"]
            isOneToOne: false
            referencedRelation: "polls"
            referencedColumns: ["id"]
          },
        ]
      }
      polls: {
        Row: {
          category: string
          created_at: string
          created_by: string | null
          ends_at: string | null
          id: string
          question: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_at?: string
          created_by?: string | null
          ends_at?: string | null
          id?: string
          question: string
          status?: string
          updated_at?: string
        }
        Update: {
          category?: string
          created_at?: string
          created_by?: string | null
          ends_at?: string | null
          id?: string
          question?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      press_items: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          is_featured: boolean | null
          link: string | null
          medium: string
          published_at: string | null
          source: string
          status: Database["public"]["Enums"]["content_status"]
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          is_featured?: boolean | null
          link?: string | null
          medium?: string
          published_at?: string | null
          source: string
          status?: Database["public"]["Enums"]["content_status"]
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          is_featured?: boolean | null
          link?: string | null
          medium?: string
          published_at?: string | null
          source?: string
          status?: Database["public"]["Enums"]["content_status"]
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      products: {
        Row: {
          created_at: string
          description: string | null
          icon_name: string | null
          id: string
          is_active: boolean
          name: string
          parent_id: string | null
          slug: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          icon_name?: string | null
          id?: string
          is_active?: boolean
          name: string
          parent_id?: string | null
          slug: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          icon_name?: string | null
          id?: string
          is_active?: boolean
          name?: string
          parent_id?: string | null
          slug?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "products_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          city: string | null
          created_at: string
          crm_contact_id: string | null
          date_of_birth: string | null
          email: string | null
          full_name: string
          gender: string | null
          id: string
          kyc_status: string
          pan: string | null
          phone: string | null
          state: string | null
          status: string
          tax_status: string | null
          updated_at: string
          user_id: string
          user_type: Database["public"]["Enums"]["portal_user_type"]
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          city?: string | null
          created_at?: string
          crm_contact_id?: string | null
          date_of_birth?: string | null
          email?: string | null
          full_name?: string
          gender?: string | null
          id?: string
          kyc_status?: string
          pan?: string | null
          phone?: string | null
          state?: string | null
          status?: string
          tax_status?: string | null
          updated_at?: string
          user_id: string
          user_type?: Database["public"]["Enums"]["portal_user_type"]
        }
        Update: {
          avatar_url?: string | null
          city?: string | null
          created_at?: string
          crm_contact_id?: string | null
          date_of_birth?: string | null
          email?: string | null
          full_name?: string
          gender?: string | null
          id?: string
          kyc_status?: string
          pan?: string | null
          phone?: string | null
          state?: string | null
          status?: string
          tax_status?: string | null
          updated_at?: string
          user_id?: string
          user_type?: Database["public"]["Enums"]["portal_user_type"]
        }
        Relationships: [
          {
            foreignKeyName: "profiles_crm_contact_id_fkey"
            columns: ["crm_contact_id"]
            isOneToOne: false
            referencedRelation: "crm_contacts"
            referencedColumns: ["id"]
          },
        ]
      }
      reviews: {
        Row: {
          approved_by: string | null
          city: string | null
          country: string | null
          created_at: string
          has_video: boolean | null
          id: string
          is_featured: boolean | null
          name: string
          occupation: string | null
          published_at: string | null
          rating: number
          review: string
          review_type: string | null
          source: string | null
          status: string
          updated_at: string
          video_url: string | null
        }
        ComputedFields: never
        Insert: {
          approved_by?: string | null
          city?: string | null
          country?: string | null
          created_at?: string
          has_video?: boolean | null
          id?: string
          is_featured?: boolean | null
          name: string
          occupation?: string | null
          published_at?: string | null
          rating: number
          review: string
          review_type?: string | null
          source?: string | null
          status?: string
          updated_at?: string
          video_url?: string | null
        }
        Update: {
          approved_by?: string | null
          city?: string | null
          country?: string | null
          created_at?: string
          has_video?: boolean | null
          id?: string
          is_featured?: boolean | null
          name?: string
          occupation?: string | null
          published_at?: string | null
          rating?: number
          review?: string
          review_type?: string | null
          source?: string | null
          status?: string
          updated_at?: string
          video_url?: string | null
        }
        Relationships: []
      }
      salary_components: {
        Row: {
          calculation_type: string
          code: string
          component_type: string
          created_at: string
          default_value: number
          id: string
          is_active: boolean
          is_taxable: boolean
          name: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          calculation_type?: string
          code: string
          component_type?: string
          created_at?: string
          default_value?: number
          id?: string
          is_active?: boolean
          is_taxable?: boolean
          name: string
          sort_order?: number
        }
        Update: {
          calculation_type?: string
          code?: string
          component_type?: string
          created_at?: string
          default_value?: number
          id?: string
          is_active?: boolean
          is_taxable?: boolean
          name?: string
          sort_order?: number
        }
        Relationships: []
      }
      salary_structures: {
        Row: {
          basic: number
          created_at: string
          ctc_annual: number
          effective_from: string
          effective_to: string | null
          employee_id: string
          hra: number
          id: string
          is_esi_applicable: boolean
          is_pf_applicable: boolean
          lta: number
          medical_allowance: number
          notes: string | null
          other_allowance: number
          pf_wage_cap: number
          regime: string
          special_allowance: number
          tds_monthly: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          basic?: number
          created_at?: string
          ctc_annual?: number
          effective_from?: string
          effective_to?: string | null
          employee_id: string
          hra?: number
          id?: string
          is_esi_applicable?: boolean
          is_pf_applicable?: boolean
          lta?: number
          medical_allowance?: number
          notes?: string | null
          other_allowance?: number
          pf_wage_cap?: number
          regime?: string
          special_allowance?: number
          tds_monthly?: number
          updated_at?: string
        }
        Update: {
          basic?: number
          created_at?: string
          ctc_annual?: number
          effective_from?: string
          effective_to?: string | null
          employee_id?: string
          hra?: number
          id?: string
          is_esi_applicable?: boolean
          is_pf_applicable?: boolean
          lta?: number
          medical_allowance?: number
          notes?: string | null
          other_allowance?: number
          pf_wage_cap?: number
          regime?: string
          special_allowance?: number
          tds_monthly?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "salary_structures_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "salary_structures_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "public_team_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      service_catalog: {
        Row: {
          created_at: string
          default_rate: number
          description: string | null
          id: string
          is_active: boolean
          name: string
          sac_code: string | null
          tax_rate_id: string | null
          unit: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          default_rate?: number
          description?: string | null
          id?: string
          is_active?: boolean
          name: string
          sac_code?: string | null
          tax_rate_id?: string | null
          unit?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          default_rate?: number
          description?: string | null
          id?: string
          is_active?: boolean
          name?: string
          sac_code?: string | null
          tax_rate_id?: string | null
          unit?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "service_catalog_tax_rate_id_fkey"
            columns: ["tax_rate_id"]
            isOneToOne: false
            referencedRelation: "tax_rates"
            referencedColumns: ["id"]
          },
        ]
      }
      site_pages: {
        Row: {
          created_at: string
          description: string | null
          id: string
          maintenance_mode: boolean
          meta_description: string | null
          meta_title: string | null
          path: string
          section: string
          sort_order: number | null
          status: string
          tab_name: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          maintenance_mode?: boolean
          meta_description?: string | null
          meta_title?: string | null
          path: string
          section?: string
          sort_order?: number | null
          status?: string
          tab_name?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          maintenance_mode?: boolean
          meta_description?: string | null
          meta_title?: string | null
          path?: string
          section?: string
          sort_order?: number | null
          status?: string
          tab_name?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      site_settings: {
        Row: {
          id: string
          key: string
          updated_at: string
          updated_by: string | null
          value: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          id?: string
          key: string
          updated_at?: string
          updated_by?: string | null
          value?: NonNullable<Json>
        }
        Update: {
          id?: string
          key?: string
          updated_at?: string
          updated_by?: string | null
          value?: NonNullable<Json>
        }
        Relationships: []
      }
      staff_permissions: {
        Row: {
          allowed_modules: string[]
          created_at: string
          id: string
          preset_id: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          allowed_modules?: string[]
          created_at?: string
          id?: string
          preset_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          allowed_modules?: string[]
          created_at?: string
          id?: string
          preset_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "staff_permissions_preset_id_fkey"
            columns: ["preset_id"]
            isOneToOne: false
            referencedRelation: "permission_presets"
            referencedColumns: ["id"]
          },
        ]
      }
      statutory_challans: {
        Row: {
          amount: number
          challan_type: string
          created_at: string
          filed_by: string | null
          filed_on: string | null
          id: string
          month: number
          status: string
          updated_at: string
          year: number
        }
        ComputedFields: never
        Insert: {
          amount?: number
          challan_type: string
          created_at?: string
          filed_by?: string | null
          filed_on?: string | null
          id?: string
          month: number
          status?: string
          updated_at?: string
          year: number
        }
        Update: {
          amount?: number
          challan_type?: string
          created_at?: string
          filed_by?: string | null
          filed_on?: string | null
          id?: string
          month?: number
          status?: string
          updated_at?: string
          year?: number
        }
        Relationships: []
      }
      support_automation_rules: {
        Row: {
          actions: NonNullable<Json>
          conditions: NonNullable<Json>
          created_at: string
          description: string | null
          id: string
          is_active: boolean | null
          name: string
          sort_order: number | null
          trigger_type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          actions?: NonNullable<Json>
          conditions?: NonNullable<Json>
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean | null
          name: string
          sort_order?: number | null
          trigger_type?: string
          updated_at?: string
        }
        Update: {
          actions?: NonNullable<Json>
          conditions?: NonNullable<Json>
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean | null
          name?: string
          sort_order?: number | null
          trigger_type?: string
          updated_at?: string
        }
        Relationships: []
      }
      support_documents: {
        Row: {
          category: string
          created_at: string
          created_by: string | null
          description: string | null
          file_name: string
          file_size_kb: number | null
          file_type: string
          file_url: string
          id: string
          sort_order: number | null
          status: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          file_name: string
          file_size_kb?: number | null
          file_type?: string
          file_url: string
          id?: string
          sort_order?: number | null
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          category?: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          file_name?: string
          file_size_kb?: number | null
          file_type?: string
          file_url?: string
          id?: string
          sort_order?: number | null
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      support_escalation_matrix: {
        Row: {
          assigned_user_id: string | null
          created_at: string
          department: string
          id: string
          is_active: boolean | null
          level: number
          notification_channels: string[] | null
          product: string | null
          role_title: string
          tat_breach_hours: number
        }
        ComputedFields: never
        Insert: {
          assigned_user_id?: string | null
          created_at?: string
          department?: string
          id?: string
          is_active?: boolean | null
          level?: number
          notification_channels?: string[] | null
          product?: string | null
          role_title: string
          tat_breach_hours?: number
        }
        Update: {
          assigned_user_id?: string | null
          created_at?: string
          department?: string
          id?: string
          is_active?: boolean | null
          level?: number
          notification_channels?: string[] | null
          product?: string | null
          role_title?: string
          tat_breach_hours?: number
        }
        Relationships: []
      }
      support_issue_categories: {
        Row: {
          created_at: string
          description: string | null
          icon_name: string | null
          id: string
          is_active: boolean | null
          name: string
          slug: string
          sort_order: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          icon_name?: string | null
          id?: string
          is_active?: boolean | null
          name: string
          slug: string
          sort_order?: number | null
        }
        Update: {
          created_at?: string
          description?: string | null
          icon_name?: string | null
          id?: string
          is_active?: boolean | null
          name?: string
          slug?: string
          sort_order?: number | null
        }
        Relationships: []
      }
      support_issue_types: {
        Row: {
          auto_assign_team: string | null
          category_id: string
          created_at: string
          description: string | null
          escalation_path: Json | null
          id: string
          is_active: boolean | null
          issue_code: string
          keyword_triggers: string[] | null
          priority: string
          product: string
          regulator: string | null
          required_documents: string[] | null
          risk_tag: string | null
          sort_order: number | null
          tat_hours: number
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          auto_assign_team?: string | null
          category_id: string
          created_at?: string
          description?: string | null
          escalation_path?: Json | null
          id?: string
          is_active?: boolean | null
          issue_code: string
          keyword_triggers?: string[] | null
          priority?: string
          product?: string
          regulator?: string | null
          required_documents?: string[] | null
          risk_tag?: string | null
          sort_order?: number | null
          tat_hours?: number
          title: string
          updated_at?: string
        }
        Update: {
          auto_assign_team?: string | null
          category_id?: string
          created_at?: string
          description?: string | null
          escalation_path?: Json | null
          id?: string
          is_active?: boolean | null
          issue_code?: string
          keyword_triggers?: string[] | null
          priority?: string
          product?: string
          regulator?: string | null
          required_documents?: string[] | null
          risk_tag?: string | null
          sort_order?: number | null
          tat_hours?: number
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "support_issue_types_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "support_issue_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      support_tickets: {
        Row: {
          assigned_to: string | null
          auto_assigned: boolean | null
          channel: Database["public"]["Enums"]["ticket_channel"]
          closed_at: string | null
          contact_email: string | null
          contact_id: string | null
          contact_name: string | null
          contact_phone: string | null
          created_at: string
          created_by: string | null
          department: string | null
          description: string | null
          documents_required: string[] | null
          documents_submitted: string[] | null
          due_date: string | null
          escalation_level: number | null
          first_response_at: string | null
          id: string
          issue_category_id: string | null
          issue_code: string | null
          issue_type_id: string | null
          priority: Database["public"]["Enums"]["ticket_priority"]
          product: string | null
          regulator: string | null
          resolved_at: string | null
          risk_tag: string | null
          status: Database["public"]["Enums"]["ticket_status"]
          subject: string
          tags: string[] | null
          tat_deadline: string | null
          tat_hours: number | null
          ticket_number: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          assigned_to?: string | null
          auto_assigned?: boolean | null
          channel?: Database["public"]["Enums"]["ticket_channel"]
          closed_at?: string | null
          contact_email?: string | null
          contact_id?: string | null
          contact_name?: string | null
          contact_phone?: string | null
          created_at?: string
          created_by?: string | null
          department?: string | null
          description?: string | null
          documents_required?: string[] | null
          documents_submitted?: string[] | null
          due_date?: string | null
          escalation_level?: number | null
          first_response_at?: string | null
          id?: string
          issue_category_id?: string | null
          issue_code?: string | null
          issue_type_id?: string | null
          priority?: Database["public"]["Enums"]["ticket_priority"]
          product?: string | null
          regulator?: string | null
          resolved_at?: string | null
          risk_tag?: string | null
          status?: Database["public"]["Enums"]["ticket_status"]
          subject: string
          tags?: string[] | null
          tat_deadline?: string | null
          tat_hours?: number | null
          ticket_number?: string
          updated_at?: string
        }
        Update: {
          assigned_to?: string | null
          auto_assigned?: boolean | null
          channel?: Database["public"]["Enums"]["ticket_channel"]
          closed_at?: string | null
          contact_email?: string | null
          contact_id?: string | null
          contact_name?: string | null
          contact_phone?: string | null
          created_at?: string
          created_by?: string | null
          department?: string | null
          description?: string | null
          documents_required?: string[] | null
          documents_submitted?: string[] | null
          due_date?: string | null
          escalation_level?: number | null
          first_response_at?: string | null
          id?: string
          issue_category_id?: string | null
          issue_code?: string | null
          issue_type_id?: string | null
          priority?: Database["public"]["Enums"]["ticket_priority"]
          product?: string | null
          regulator?: string | null
          resolved_at?: string | null
          risk_tag?: string | null
          status?: Database["public"]["Enums"]["ticket_status"]
          subject?: string
          tags?: string[] | null
          tat_deadline?: string | null
          tat_hours?: number | null
          ticket_number?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "support_tickets_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "crm_contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "support_tickets_issue_category_id_fkey"
            columns: ["issue_category_id"]
            isOneToOne: false
            referencedRelation: "support_issue_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "support_tickets_issue_type_id_fkey"
            columns: ["issue_type_id"]
            isOneToOne: false
            referencedRelation: "support_issue_types"
            referencedColumns: ["id"]
          },
        ]
      }
      survey_likes: {
        Row: {
          created_at: string
          fingerprint: string
          id: string
          survey_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          fingerprint: string
          id?: string
          survey_id: string
        }
        Update: {
          created_at?: string
          fingerprint?: string
          id?: string
          survey_id?: string
        }
        Relationships: []
      }
      survey_questions: {
        Row: {
          id: string
          options: Json | null
          question: string
          question_type: string
          required: boolean | null
          sort_order: number | null
          survey_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          options?: Json | null
          question: string
          question_type?: string
          required?: boolean | null
          sort_order?: number | null
          survey_id: string
        }
        Update: {
          id?: string
          options?: Json | null
          question?: string
          question_type?: string
          required?: boolean | null
          sort_order?: number | null
          survey_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "survey_questions_survey_id_fkey"
            columns: ["survey_id"]
            isOneToOne: false
            referencedRelation: "surveys"
            referencedColumns: ["id"]
          },
        ]
      }
      survey_responses: {
        Row: {
          answers: NonNullable<Json>
          id: string
          respondent_email: string | null
          respondent_name: string | null
          submitted_at: string
          survey_id: string
        }
        ComputedFields: never
        Insert: {
          answers?: NonNullable<Json>
          id?: string
          respondent_email?: string | null
          respondent_name?: string | null
          submitted_at?: string
          survey_id: string
        }
        Update: {
          answers?: NonNullable<Json>
          id?: string
          respondent_email?: string | null
          respondent_name?: string | null
          submitted_at?: string
          survey_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "survey_responses_survey_id_fkey"
            columns: ["survey_id"]
            isOneToOne: false
            referencedRelation: "surveys"
            referencedColumns: ["id"]
          },
        ]
      }
      surveys: {
        Row: {
          category: string
          created_at: string
          created_by: string | null
          deadline_at: string | null
          description: string | null
          estimated_time: string | null
          external_url: string | null
          id: string
          status: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_at?: string
          created_by?: string | null
          deadline_at?: string | null
          description?: string | null
          estimated_time?: string | null
          external_url?: string | null
          id?: string
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          category?: string
          created_at?: string
          created_by?: string | null
          deadline_at?: string | null
          description?: string | null
          estimated_time?: string | null
          external_url?: string | null
          id?: string
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      tax_rates: {
        Row: {
          created_at: string
          description: string | null
          hsn_sac_code: string | null
          id: string
          is_active: boolean
          name: string
          rate: number
          tax_type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          hsn_sac_code?: string | null
          id?: string
          is_active?: boolean
          name: string
          rate?: number
          tax_type?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          hsn_sac_code?: string | null
          id?: string
          is_active?: boolean
          name?: string
          rate?: number
          tax_type?: string
          updated_at?: string
        }
        Relationships: []
      }
      team_members: {
        Row: {
          bio: string | null
          created_at: string
          department: string | null
          id: string
          is_active: boolean | null
          name: string
          photo_url: string | null
          position: string
          sort_order: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          bio?: string | null
          created_at?: string
          department?: string | null
          id?: string
          is_active?: boolean | null
          name: string
          photo_url?: string | null
          position: string
          sort_order?: number | null
          updated_at?: string
        }
        Update: {
          bio?: string | null
          created_at?: string
          department?: string | null
          id?: string
          is_active?: boolean | null
          name?: string
          photo_url?: string | null
          position?: string
          sort_order?: number | null
          updated_at?: string
        }
        Relationships: []
      }
      ticket_escalation_log: {
        Row: {
          created_at: string
          escalated_to_name: string | null
          escalated_to_user_id: string | null
          from_level: number | null
          id: string
          reason: string
          ticket_id: string
          to_level: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          escalated_to_name?: string | null
          escalated_to_user_id?: string | null
          from_level?: number | null
          id?: string
          reason?: string
          ticket_id: string
          to_level: number
        }
        Update: {
          created_at?: string
          escalated_to_name?: string | null
          escalated_to_user_id?: string | null
          from_level?: number | null
          id?: string
          reason?: string
          ticket_id?: string
          to_level?: number
        }
        Relationships: [
          {
            foreignKeyName: "ticket_escalation_log_ticket_id_fkey"
            columns: ["ticket_id"]
            isOneToOne: false
            referencedRelation: "support_tickets"
            referencedColumns: ["id"]
          },
        ]
      }
      ticket_feedback: {
        Row: {
          comment: string | null
          created_at: string
          follow_up_status: string
          id: string
          rating: number
          ticket_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          comment?: string | null
          created_at?: string
          follow_up_status?: string
          id?: string
          rating: number
          ticket_id: string
          user_id: string
        }
        Update: {
          comment?: string | null
          created_at?: string
          follow_up_status?: string
          id?: string
          rating?: number
          ticket_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ticket_feedback_ticket_id_fkey"
            columns: ["ticket_id"]
            isOneToOne: true
            referencedRelation: "support_tickets"
            referencedColumns: ["id"]
          },
        ]
      }
      ticket_replies: {
        Row: {
          body: string
          created_at: string
          id: string
          is_internal: boolean
          reply_by_email: string | null
          reply_by_name: string | null
          reply_by_user_id: string | null
          ticket_id: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          id?: string
          is_internal?: boolean
          reply_by_email?: string | null
          reply_by_name?: string | null
          reply_by_user_id?: string | null
          ticket_id: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          is_internal?: boolean
          reply_by_email?: string | null
          reply_by_name?: string | null
          reply_by_user_id?: string | null
          ticket_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ticket_replies_ticket_id_fkey"
            columns: ["ticket_id"]
            isOneToOne: false
            referencedRelation: "support_tickets"
            referencedColumns: ["id"]
          },
        ]
      }
      toolkit_categories: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          name: string
          slug: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          name: string
          slug: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          name?: string
          slug?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      toolkit_versions: {
        Row: {
          created_at: string
          created_by: string | null
          file_name: string
          file_path: string
          file_size_bytes: number
          file_type: string
          id: string
          storage_bucket: string
          toolkit_id: string
          version_number: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          file_name: string
          file_path: string
          file_size_bytes: number
          file_type: string
          id?: string
          storage_bucket?: string
          toolkit_id: string
          version_number: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          file_name?: string
          file_path?: string
          file_size_bytes?: number
          file_type?: string
          id?: string
          storage_bucket?: string
          toolkit_id?: string
          version_number?: string
        }
        Relationships: [
          {
            foreignKeyName: "toolkit_versions_toolkit_id_fkey"
            columns: ["toolkit_id"]
            isOneToOne: false
            referencedRelation: "toolkits"
            referencedColumns: ["id"]
          },
        ]
      }
      toolkits: {
        Row: {
          category_id: string
          cover_url: string | null
          created_at: string
          created_by: string | null
          current_version_id: string | null
          id: string
          intended_audience: string
          is_featured: boolean
          published_at: string | null
          short_description: string
          slug: string
          status: Database["public"]["Enums"]["content_status"]
          title: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          category_id: string
          cover_url?: string | null
          created_at?: string
          created_by?: string | null
          current_version_id?: string | null
          id?: string
          intended_audience: string
          is_featured?: boolean
          published_at?: string | null
          short_description: string
          slug: string
          status?: Database["public"]["Enums"]["content_status"]
          title: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          category_id?: string
          cover_url?: string | null
          created_at?: string
          created_by?: string | null
          current_version_id?: string | null
          id?: string
          intended_audience?: string
          is_featured?: boolean
          published_at?: string | null
          short_description?: string
          slug?: string
          status?: Database["public"]["Enums"]["content_status"]
          title?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "toolkits_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "toolkit_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "toolkits_current_version_id_fkey"
            columns: ["current_version_id"]
            isOneToOne: false
            referencedRelation: "toolkit_versions"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          department: Database["public"]["Enums"]["department"] | null
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          department?: Database["public"]["Enums"]["department"] | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          department?: Database["public"]["Enums"]["department"] | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      weekly_body_staging: {
        Row: {
          body: string
          id: string
        }
        ComputedFields: never
        Insert: {
          body: string
          id: string
        }
        Update: {
          body?: string
          id?: string
        }
        Relationships: []
      }
      workflow_logs: {
        Row: {
          actions_executed: NonNullable<Json>
          created_at: string
          entity_id: string
          entity_type: string
          error_message: string | null
          execution_time_ms: number | null
          id: string
          rule_id: string
          status: string
          trigger_event: string
        }
        ComputedFields: never
        Insert: {
          actions_executed?: NonNullable<Json>
          created_at?: string
          entity_id: string
          entity_type: string
          error_message?: string | null
          execution_time_ms?: number | null
          id?: string
          rule_id: string
          status?: string
          trigger_event: string
        }
        Update: {
          actions_executed?: NonNullable<Json>
          created_at?: string
          entity_id?: string
          entity_type?: string
          error_message?: string | null
          execution_time_ms?: number | null
          id?: string
          rule_id?: string
          status?: string
          trigger_event?: string
        }
        Relationships: [
          {
            foreignKeyName: "workflow_logs_rule_id_fkey"
            columns: ["rule_id"]
            isOneToOne: false
            referencedRelation: "workflow_rules"
            referencedColumns: ["id"]
          },
        ]
      }
      workflow_rules: {
        Row: {
          actions: NonNullable<Json>
          conditions: NonNullable<Json>
          created_at: string
          created_by: string | null
          description: string | null
          entity_type: string
          id: string
          is_active: boolean
          name: string
          priority: number
          trigger_event: string
          trigger_field: string | null
          trigger_value: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          actions?: NonNullable<Json>
          conditions?: NonNullable<Json>
          created_at?: string
          created_by?: string | null
          description?: string | null
          entity_type?: string
          id?: string
          is_active?: boolean
          name: string
          priority?: number
          trigger_event?: string
          trigger_field?: string | null
          trigger_value?: string | null
          updated_at?: string
        }
        Update: {
          actions?: NonNullable<Json>
          conditions?: NonNullable<Json>
          created_at?: string
          created_by?: string | null
          description?: string | null
          entity_type?: string
          id?: string
          is_active?: boolean
          name?: string
          priority?: number
          trigger_event?: string
          trigger_field?: string | null
          trigger_value?: string | null
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      article_share_totals: {
        Row: {
          article_id: string | null
          share_count: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      content_collection_public_stats: {
        Row: {
          collection_id: string | null
          has_listen: boolean | null
          has_read: boolean | null
          has_watch: boolean | null
          parts: number | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "articles_collection_id_fkey"
            columns: ["collection_id"]
            isOneToOne: false
            referencedRelation: "content_collections"
            referencedColumns: ["id"]
          },
        ]
      }
      content_story_collection_public_stats: {
        Row: {
          collection_id: string | null
          has_listen: boolean | null
          has_read: boolean | null
          has_watch: boolean | null
          parts: number | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "articles_collection_id_fkey"
            columns: ["collection_id"]
            isOneToOne: false
            referencedRelation: "content_collections"
            referencedColumns: ["id"]
          },
        ]
      }
      dashboard_fund_portfolio_catalog: {
        Row: {
          amc: string | null
          first_period: string | null
          latest_period: string | null
          observations: number | null
          scheme_key: string | null
          scheme_name: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      employee_payroll_periods: {
        Row: {
          id: string | null
          month: number | null
          working_days: number | null
          year: number | null
        }
        ComputedFields: never
        Insert: {
          id?: string | null
          month?: number | null
          working_days?: number | null
          year?: number | null
        }
        Update: {
          id?: string | null
          month?: number | null
          working_days?: number | null
          year?: number | null
        }
        Relationships: []
      }
      funds_dashboard_history: {
        Row: {
          id: string | null
          metric: string | null
          note: string | null
          period_end: string | null
          period_label: string | null
          release_date: string | null
          source_name: string | null
          source_url: string | null
          unit: string | null
          value: number | null
          verified_on: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      insights_story_posts: {
        Row: {
          category: string | null
          collection: Json | null
          collection_id: string | null
          collection_part: number | null
          companion_of: string | null
          companions: Json | null
          content_type: Database["public"]["Enums"]["post_content_type"] | null
          excerpt: string | null
          id: string | null
          is_featured: boolean | null
          item_date: string | null
          lesson_number: number | null
          lesson_title: string | null
          media_kind: string | null
          media_url: string | null
          post_type: string | null
          published_at: string | null
          read_time: string | null
          search_text: string | null
          status: Database["public"]["Enums"]["content_status"] | null
          story_dates: string[] | null
          story_kinds: string[] | null
          story_published_at: string | null
          sub_category: string | null
          tags: string[] | null
          thumbnail_url: string | null
          title: string | null
          topic_number: number | null
          topic_title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "articles_collection_id_fkey"
            columns: ["collection_id"]
            isOneToOne: false
            referencedRelation: "content_collections"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "articles_companion_of_fkey"
            columns: ["companion_of"]
            isOneToOne: false
            referencedRelation: "articles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "articles_companion_of_fkey"
            columns: ["companion_of"]
            isOneToOne: false
            referencedRelation: "insights_story_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      macro_dashboard_history: {
        Row: {
          id: string | null
          metric: string | null
          note: string | null
          period_end: string | null
          period_label: string | null
          release_date: string | null
          source_name: string | null
          source_url: string | null
          unit: string | null
          value: number | null
          verified_on: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      markets_dashboard_history: {
        Row: {
          id: string | null
          metric: string | null
          note: string | null
          period_end: string | null
          period_label: string | null
          release_date: string | null
          source_name: string | null
          source_url: string | null
          unit: string | null
          value: number | null
          verified_on: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      public_team_profiles: {
        Row: {
          department: string | null
          designation: string | null
          full_name: string | null
          id: string | null
          photo_url: string | null
          reporting_to: string | null
          sort_order: number | null
        }
        ComputedFields: never
        Insert: {
          department?: string | null
          designation?: string | null
          full_name?: string | null
          id?: string | null
          photo_url?: string | null
          reporting_to?: never
          sort_order?: number | null
        }
        Update: {
          department?: string | null
          designation?: string | null
          full_name?: string | null
          id?: string | null
          photo_url?: string | null
          reporting_to?: never
          sort_order?: number | null
        }
        Relationships: []
      }
    }
    Functions: {
      article_discovery_text: {
        Args: {
          article_excerpt: string
          article_tags: string[]
          article_title: string
        }
        Returns: string
      }
      attendance_status_for_hours: {
        Args: { _full: number; _half: number; _hours: number }
        Returns: string
      }
      can_access_agreements: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      can_work_leads: { Args: { _module: string }; Returns: boolean }
      convert_shared_lead: {
        Args: {
          _city?: string
          _lead: string
          _pan?: string
          _relationship?: Database["public"]["Enums"]["contact_relationship"]
        }
        Returns: string
      }
      create_audience_enquiry: {
        Args: {
          _evidence: string
          _id: string
          _interest: string
          _kind: string
          _phone?: string
        }
        Returns: string
      }
      create_sales_deal: {
        Args: {
          _contact: string
          _product: string
          _title: string
          _value?: number
        }
        Returns: string
      }
      dashboard_fund_amc_history: {
        Args: { requested_amc?: string }
        Returns: Json
      }
      get_article_share_count: { Args: { _article: string }; Returns: number }
      get_employee_id_for_user: { Args: { _user_id: string }; Returns: string }
      get_like_state: {
        Args: { _fp: string; _kind: string; _target: string }
        Returns: Json
      }
      get_poll_results: { Args: { _fp: string; _poll: string }; Returns: Json }
      has_department_access: {
        Args: {
          _dept: Database["public"]["Enums"]["department"]
          _user_id: string
        }
        Returns: boolean
      }
      insights_calendar_entries: {
        Args: {
          _category?: string
          _format?: string
          _kind?: string
          _month: string
          _query?: string
          _sub?: string
          _subject?: string
          _tag?: string
        }
        Returns: {
          article_count: number
          collection_id: string
          day: string
          matching_article_id: string
          matching_title: string
        }[]
      }
      insights_story_calendar_entries: {
        Args: {
          _category?: string
          _format?: string
          _kind?: string
          _month: string
          _query?: string
          _sub?: string
          _subject?: string
          _tag?: string
        }
        Returns: {
          article_count: number
          collection_id: string
          day: string
          matching_article_id: string
          matching_title: string
        }[]
      }
      is_admin: { Args: { _user_id: string }; Returns: boolean }
      is_sales_supervisor: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      is_super_admin: { Args: { _user_id: string }; Returns: boolean }
      portal_access_status: { Args: Record<PropertyKey, never>; Returns: Json }
      prune_dashboard_collection_audits: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      reconcile_dashboard_batch: {
        Args: { _rows: Json; _run: string; _source: string }
        Returns: Json
      }
      remove_like: {
        Args: { _fp: string; _kind: string; _target: string }
        Returns: undefined
      }
      renumber_course_lessons: {
        Args: { p_collection: string }
        Returns: undefined
      }
      reorder_content_collection: {
        Args: { _article_ids: string[]; _collection_id: string }
        Returns: undefined
      }
      review_dashboard_candidate: {
        Args: { _approve: boolean; _id: string; _note: string }
        Returns: undefined
      }
      search_content: {
        Args: { query_text: string; result_limit?: number }
        Returns: {
          category: string
          content_type: string
          excerpt: string
          id: string
          published_at: string
          rank: number
          title: string
          url: string
        }[]
      }
      set_owned_like: {
        Args: {
          _kind: string
          _liked: boolean
          _target: string
          _token: string
        }
        Returns: undefined
      }
      show_limit: { Args: Record<PropertyKey, never>; Returns: number }
      show_trgm: { Args: { "": string }; Returns: string[] }
      subscribe_newsletter: {
        Args: {
          _email: string
          _first_name: string
          _last_name: string
          _preferences: Json
        }
        Returns: undefined
      }
      validate_deal_transition: {
        Args: {
          _deal_id: string
          _to_stage: Database["public"]["Enums"]["crm_stage"]
          _to_sub_status: Database["public"]["Enums"]["crm_sub_status"]
        }
        Returns: Json
      }
    }
    Enums: {
      app_role: "super_admin" | "admin" | "editor"
      article_format: "Text" | "Image" | "Audio" | "Video"
      bulletin_priority: "info" | "important" | "warning" | "success"
      contact_relationship: "client" | "partner" | "principal"
      content_status: "draft" | "published" | "archived"
      crm_activity_type:
        | "call"
        | "email"
        | "meeting"
        | "note"
        | "task"
        | "follow_up"
      crm_stage: "enquiry" | "qualified" | "account" | "status"
      crm_sub_status:
        | "contacted"
        | "not_reachable"
        | "not_interested"
        | "dnd"
        | "cold"
        | "warm"
        | "hot"
        | "documentation"
        | "kyc"
        | "profile"
        | "mandate"
        | "active"
        | "dormant"
      department:
        | "marketing"
        | "sales"
        | "hr"
        | "accounts"
        | "support"
        | "legal"
      feed_type: "news" | "circular" | "awareness"
      portal_user_type: "client" | "partner"
      post_content_type: "article" | "analysis" | "awareness" | "report"
      ticket_channel: "phone" | "walk_in" | "website" | "email" | "portal"
      ticket_priority: "low" | "medium" | "high" | "urgent"
      ticket_status:
        | "open"
        | "in_progress"
        | "waiting_on_customer"
        | "resolved"
        | "closed"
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
      app_role: ["super_admin", "admin", "editor"],
      article_format: ["Text", "Image", "Audio", "Video"],
      bulletin_priority: ["info", "important", "warning", "success"],
      contact_relationship: ["client", "partner", "principal"],
      content_status: ["draft", "published", "archived"],
      crm_activity_type: [
        "call",
        "email",
        "meeting",
        "note",
        "task",
        "follow_up",
      ],
      crm_stage: ["enquiry", "qualified", "account", "status"],
      crm_sub_status: [
        "contacted",
        "not_reachable",
        "not_interested",
        "dnd",
        "cold",
        "warm",
        "hot",
        "documentation",
        "kyc",
        "profile",
        "mandate",
        "active",
        "dormant",
      ],
      department: ["marketing", "sales", "hr", "accounts", "support", "legal"],
      feed_type: ["news", "circular", "awareness"],
      portal_user_type: ["client", "partner"],
      post_content_type: ["article", "analysis", "awareness", "report"],
      ticket_channel: ["phone", "walk_in", "website", "email", "portal"],
      ticket_priority: ["low", "medium", "high", "urgent"],
      ticket_status: [
        "open",
        "in_progress",
        "waiting_on_customer",
        "resolved",
        "closed",
      ],
    },
  },
} as const

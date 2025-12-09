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
          username: string
          full_name: string | null
          avatar_url: string | null
          bio: string | null
          identity: 'lurker' | 'seeker' | 'full' | null
          role: 'explorer' | 'creator' | 'guide' | null
          interests: string[] | null
          subscription_tier: 'free' | 'premium' | null
          created_at: string | null
          updated_at: string | null
        }
        Insert: {
          id: string
          username?: string
          full_name?: string | null
          avatar_url?: string | null
          bio?: string | null
          identity?: 'lurker' | 'seeker' | 'full' | null
          role?: 'explorer' | 'creator' | 'guide' | null
          interests?: string[] | null
          subscription_tier?: 'free' | 'premium' | null
          created_at?: string | null
          updated_at?: string | null
        }
        Update: {
          id?: string
          username?: string
          full_name?: string | null
          avatar_url?: string | null
          bio?: string | null
          identity?: 'lurker' | 'seeker' | 'full' | null
          role?: 'explorer' | 'creator' | 'guide' | null
          interests?: string[] | null
          subscription_tier?: 'free' | 'premium' | null
          created_at?: string | null
          updated_at?: string | null
        }
      }
      quests: {
        Row: {
          id: string
          title: string
          description: string
          image_url: string | null
          location: string | null
          timeframe: 'A few hours' | 'A day' | 'Multiple days' | null
          budget: 'Broke' | 'Cheap' | 'Mid' | 'Baller' | null
          distance: 'Local' | 'National' | 'Global' | null
          type: 'Safe' | 'Spicy' | 'WTF' | null
          author_id: string | null
          status: string | null
          is_clone: boolean | null
          source_quest_id: string | null
          launched_by: string | null
          created_at: string | null
          updated_at: string | null
        }
        Insert: {
          id?: string
          title: string
          description: string
          image_url?: string | null
          location?: string | null
          timeframe?: 'A few hours' | 'A day' | 'Multiple days' | null
          budget?: 'Broke' | 'Cheap' | 'Mid' | 'Baller' | null
          distance?: 'Local' | 'National' | 'Global' | null
          type?: 'Safe' | 'Spicy' | 'WTF' | null
          author_id?: string | null
          status?: string | null
          is_clone?: boolean | null
          source_quest_id?: string | null
          launched_by?: string | null
          created_at?: string | null
          updated_at?: string | null
        }
        Update: {
          id?: string
          title?: string
          description?: string
          image_url?: string | null
          location?: string | null
          timeframe?: 'A few hours' | 'A day' | 'Multiple days' | null
          budget?: 'Broke' | 'Cheap' | 'Mid' | 'Baller' | null
          distance?: 'Local' | 'National' | 'Global' | null
          type?: 'Safe' | 'Spicy' | 'WTF' | null
          author_id?: string | null
          status?: string | null
          is_clone?: boolean | null
          source_quest_id?: string | null
          launched_by?: string | null
          created_at?: string | null
          updated_at?: string | null
        }
      }
      lore_logs: {
        Row: {
          id: string
          quest_id: string | null
          author_id: string | null
          content: string
          image_url: string | null
          media_url: string | null
          url: string | null
          url_title: string | null
          url_description: string | null
          location: string | null
          is_paywalled: boolean | null
          created_at: string | null
          updated_at: string | null
        }
        Insert: {
          id?: string
          quest_id?: string | null
          author_id?: string | null
          content: string
          image_url?: string | null
          media_url?: string | null
          url?: string | null
          url_title?: string | null
          url_description?: string | null
          location?: string | null
          is_paywalled?: boolean | null
          created_at?: string | null
          updated_at?: string | null
        }
        Update: {
          id?: string
          quest_id?: string | null
          author_id?: string | null
          content?: string
          image_url?: string | null
          media_url?: string | null
          url?: string | null
          url_title?: string | null
          url_description?: string | null
          location?: string | null
          is_paywalled?: boolean | null
          created_at?: string | null
          updated_at?: string | null
        }
      }
      bucket_list: {
        Row: {
          user_id: string
          quest_id: string
          created_at: string | null
        }
        Insert: {
          user_id: string
          quest_id: string
          created_at?: string | null
        }
        Update: {
          user_id?: string
          quest_id?: string
          created_at?: string | null
        }
      }
      user_follows: {
        Row: {
          follower_id: string
          following_id: string
          created_at: string | null
        }
        Insert: {
          follower_id: string
          following_id: string
          created_at?: string | null
        }
        Update: {
          follower_id?: string
          following_id?: string
          created_at?: string | null
        }
      }
      legendary_quests: {
        Row: {
          id: string
          title: string
          description: string
          image_url: string | null
          status: string | null
          created_at: string | null
          updated_at: string | null
        }
        Insert: {
          id?: string
          title: string
          description: string
          image_url?: string | null
          status?: string | null
          created_at?: string | null
          updated_at?: string | null
        }
        Update: {
          id?: string
          title?: string
          description?: string
          image_url?: string | null
          status?: string | null
          created_at?: string | null
          updated_at?: string | null
        }
      }
      quest_tags: {
        Row: {
          id: string
          name: string
          created_at: string | null
        }
        Insert: {
          id?: string
          name: string
          created_at?: string | null
        }
        Update: {
          id?: string
          name?: string
          created_at?: string | null
        }
      }
      quest_tag_relations: {
        Row: {
          quest_id: string
          tag_id: string
          created_at: string | null
        }
        Insert: {
          quest_id: string
          tag_id: string
          created_at?: string | null
        }
        Update: {
          quest_id?: string
          tag_id?: string
          created_at?: string | null
        }
      }
      digital_products: {
        Row: {
          id: string
          quest_id: string | null
          creator_id: string | null
          template_id: string | null
          name: string
          description: string | null
          price: number
          file_url: string | null
          image_url: string | null
          is_available: boolean | null
          created_at: string | null
          updated_at: string | null
        }
        Insert: {
          id?: string
          quest_id?: string | null
          creator_id?: string | null
          template_id?: string | null
          name: string
          description?: string | null
          price: number
          file_url?: string | null
          image_url?: string | null
          is_available?: boolean | null
          created_at?: string | null
          updated_at?: string | null
        }
        Update: {
          id?: string
          quest_id?: string | null
          creator_id?: string | null
          template_id?: string | null
          name?: string
          description?: string | null
          price?: number
          file_url?: string | null
          image_url?: string | null
          is_available?: boolean | null
          created_at?: string | null
          updated_at?: string | null
        }
      }
      user_preferences: {
        Row: {
          user_id: string
          theme: string | null
          notification_settings: Json | null
          created_at: string | null
          updated_at: string | null
        }
        Insert: {
          user_id: string
          theme?: string | null
          notification_settings?: Json | null
          created_at?: string | null
          updated_at?: string | null
        }
        Update: {
          user_id?: string
          theme?: string | null
          notification_settings?: Json | null
          created_at?: string | null
          updated_at?: string | null
        }
      }
    }
  }
}

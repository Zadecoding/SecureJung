export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      workspaces: {
        Row: {
          id: string;
          owner_user_id: string;
          name: string;
          slug: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          owner_user_id: string;
          name: string;
          slug: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          owner_user_id?: string;
          name?: string;
          slug?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      workspace_members: {
        Row: {
          id: string;
          workspace_id: string;
          user_id: string;
          role: "owner" | "admin" | "member";
          created_at: string;
        };
        Insert: {
          id?: string;
          workspace_id: string;
          user_id: string;
          role?: "owner" | "admin" | "member";
          created_at?: string;
        };
        Update: {
          id?: string;
          workspace_id?: string;
          user_id?: string;
          role?: "owner" | "admin" | "member";
          created_at?: string;
        };
        Relationships: [];
      };
      profiles: {
        Row: {
          id: string;
          user_id: string;
          full_name: string | null;
          avatar_url: string | null;
          plan: string;
          workspace_id: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          full_name?: string | null;
          avatar_url?: string | null;
          plan?: string;
          workspace_id?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          full_name?: string | null;
          avatar_url?: string | null;
          plan?: string;
          workspace_id?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      scans: {
        Row: {
          id: string;
          user_id: string;
          workspace_id: string | null;
          website_url: string;
          score: number;
          status: "completed" | "processing" | "failed";
          scanned_at: string;
          response_time_ms: number | null;
          notes: string | null;
          report_path: string | null;
        };
        Insert: {
          id?: string;
          user_id: string;
          workspace_id?: string | null;
          website_url: string;
          score: number;
          status?: "completed" | "processing" | "failed";
          scanned_at?: string;
          response_time_ms?: number | null;
          notes?: string | null;
          report_path?: string | null;
        };
        Update: {
          id?: string;
          user_id?: string;
          workspace_id?: string | null;
          website_url?: string;
          score?: number;
          status?: "completed" | "processing" | "failed";
          scanned_at?: string;
          response_time_ms?: number | null;
          notes?: string | null;
          report_path?: string | null;
        };
        Relationships: [];
      };
      scan_findings: {
        Row: {
          id: string;
          scan_id: string;
          category: string;
          severity: string;
          title: string;
          description: string;
          fix: string;
          evidence_json: Json | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          scan_id: string;
          category: string;
          severity: string;
          title: string;
          description: string;
          fix: string;
          evidence_json?: Json | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          scan_id?: string;
          category?: string;
          severity?: string;
          title?: string;
          description?: string;
          fix?: string;
          evidence_json?: Json | null;
          created_at?: string;
        };
        Relationships: [];
      };
      scan_recommendations: {
        Row: {
          id: string;
          scan_id: string;
          priority: number;
          title: string;
          recommendation: string;
          code_example: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          scan_id: string;
          priority: number;
          title: string;
          recommendation: string;
          code_example?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          scan_id?: string;
          priority?: number;
          title?: string;
          recommendation?: string;
          code_example?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      bookmarks: {
        Row: {
          id: string;
          user_id: string;
          finding_id: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          finding_id: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          finding_id?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      user_settings: {
        Row: {
          id: string;
          user_id: string;
          theme: string;
          notifications_enabled: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          theme?: string;
          notifications_enabled?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          theme?: string;
          notifications_enabled?: boolean;
          created_at?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}

// Hand-written to mirror supabase/migrations/*.sql exactly. If you add the
// Supabase CLI later, this can be regenerated with:
//   supabase gen types typescript --project-id <id> > types/database.ts
// Until then, keep this in sync by hand whenever a migration changes shape.

export type ProjectStatus = "UPLOADING" | "UPLOADED" | "PROCESSING" | "COMPLETED" | "FAILED";
export type ClipStatus = "PENDING" | "RENDERING" | "COMPLETED" | "FAILED";
export type JobType = "TRANSCRIBE" | "ANALYZE" | "SELECT_CLIPS" | "RENDER_CLIP" | "GENERATE_THUMBNAIL";
export type JobStatus = "QUEUED" | "PROCESSING" | "COMPLETED" | "FAILED";

export interface TranscriptSegment {
  start: number;
  end: number;
  text: string;
}

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          user_id: string;
          display_name: string | null;
          avatar_url: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          display_name?: string | null;
          avatar_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["profiles"]["Insert"]>;
      };
      projects: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          original_filename: string;
          storage_key: string | null;
          duration_seconds: number | null;
          width: number | null;
          height: number | null;
          status: ProjectStatus;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          title: string;
          original_filename: string;
          storage_key?: string | null;
          duration_seconds?: number | null;
          width?: number | null;
          height?: number | null;
          status?: ProjectStatus;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["projects"]["Insert"]>;
      };
      transcripts: {
        Row: {
          id: string;
          project_id: string;
          text: string | null;
          segments: TranscriptSegment[] | null;
          language: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          project_id: string;
          text?: string | null;
          segments?: TranscriptSegment[] | null;
          language?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["transcripts"]["Insert"]>;
      };
      clips: {
        Row: {
          id: string;
          project_id: string;
          start_time: number;
          end_time: number;
          title: string | null;
          hook: string | null;
          description: string | null;
          viral_score: number | null;
          storage_key: string | null;
          thumbnail_key: string | null;
          duration_seconds: number | null;
          status: ClipStatus;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          project_id: string;
          start_time: number;
          end_time: number;
          title?: string | null;
          hook?: string | null;
          description?: string | null;
          viral_score?: number | null;
          storage_key?: string | null;
          thumbnail_key?: string | null;
          duration_seconds?: number | null;
          status?: ClipStatus;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["clips"]["Insert"]>;
      };
      processing_jobs: {
        Row: {
          id: string;
          project_id: string;
          clip_id: string | null;
          type: JobType;
          status: JobStatus;
          progress: number;
          error_message: string | null;
          attempts: number;
          created_at: string;
          started_at: string | null;
          completed_at: string | null;
        };
        Insert: {
          id?: string;
          project_id: string;
          clip_id?: string | null;
          type: JobType;
          status?: JobStatus;
          progress?: number;
          error_message?: string | null;
          attempts?: number;
          created_at?: string;
          started_at?: string | null;
          completed_at?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["processing_jobs"]["Insert"]>;
      };
    };
  };
}

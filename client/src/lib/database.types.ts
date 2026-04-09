export type ReportStatus = 'draft' | 'complete';
export type FindingCategory = 'fact_check' | 'audio' | 'visual' | 'content' | 'compliance';
export type FindingSeverity = 'critical' | 'warning' | 'info';

export interface Report {
  id: string;
  user_id: string;
  youtube_url: string;
  video_title: string;
  video_channel: string;
  thumbnail_url: string;
  overall_score: number;
  status: ReportStatus;
  created_at: string;
  updated_at: string;
}

export interface Finding {
  id: string;
  report_id: string;
  category: FindingCategory;
  severity: FindingSeverity;
  timestamp_marker: string | null;
  title: string;
  description: string;
  is_resolved: boolean;
  created_at: string;
}

export interface Database {
  public: {
    Tables: {
      reports: {
        Row: Report;
        Insert: Omit<Report, 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Omit<Report, 'id' | 'created_at'>>;
      };
      findings: {
        Row: Finding;
        Insert: Omit<Finding, 'id' | 'created_at'>;
        Update: Partial<Omit<Finding, 'id' | 'created_at'>>;
      };
    };
  };
}

-- Create custom types
CREATE TYPE report_status AS ENUM ('draft', 'complete');
CREATE TYPE finding_category AS ENUM ('fact_check', 'audio', 'visual', 'content', 'compliance');
CREATE TYPE finding_severity AS ENUM ('critical', 'warning', 'info');

-- Create reports table
CREATE TABLE reports (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  youtube_url TEXT NOT NULL,
  video_title TEXT NOT NULL,
  video_channel TEXT NOT NULL DEFAULT '',
  thumbnail_url TEXT NOT NULL DEFAULT '',
  overall_score INTEGER NOT NULL DEFAULT 0 CHECK (overall_score >= 0 AND overall_score <= 10),
  status report_status NOT NULL DEFAULT 'draft',
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Create findings table
CREATE TABLE findings (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  report_id UUID REFERENCES reports(id) ON DELETE CASCADE NOT NULL,
  category finding_category NOT NULL,
  severity finding_severity NOT NULL,
  timestamp_marker TEXT,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  is_resolved BOOLEAN DEFAULT FALSE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Enable Row Level Security
ALTER TABLE reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE findings ENABLE ROW LEVEL SECURITY;

-- RLS Policies for reports
CREATE POLICY "Users can view their own reports"
  ON reports FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own reports"
  ON reports FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own reports"
  ON reports FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own reports"
  ON reports FOR DELETE
  USING (auth.uid() = user_id);

-- RLS Policies for findings
CREATE POLICY "Users can view findings of their reports"
  ON findings FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM reports WHERE reports.id = findings.report_id AND reports.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert findings to their reports"
  ON findings FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM reports WHERE reports.id = findings.report_id AND reports.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update findings of their reports"
  ON findings FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM reports WHERE reports.id = findings.report_id AND reports.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete findings of their reports"
  ON findings FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM reports WHERE reports.id = findings.report_id AND reports.user_id = auth.uid()
    )
  );

-- Create indexes
CREATE INDEX idx_reports_user_id ON reports(user_id);
CREATE INDEX idx_reports_created_at ON reports(created_at DESC);
CREATE INDEX idx_findings_report_id ON findings(report_id);
CREATE INDEX idx_findings_severity ON findings(severity);

-- Updated_at trigger
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_reports_updated_at
  BEFORE UPDATE ON reports
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

import { supabase } from './supabase';
import { SAMPLE_VIDEO, SAMPLE_FINDINGS } from './sample-data';

export async function seedSampleReport(userId: string): Promise<void> {
  // Check if user already has reports
  const { data: existing } = await supabase
    .from('reports')
    .select('id')
    .limit(1);

  if (existing && existing.length > 0) return;

  // Create the sample report
  const { data: report, error: reportError } = await supabase
    .from('reports')
    .insert({
      user_id: userId,
      ...SAMPLE_VIDEO,
    })
    .select()
    .single();

  if (reportError || !report) {
    console.error('Failed to seed sample report:', reportError);
    return;
  }

  // Insert sample findings
  const findingsToInsert = SAMPLE_FINDINGS.map(f => ({
    report_id: report.id,
    ...f,
  }));

  const { error: findingsError } = await supabase
    .from('findings')
    .insert(findingsToInsert);

  if (findingsError) {
    console.error('Failed to seed sample findings:', findingsError);
  }
}

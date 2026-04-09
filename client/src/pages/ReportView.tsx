import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import type { Report, Finding, FindingSeverity, FindingCategory } from '@/lib/database.types';
import { SAMPLE_CATEGORY_SCORES } from '@/lib/sample-data';
import { ScoreGauge } from '@/components/ScoreGauge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Separator } from '@/components/ui/separator';
import { getSeverityColor } from '@/lib/utils';
import {
  ChevronDown,
  ChevronRight,
  Download,
  FileText,
  ArrowLeft,
  Clock,
  ExternalLink,
} from 'lucide-react';

const CATEGORY_LABELS: Record<FindingCategory, string> = {
  fact_check: 'Fact Accuracy',
  audio: 'Audio Quality',
  visual: 'Visual Quality',
  content: 'Content Quality',
  compliance: 'Compliance',
};

export function ReportView() {
  const { id } = useParams<{ id: string }>();
  const [report, setReport] = useState<Report | null>(null);
  const [findings, setFindings] = useState<Finding[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<FindingSeverity | 'all'>('all');
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (id) loadReport();
  }, [id]);

  async function loadReport() {
    const [reportRes, findingsRes] = await Promise.all([
      supabase.from('reports').select('*').eq('id', id!).single(),
      supabase.from('findings').select('*').eq('report_id', id!).order('created_at'),
    ]);

    if (reportRes.data) setReport(reportRes.data);
    if (findingsRes.data) {
      setFindings(findingsRes.data);
      // Expand all categories by default
      const cats = new Set(findingsRes.data.map(f => f.category));
      setExpandedCategories(cats);
    }
    setLoading(false);
  }

  async function toggleResolved(findingId: string, currentValue: boolean) {
    const { error } = await supabase
      .from('findings')
      .update({ is_resolved: !currentValue })
      .eq('id', findingId);

    if (!error) {
      setFindings(prev =>
        prev.map(f => f.id === findingId ? { ...f, is_resolved: !currentValue } : f)
      );
    }
  }

  function toggleCategory(category: string) {
    setExpandedCategories(prev => {
      const next = new Set(prev);
      if (next.has(category)) next.delete(category);
      else next.add(category);
      return next;
    });
  }

  function exportMarkdown() {
    if (!report) return;
    let md = `# Video QC Report\n\n`;
    md += `**Video:** ${report.video_title}\n`;
    md += `**URL:** ${report.youtube_url}\n`;
    md += `**Channel:** ${report.video_channel}\n`;
    md += `**Overall Score:** ${report.overall_score}/10\n`;
    md += `**Date:** ${new Date(report.created_at).toLocaleDateString()}\n\n`;
    md += `---\n\n## Findings\n\n`;

    const categories = [...new Set(findings.map(f => f.category))];
    for (const cat of categories) {
      md += `### ${CATEGORY_LABELS[cat as FindingCategory] || cat}\n\n`;
      const catFindings = findings.filter(f => f.category === cat);
      for (const f of catFindings) {
        md += `- **[${f.severity.toUpperCase()}]** ${f.title}\n`;
        md += `  ${f.description}\n`;
        if (f.timestamp_marker) md += `  *Timestamp: ${f.timestamp_marker}*\n`;
        md += `  Status: ${f.is_resolved ? 'Resolved' : 'Open'}\n\n`;
      }
    }

    const blob = new Blob([md], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `report-${report.video_title.replace(/[^a-z0-9]/gi, '-').toLowerCase()}.md`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function exportPDF() {
    const element = document.getElementById('report-content');
    if (!element) return;
    // @ts-ignore
    const html2pdf = (await import('html2pdf.js')).default;
    html2pdf()
      .set({
        margin: 10,
        filename: `report-${report?.video_title?.replace(/[^a-z0-9]/gi, '-').toLowerCase() || 'report'}.pdf`,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2 },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
      })
      .from(element)
      .save();
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  if (!report) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Report not found</p>
        <Link to="/" className="text-primary hover:underline mt-2 inline-block">
          Back to Dashboard
        </Link>
      </div>
    );
  }

  const filteredFindings = filter === 'all'
    ? findings
    : findings.filter(f => f.severity === filter);

  const groupedFindings = filteredFindings.reduce((acc, f) => {
    if (!acc[f.category]) acc[f.category] = [];
    acc[f.category].push(f);
    return acc;
  }, {} as Record<string, Finding[]>);

  const criticalCount = findings.filter(f => f.severity === 'critical').length;
  const warningCount = findings.filter(f => f.severity === 'warning').length;
  const infoCount = findings.filter(f => f.severity === 'info').length;

  return (
    <div className="space-y-6 animate-fade-in" id="report-content">
      <div className="flex items-center gap-4">
        <Link to="/">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div className="flex-1">
          <h2 className="text-2xl font-bold">{report.video_title}</h2>
          <p className="text-muted-foreground">{report.video_channel}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={exportPDF}>
            <Download className="h-4 w-4 mr-2" />
            PDF
          </Button>
          <Button variant="outline" size="sm" onClick={exportMarkdown}>
            <FileText className="h-4 w-4 mr-2" />
            Markdown
          </Button>
        </div>
      </div>

      {/* Video info card */}
      <Card>
        <CardContent className="p-4">
          <div className="flex gap-4 items-start">
            {report.thumbnail_url && (
              <img
                src={report.thumbnail_url}
                alt={report.video_title}
                className="w-40 h-24 rounded-lg object-cover hidden sm:block"
              />
            )}
            <div className="flex-1 space-y-1">
              <a
                href={report.youtube_url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline inline-flex items-center gap-1 text-sm"
              >
                Open on YouTube <ExternalLink className="h-3 w-3" />
              </a>
              <p className="text-sm text-muted-foreground">
                Analyzed on {new Date(report.created_at).toLocaleDateString()}
              </p>
              <Badge variant={report.status === 'complete' ? 'success' : 'secondary'}>
                {report.status}
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Score gauges */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Quality Scores</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap justify-center gap-6 md:gap-10">
            <ScoreGauge
              score={report.overall_score}
              label="Overall"
              size={110}
            />
            {(Object.entries(CATEGORY_LABELS) as [FindingCategory, string][]).map(([key, label]) => (
              <ScoreGauge
                key={key}
                score={SAMPLE_CATEGORY_SCORES[key] || 5}
                label={label}
                size={90}
              />
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Filter bar */}
      <div className="flex items-center gap-2 flex-wrap">
        <span className="text-sm font-medium mr-2">Filter:</span>
        {[
          { value: 'all' as const, label: 'All', count: findings.length },
          { value: 'critical' as const, label: 'Critical', count: criticalCount },
          { value: 'warning' as const, label: 'Warning', count: warningCount },
          { value: 'info' as const, label: 'Info', count: infoCount },
        ].map(({ value, label, count }) => (
          <Button
            key={value}
            variant={filter === value ? 'default' : 'outline'}
            size="sm"
            onClick={() => setFilter(value)}
          >
            {label} ({count})
          </Button>
        ))}
      </div>

      {/* Findings by category */}
      <div className="space-y-3">
        {Object.entries(groupedFindings).map(([category, catFindings]) => (
          <Card key={category}>
            <button
              className="w-full p-4 flex items-center justify-between hover:bg-accent/50 transition-colors rounded-t-lg"
              onClick={() => toggleCategory(category)}
            >
              <div className="flex items-center gap-3">
                {expandedCategories.has(category) ? (
                  <ChevronDown className="h-5 w-5 text-muted-foreground" />
                ) : (
                  <ChevronRight className="h-5 w-5 text-muted-foreground" />
                )}
                <h3 className="font-semibold">
                  {CATEGORY_LABELS[category as FindingCategory] || category}
                </h3>
                <Badge variant="secondary">{catFindings.length}</Badge>
              </div>
            </button>

            {expandedCategories.has(category) && (
              <CardContent className="pt-0 space-y-3">
                <Separator />
                {catFindings.map(finding => (
                  <div
                    key={finding.id}
                    className={`p-4 rounded-lg border ${finding.is_resolved ? 'opacity-60' : ''}`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex-1 space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <Badge
                            variant={finding.severity as 'critical' | 'warning' | 'info'}
                          >
                            {finding.severity.toUpperCase()}
                          </Badge>
                          <h4 className={`font-medium ${finding.is_resolved ? 'line-through' : ''}`}>
                            {finding.title}
                          </h4>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {finding.description}
                        </p>
                        {finding.timestamp_marker && (
                          <p className="text-xs text-muted-foreground font-mono flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {finding.timestamp_marker}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </CardContent>
            )}
          </Card>
        ))}
      </div>

      {/* Action items checklist */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Action Items</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {findings
            .filter(f => f.severity !== 'info')
            .map(finding => (
              <div
                key={finding.id}
                className="flex items-center gap-3 p-2 rounded hover:bg-accent/50 transition-colors"
              >
                <Checkbox
                  checked={finding.is_resolved}
                  onCheckedChange={() => toggleResolved(finding.id, finding.is_resolved)}
                />
                <div className="flex-1">
                  <p className={`text-sm ${finding.is_resolved ? 'line-through text-muted-foreground' : ''}`}>
                    {finding.title}
                  </p>
                </div>
                <Badge variant={finding.severity as 'critical' | 'warning' | 'info'}>
                  {finding.severity}
                </Badge>
              </div>
            ))}
        </CardContent>
      </Card>
    </div>
  );
}

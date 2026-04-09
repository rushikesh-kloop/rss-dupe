import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import type { Report, Finding } from '@/lib/database.types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatDate, getScoreColor } from '@/lib/utils';
import { ArrowUpDown, ChevronUp, ChevronDown } from 'lucide-react';

type SortField = 'created_at' | 'overall_score';
type SortDir = 'asc' | 'desc';

export function History() {
  const { user } = useAuth();
  const [reports, setReports] = useState<Report[]>([]);
  const [criticalCounts, setCriticalCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [sortField, setSortField] = useState<SortField>('created_at');
  const [sortDir, setSortDir] = useState<SortDir>('desc');

  useEffect(() => {
    if (user) loadReports();
  }, [user]);

  async function loadReports() {
    const { data: reports } = await supabase
      .from('reports')
      .select('*')
      .order('created_at', { ascending: false });

    if (reports) {
      setReports(reports);

      const { data: findings } = await supabase
        .from('findings')
        .select('report_id, severity');

      if (findings) {
        const counts: Record<string, number> = {};
        findings.forEach(f => {
          if (f.severity === 'critical') {
            counts[f.report_id] = (counts[f.report_id] || 0) + 1;
          }
        });
        setCriticalCounts(counts);
      }
    }
    setLoading(false);
  }

  function handleSort(field: SortField) {
    if (sortField === field) {
      setSortDir(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDir('desc');
    }
  }

  const sortedReports = [...reports].sort((a, b) => {
    const mul = sortDir === 'asc' ? 1 : -1;
    if (sortField === 'created_at') {
      return mul * (new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
    }
    return mul * (a.overall_score - b.overall_score);
  });

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) return <ArrowUpDown className="h-4 w-4 opacity-50" />;
    return sortDir === 'asc'
      ? <ChevronUp className="h-4 w-4" />
      : <ChevronDown className="h-4 w-4" />;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h2 className="text-2xl font-bold">Report History</h2>
        <p className="text-muted-foreground">All your video quality reports</p>
      </div>

      {reports.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center text-muted-foreground">
            <p>No reports found.</p>
            <Link to="/new" className="text-primary hover:underline mt-2 inline-block">
              Create your first report
            </Link>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left p-4 text-sm font-medium text-muted-foreground">
                      Video Title
                    </th>
                    <th className="text-left p-4 text-sm font-medium text-muted-foreground">
                      <button
                        onClick={() => handleSort('created_at')}
                        className="flex items-center gap-1 hover:text-foreground transition-colors"
                      >
                        Date <SortIcon field="created_at" />
                      </button>
                    </th>
                    <th className="text-left p-4 text-sm font-medium text-muted-foreground">
                      <button
                        onClick={() => handleSort('overall_score')}
                        className="flex items-center gap-1 hover:text-foreground transition-colors"
                      >
                        Score <SortIcon field="overall_score" />
                      </button>
                    </th>
                    <th className="text-left p-4 text-sm font-medium text-muted-foreground">
                      Critical
                    </th>
                    <th className="text-left p-4 text-sm font-medium text-muted-foreground">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {sortedReports.map(report => (
                    <tr
                      key={report.id}
                      className="border-b border-border last:border-0 hover:bg-accent/50 transition-colors cursor-pointer"
                    >
                      <td className="p-4">
                        <Link
                          to={`/reports/${report.id}`}
                          className="font-medium hover:text-primary transition-colors max-w-xs truncate block"
                        >
                          {report.video_title}
                        </Link>
                      </td>
                      <td className="p-4 text-sm text-muted-foreground">
                        {formatDate(report.created_at)}
                      </td>
                      <td className="p-4">
                        <span className={`font-bold ${getScoreColor(report.overall_score)}`}>
                          {report.overall_score}/10
                        </span>
                      </td>
                      <td className="p-4">
                        {criticalCounts[report.id] ? (
                          <Badge variant="critical">
                            {criticalCounts[report.id]}
                          </Badge>
                        ) : (
                          <span className="text-sm text-muted-foreground">0</span>
                        )}
                      </td>
                      <td className="p-4">
                        <Badge variant={report.status === 'complete' ? 'success' : 'secondary'}>
                          {report.status}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

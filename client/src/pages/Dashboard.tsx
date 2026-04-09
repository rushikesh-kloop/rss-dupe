import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import type { Report, Finding } from '@/lib/database.types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { formatDate, getScoreColor } from '@/lib/utils';
import {
  FileText,
  AlertTriangle,
  TrendingUp,
  Calendar,
} from 'lucide-react';

interface Stats {
  totalReports: number;
  criticalIssues: number;
  averageScore: number;
  reportsThisMonth: number;
}

export function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState<Stats>({
    totalReports: 0,
    criticalIssues: 0,
    averageScore: 0,
    reportsThisMonth: 0,
  });
  const [recentReports, setRecentReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    loadDashboardData();
  }, [user]);

  async function loadDashboardData() {
    const { data: reports } = await supabase
      .from('reports')
      .select('*')
      .order('created_at', { ascending: false });

    if (!reports) {
      setLoading(false);
      return;
    }

    const { data: findings } = await supabase
      .from('findings')
      .select('*');

    const criticalCount = findings?.filter(f => f.severity === 'critical').length || 0;
    const avgScore = reports.length > 0
      ? Math.round(reports.reduce((sum, r) => sum + r.overall_score, 0) / reports.length * 10) / 10
      : 0;

    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const monthReports = reports.filter(r => new Date(r.created_at) >= monthStart).length;

    setStats({
      totalReports: reports.length,
      criticalIssues: criticalCount,
      averageScore: avgScore,
      reportsThisMonth: monthReports,
    });

    setRecentReports(reports.slice(0, 5));
    setLoading(false);
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  const statCards = [
    { label: 'Total Reports', value: stats.totalReports, icon: FileText, color: 'text-blue-400' },
    { label: 'Critical Issues', value: stats.criticalIssues, icon: AlertTriangle, color: 'text-red-400' },
    { label: 'Average Score', value: stats.averageScore, icon: TrendingUp, color: 'text-green-400' },
    { label: 'This Month', value: stats.reportsThisMonth, icon: Calendar, color: 'text-purple-400' },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h2 className="text-2xl font-bold">Dashboard</h2>
        <p className="text-muted-foreground">Overview of your video quality reports</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map(({ label, value, icon: Icon, color }) => (
          <Card key={label}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{label}</p>
                  <p className="text-3xl font-bold mt-1">{value}</p>
                </div>
                <Icon className={`h-8 w-8 ${color} opacity-80`} />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div>
        <h3 className="text-lg font-semibold mb-4">Recent Reports</h3>
        {recentReports.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center text-muted-foreground">
              <p>No reports yet.</p>
              <Link to="/new" className="text-primary hover:underline mt-2 inline-block">
                Create your first report
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-3">
            {recentReports.map(report => (
              <Link key={report.id} to={`/reports/${report.id}`}>
                <Card className="hover:border-primary/50 transition-colors cursor-pointer">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-4">
                      {report.thumbnail_url && (
                        <img
                          src={report.thumbnail_url}
                          alt={report.video_title}
                          className="w-24 h-14 rounded object-cover hidden sm:block"
                        />
                      )}
                      <div className="flex-1 min-w-0">
                        <h4 className="font-medium truncate">{report.video_title}</h4>
                        <p className="text-sm text-muted-foreground">
                          {formatDate(report.created_at)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`text-2xl font-bold ${getScoreColor(report.overall_score)}`}>
                          {report.overall_score}/10
                        </span>
                        <Badge variant={report.status === 'complete' ? 'success' : 'secondary'}>
                          {report.status}
                        </Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

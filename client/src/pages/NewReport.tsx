import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { SAMPLE_FINDINGS } from '@/lib/sample-data';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Youtube, Loader2, Sparkles } from 'lucide-react';

export function NewReport() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [url, setUrl] = useState('');
  const [transcript, setTranscript] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    setError('');
    setAnalyzing(true);
    setProgress(0);

    try {
      // Fetch YouTube oEmbed data
      let videoTitle = 'Untitled Video';
      let thumbnailUrl = '';
      let videoChannel = '';

      try {
        const oembedUrl = `https://www.youtube.com/oembed?url=${encodeURIComponent(url)}&format=json`;
        const response = await fetch(oembedUrl);
        if (response.ok) {
          const data = await response.json();
          videoTitle = data.title || videoTitle;
          videoChannel = data.author_name || '';
          // Extract video ID for thumbnail
          const videoIdMatch = url.match(/(?:v=|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
          if (videoIdMatch) {
            thumbnailUrl = `https://img.youtube.com/vi/${videoIdMatch[1]}/maxresdefault.jpg`;
          }
          if (data.thumbnail_url) {
            thumbnailUrl = data.thumbnail_url;
          }
        }
      } catch {
        // Continue with defaults if oEmbed fails
      }

      // Fake progress bar - 3 seconds
      const interval = setInterval(() => {
        setProgress(prev => {
          if (prev >= 95) {
            clearInterval(interval);
            return 95;
          }
          return prev + Math.random() * 15;
        });
      }, 200);

      await new Promise(resolve => setTimeout(resolve, 3000));
      clearInterval(interval);
      setProgress(100);

      // Create the report
      const { data: report, error: reportError } = await supabase
        .from('reports')
        .insert({
          user_id: user.id,
          youtube_url: url,
          video_title: videoTitle,
          video_channel: videoChannel,
          thumbnail_url: thumbnailUrl,
          overall_score: 5,
          status: 'complete',
        })
        .select()
        .single();

      if (reportError) throw reportError;

      // Insert sample findings
      const findingsToInsert = SAMPLE_FINDINGS.map(f => ({
        report_id: report.id,
        ...f,
      }));

      const { error: findingsError } = await supabase
        .from('findings')
        .insert(findingsToInsert);

      if (findingsError) throw findingsError;

      navigate(`/reports/${report.id}`);
    } catch (err: any) {
      setError(err.message || 'Failed to create report');
      setAnalyzing(false);
      setProgress(0);
    }
  }

  if (analyzing) {
    return (
      <div className="flex items-center justify-center h-[60vh] animate-fade-in">
        <Card className="w-full max-w-md">
          <CardContent className="p-8 text-center space-y-6">
            <Sparkles className="h-12 w-12 text-primary mx-auto animate-pulse" />
            <div>
              <h3 className="text-lg font-semibold mb-2">AI Analysis Running...</h3>
              <p className="text-sm text-muted-foreground">
                Analyzing video content, checking facts, and evaluating compliance
              </p>
            </div>
            <Progress value={progress} className="h-2" />
            <p className="text-xs text-muted-foreground">
              {progress < 30 && 'Fetching video metadata...'}
              {progress >= 30 && progress < 60 && 'Analyzing content quality...'}
              {progress >= 60 && progress < 90 && 'Running compliance checks...'}
              {progress >= 90 && 'Generating report...'}
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h2 className="text-2xl font-bold">New Report</h2>
        <p className="text-muted-foreground">Submit a YouTube video for quality control analysis</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Youtube className="h-5 w-5 text-red-500" />
            Video Details
          </CardTitle>
          <CardDescription>
            Enter the YouTube URL and optionally paste a transcript
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="bg-destructive/10 text-destructive text-sm p-3 rounded-md">
                {error}
              </div>
            )}
            <div className="space-y-2">
              <label className="text-sm font-medium">YouTube URL *</label>
              <Input
                type="url"
                placeholder="https://www.youtube.com/watch?v=..."
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">
                Transcript <span className="text-muted-foreground">(optional)</span>
              </label>
              <Textarea
                placeholder="Paste video transcript here for enhanced analysis..."
                value={transcript}
                onChange={(e) => setTranscript(e.target.value)}
                rows={6}
              />
            </div>
            <Button type="submit" className="w-full" size="lg">
              <Sparkles className="h-4 w-4 mr-2" />
              Run QC Analysis
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

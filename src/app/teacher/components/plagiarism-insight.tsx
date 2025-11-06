'use client';

import { useState } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { LoaderCircle, Microscope, ShieldAlert, ShieldCheck } from 'lucide-react';
import {
  analyzePlagiarism,
  type PlagiarismInsightOutput,
} from '@/ai/flows/plagiarism-insight-flow';
import { useToast } from '@/hooks/use-toast';
import { type CodeforcesData } from '@/lib/codeforces';
import { Progress } from '@/components/ui/progress';

type PlagiarismInsightProps = {
  codeforcesData: CodeforcesData | null;
  isLoading: boolean;
};

export default function PlagiarismInsight({
  codeforcesData,
  isLoading: isDataLoading,
}: PlagiarismInsightProps) {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<PlagiarismInsightOutput | null>(null);
  const { toast } = useToast();

  const handleAnalysis = async () => {
    if (!codeforcesData?.userInfo || !codeforcesData.submissions) {
      toast({
        title: 'Not enough data',
        description: 'Cannot perform analysis without user submissions.',
        variant: 'destructive',
      });
      return;
    }

    setLoading(true);
    setResult(null);

    const submissionsForAnalysis = codeforcesData.submissions.map(s => ({
        problem: {
            name: s.problem.name,
            tags: s.problem.tags,
        },
        verdict: s.verdict
    }))

    try {
      const output = await analyzePlagiarism({
        handle: codeforcesData.userInfo.handle,
        submissions: submissionsForAnalysis,
      });
      setResult(output);
    } catch (error) {
      console.error('Error analyzing plagiarism:', error);
      toast({
        title: 'Error',
        description: 'Failed to generate AI analysis. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const isDisabled = isDataLoading || !codeforcesData?.submissions?.length;

  const getScoreColor = (score: number) => {
    if (score > 66) return 'bg-destructive';
    if (score > 33) return 'bg-yellow-500';
    return 'bg-green-500';
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Microscope />
          Plagiarism & Repetition Insight
        </CardTitle>
        <CardDescription>
          AI-powered analysis of submission patterns to detect potential
          plagiarism or unusual activity.
        </CardDescription>
      </CardHeader>
      <CardContent className="min-h-[160px] flex items-center justify-center">
        {loading ? (
          <div className="flex flex-col items-center gap-2 text-muted-foreground">
            <LoaderCircle className="animate-spin" />
            <p>Analyzing submission patterns...</p>
          </div>
        ) : result ? (
          <div className="w-full space-y-4">
             <p className="text-sm text-muted-foreground">{result.insight}</p>
             <div>
                <div className="flex justify-between items-center mb-1">
                    <span className="text-xs font-medium text-muted-foreground">Concern Level</span>
                    <span className="text-sm font-bold">{result.plagiarismScore}%</span>
                </div>
                <Progress value={result.plagiarismScore} indicatorClassName={getScoreColor(result.plagiarismScore)} />
             </div>
          </div>
        ) : (
          <div className="text-center text-muted-foreground">
            {isDataLoading
              ? 'Loading user data...'
              : 'Click "Analyze" to check submission patterns.'}
          </div>
        )}
      </CardContent>
      <CardFooter>
        <Button
          onClick={handleAnalysis}
          disabled={loading || isDisabled}
          className="w-full"
        >
          {loading ? (
            <LoaderCircle className="animate-spin" />
          ) : (
            'Analyze Submissions'
          )}
        </Button>
      </CardFooter>
    </Card>
  );
}

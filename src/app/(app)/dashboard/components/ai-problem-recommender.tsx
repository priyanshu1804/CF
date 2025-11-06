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
import { BrainCircuit, LoaderCircle, ExternalLink } from 'lucide-react';
import {
  recommendProblems,
  type ProblemRecommenderOutput,
} from '@/ai/flows/problem-recommender';
import { useToast } from '@/hooks/use-toast';
import { type TopicProficiency } from './topic-analysis-chart';
import { type Problem } from '@/lib/codeforces';
import Link from 'next/link';

type AiProblemRecommenderProps = {
  topicProficiencies: TopicProficiency[];
  solvedProblems: Problem[];
  isLoading: boolean;
};

export default function AiProblemRecommender({
  topicProficiencies,
  solvedProblems,
  isLoading: isDataLoading,
}: AiProblemRecommenderProps) {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ProblemRecommenderOutput | null>(null);
  const { toast } = useToast();

  const handleGeneration = async () => {
    if (topicProficiencies.length === 0) {
      toast({
        title: 'Not enough data',
        description: 'Cannot recommend problems without topic analysis.',
        variant: 'destructive',
      });
      return;
    }

    setLoading(true);
    setResult(null);

    const weakTopics = [...topicProficiencies]
      .sort((a, b) => a.proficiency - b.proficiency)
      .slice(0, 3)
      .map((t) => t.topic);
      
    const solvedProblemNames = solvedProblems.map(p => p.name);

    try {
      const output = await recommendProblems({
        weakTopics,
        solvedProblems: solvedProblemNames,
      });
      setResult(output);
    } catch (error) {
      console.error('Error recommending problems:', error);
      toast({
        title: 'Error',
        description: 'Failed to generate AI recommendations. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const isDisabled = isDataLoading || !topicProficiencies.length;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BrainCircuit />
          AI Problem Recommender
        </CardTitle>
        <CardDescription>
          Get targeted problems to work on your weak areas.
        </CardDescription>
      </CardHeader>
      <CardContent className="min-h-[240px] flex items-center justify-center">
        {loading ? (
            <div className="flex flex-col items-center gap-2 text-muted-foreground">
                <LoaderCircle className="animate-spin" />
                <p>Generating recommendations...</p>
            </div>
        ) : result?.recommendations && result.recommendations.length > 0 ? (
          <div className="space-y-3 w-full">
            {result.recommendations.map((rec, index) => (
              <div key={index} className="bg-muted p-3 rounded-lg flex justify-between items-center text-sm">
                <div>
                    <p className="font-medium">{rec.name}</p>
                    {rec.difficulty && <p className="text-muted-foreground">Rating: {rec.difficulty}</p>}
                </div>
                <Button variant="ghost" size="icon" asChild>
                    <Link href={rec.url} target="_blank" rel="noopener noreferrer">
                        <ExternalLink className="h-4 w-4" />
                        <span className="sr-only">Open Problem</span>
                    </Link>
                </Button>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center text-muted-foreground">
            {isDataLoading
              ? 'Loading user data...'
              : 'Click "Recommend" to get personalized problems.'}
          </div>
        )}
      </CardContent>
      <CardFooter>
        <Button onClick={handleGeneration} disabled={loading || isDisabled} className="w-full">
          {loading ? (
            <LoaderCircle className="animate-spin" />
          ) : (
            'Recommend Problems'
          )}
        </Button>
      </CardFooter>
    </Card>
  );
}

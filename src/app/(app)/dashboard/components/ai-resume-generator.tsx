"use client";

import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BookUser, LoaderCircle, Download } from "lucide-react";
import {
  generateAICoderResume,
  type AICoderResumeOutput,
} from "@/ai/flows/ai-coder-resume-generator";
import { useToast } from "@/hooks/use-toast";
import { type CodeforcesData } from "@/lib/codeforces";
import { type TopicProficiency } from "./topic-analysis-chart";

type AiResumeGeneratorProps = {
    codeforcesData: CodeforcesData | null;
    topicProficiencies: TopicProficiency[];
    isLoading: boolean;
}

export default function AiResumeGenerator({ codeforcesData, topicProficiencies, isLoading: isDataLoading }: AiResumeGeneratorProps) {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AICoderResumeOutput | null>(null);
  const { toast } = useToast();

  const handleGeneration = async () => {
    if (!codeforcesData?.userInfo || !topicProficiencies.length) {
        toast({
            title: "Not enough data",
            description: "Cannot generate resume without Codeforces data and topic analysis.",
            variant: "destructive"
        })
        return;
    }

    setLoading(true);
    setResult(null);

    const sortedTopics = [...topicProficiencies].sort((a,b) => b.proficiency - a.proficiency);
    const strengths = sortedTopics.slice(0, 2).map(t => t.topic);
    const weaknesses = sortedTopics.slice(-2).map(t => t.topic);

    try {
      const output = await generateAICoderResume({
        name: codeforcesData.userInfo.handle,
        solved: codeforcesData.solvedCount,
        strengths: strengths,
        weaknesses: weaknesses,
        recommendation: `Practice 2-3 problems per day focusing on ${weaknesses.join(' and ')}.`,
      });
      setResult(output);
    } catch (error) {
      console.error("Error generating resume:", error);
      toast({
        title: "Error",
        description: "Failed to generate AI resume. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };
  
  const isDisabled = isDataLoading || !codeforcesData || !topicProficiencies.length;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BookUser />
          AI Resume for Coders
        </CardTitle>
        <CardDescription>
          Generate a short coding profile summary to showcase your skills.
        </CardDescription>
      </CardHeader>
      <CardContent className="min-h-[160px] flex items-center justify-center">
        {loading ? (
           <div className="flex flex-col items-center gap-2 text-muted-foreground">
                <LoaderCircle className="animate-spin" />
                <p>Generating resume...</p>
            </div>
        ): result?.resumeText ? (
          <div className="bg-muted p-4 rounded-lg space-y-2 text-sm text-muted-foreground whitespace-pre-wrap font-code">
              {result.resumeText}
          </div>
        ) : (
            <div className="text-center text-muted-foreground">
                {isDataLoading ? "Loading data..." : "Click Generate to create your resume."}
            </div>
        )}
      </CardContent>
      <CardFooter className="flex justify-between">
        <Button onClick={handleGeneration} disabled={loading || isDisabled}>
          {loading ? (
            <LoaderCircle className="animate-spin" />
          ) : (
            "Generate Resume"
          )}
        </Button>
        {result && (
          <Button variant="outline" size="icon" disabled>
            <Download className="h-4 w-4" />
            <span className="sr-only">Download PDF</span>
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}

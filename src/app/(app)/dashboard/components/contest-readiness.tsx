"use client";

import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Target, LoaderCircle, Sparkles, Lightbulb } from "lucide-react";
import {
  contestReadinessPredictor,
  type ContestReadinessPredictorOutput,
} from "@/ai/flows/contest-readiness-predictor";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";
import { type CodeforcesData } from "@/lib/codeforces";

type ContestReadinessProps = {
  codeforcesData: CodeforcesData | null;
  isLoading: boolean;
};

export default function ContestReadiness({ codeforcesData, isLoading: isDataLoading }: ContestReadinessProps) {
  const [loading, setLoading] = useState(false);
  const [result, setResult] =
    useState<ContestReadinessPredictorOutput | null>(null);
  const { toast } = useToast();

  const handleAnalysis = async () => {
    if (!codeforcesData?.userInfo || !codeforcesData?.ratingHistory || !codeforcesData.upcomingContest) {
        toast({
            title: "Not enough data",
            description: "Cannot analyze readiness without Codeforces data or an upcoming contest.",
            variant: "destructive"
        })
        return;
    }

    setLoading(true);
    setResult(null);

    const profileStats = `
      Rating: ${codeforcesData.userInfo.rating}, 
      Max Rating: ${codeforcesData.userInfo.maxRating},
      Solved: ${codeforcesData.solvedCount},
      Rating history length: ${codeforcesData.ratingHistory.length} contests.
    `;

    try {
      const output = await contestReadinessPredictor({
        profileStats,
        contestDetails: codeforcesData.upcomingContest.name,
      });
      setResult(output);
    } catch (error) {
      console.error("Error analyzing contest readiness:", error);
      toast({
        title: "Error",
        description: "Failed to analyze contest readiness. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const isDisabled = isDataLoading || !codeforcesData;
  const upcomingContestName = codeforcesData?.upcomingContest?.name;

  return (
    <Card className="col-span-full">
      <CardHeader className="text-center">
        <CardTitle className="flex items-center justify-center gap-2">
          <Target />
          Contest Readiness
        </CardTitle>
        <CardDescription>
          Predict your readiness for the next Codeforces contest.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {!result && (
            <div className="flex flex-col items-center text-center text-muted-foreground p-8 gap-4">
                <div>
                    <p>Click the button to analyze your readiness for</p>
                    <p className="font-semibold text-foreground">
                      {isDataLoading ? "Loading contest..." : (upcomingContestName || "No upcoming contests found")}
                    </p>
                </div>
                <Button onClick={handleAnalysis} disabled={loading || isDisabled || !upcomingContestName} className="w-full max-w-xs">
                {loading ? (
                    <LoaderCircle className="animate-spin" />
                ) : (
                    "Analyze Readiness"
                )}
                </Button>
            </div>
        )}

        {result && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
            <div className="flex flex-col items-center">
              <p className="text-sm text-muted-foreground">Readiness Score</p>
              <p className="text-7xl font-bold text-primary">
                {result.readinessPercentage}%
              </p>
              <Progress value={result.readinessPercentage} className="w-full mt-2" />
            </div>
            <div className="space-y-4">
                <Alert>
                <Sparkles className="h-4 w-4" />
                <AlertTitle>Analysis</AlertTitle>
                <AlertDescription>{result.reasons}</AlertDescription>
                </Alert>
                <Alert>
                <Lightbulb className="h-4 w-4" />
                <AlertTitle>Suggestions</AlertTitle>
                <AlertDescription>{result.suggestions}</AlertDescription>
                </Alert>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

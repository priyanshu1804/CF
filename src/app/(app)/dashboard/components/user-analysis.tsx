'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Overview } from './overview';
import { Activity, CheckCircle, Users, Crown } from 'lucide-react';
import { TopicAnalysisChart, type TopicProficiency } from './topic-analysis-chart';
import ContestReadiness from './contest-readiness';
import SmartLearningPath from './smart-learning-path';
import AiResumeGenerator from './ai-resume-generator';
import AICoachChatbot from './ai-coach-chatbot';
import { useFirestore, useMemoFirebase, useUser } from '@/firebase';
import { doc } from 'firebase/firestore';
import { useDoc } from '@/firebase/firestore/use-doc';
import { useEffect, useState, useMemo } from 'react';
import { fetchCodeforcesData, type CodeforcesData, type Submission, type Problem } from '@/lib/codeforces';
import { Skeleton } from '@/components/ui/skeleton';
import { analyzeTopicProficiency } from '@/ai/flows/topic-proficiency-analyzer';
import AiProblemRecommender from './ai-problem-recommender';

function DashboardCard({
  title,
  icon,
  value,
  description,
  isLoading,
}: {
  title: string;
  icon: React.ReactNode;
  value: React.ReactNode;
  description: React.ReactNode;
  isLoading: boolean;
}) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        {icon}
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <>
            <Skeleton className="h-8 w-24 mb-1" />
            <Skeleton className="h-4 w-32" />
          </>
        ) : (
          <>
            <div className="text-2xl font-bold">{value}</div>
            <p className="text-xs text-muted-foreground">{description}</p>
          </>
        )}
      </CardContent>
    </Card>
  );
}

export default function UserAnalysis({ userId }: { userId: string }) {
  const firestore = useFirestore();
  const [codeforcesData, setCodeforcesData] = useState<CodeforcesData | null>(null);
  const [topicProficiencies, setTopicProficiencies] = useState<TopicProficiency[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const userDocRef = useMemoFirebase(() => {
    if (!userId || !firestore) return null;
    return doc(firestore, 'users', userId);
  }, [userId, firestore]);

  const { data: userData, isLoading: isUserDataLoading } = useDoc<{
    codeforcesHandle: string;
    username: string;
  }>(userDocRef);

  useEffect(() => {
    if (isUserDataLoading) {
      setLoading(true);
      return;
    }
    if (userData?.codeforcesHandle) {
      setLoading(true);
      setError(null);
      fetchCodeforcesData(userData.codeforcesHandle)
        .then(async (data) => {
          setCodeforcesData(data);
          if (data.submissions && data.submissions.length > 0) {
            try {
              const proficiencyData = await analyzeTopicProficiency({submissions: data.submissions});
              setTopicProficiencies(proficiencyData.analysis);
            } catch (aiError) {
              console.error("AI Topic Analysis failed: ", aiError);
            }
          }
        })
        .catch((err) => {
          console.error(err);
          setError('Failed to fetch Codeforces data. Please check the handle and try again.');
        })
        .finally(() => {
          setLoading(false);
        });
    } else if (!isUserDataLoading) {
      setLoading(false);
      setError('Codeforces handle not found. Please set it in your profile.');
    }
  }, [userId, userData, isUserDataLoading]);
  
  const isLoading = loading || isUserDataLoading;

  const lastRatingChange =
    codeforcesData?.ratingHistory && codeforcesData.ratingHistory.length > 1
      ? codeforcesData.ratingHistory[codeforcesData.ratingHistory.length - 1].newRating -
        codeforcesData.ratingHistory[codeforcesData.ratingHistory.length - 2].newRating
      : 0;
      
  const solvedProblems: Problem[] = useMemo(() => {
    if (!codeforcesData?.submissions) return [];
    const solved = new Map<string, Problem>();
    codeforcesData.submissions.forEach((sub: Submission) => {
      if (sub.verdict === 'OK') {
        const problemId = `${sub.problem.contestId}-${sub.problem.index}`;
        if (!solved.has(problemId)) {
          solved.set(problemId, sub.problem);
        }
      }
    });
    return Array.from(solved.values());
  }, [codeforcesData?.submissions]);


  return (
    <>
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">
          My Dashboard
        </h1>
      </div>
      {error && (
        <Card className="bg-destructive text-destructive-foreground">
          <CardHeader>
            <CardTitle>Error</CardTitle>
          </CardHeader>
          <CardContent>
            <p>{error}</p>
          </CardContent>
        </Card>
      )}
      <div className="grid gap-4 md:grid-cols-2 md:gap-8 lg:grid-cols-4">
        <DashboardCard
          title="Rating"
          icon={<Activity className="h-4 w-4 text-muted-foreground" />}
          value={codeforcesData?.userInfo?.rating ?? 'N/A'}
          description={
            lastRatingChange >= 0
              ? `+${lastRatingChange} since last contest`
              : `${lastRatingChange} since last contest`
          }
          isLoading={isLoading}
        />
        <DashboardCard
          title="Problems Solved"
          icon={<CheckCircle className="h-4 w-4 text-muted-foreground" />}
          value={solvedProblems.length > 0 ? `${solvedProblems.length}` : 'N/A'}
          description="Total unique problems solved"
          isLoading={isLoading}
        />
        <DashboardCard
          title="Max Rating"
          icon={<Crown className="h-4 w-4 text-muted-foreground" />}
          value={codeforcesData?.userInfo?.maxRating ?? 'N/A'}
          description={codeforcesData?.userInfo?.maxRank ?? 'Unranked'}
          isLoading={isLoading}
        />
        <DashboardCard
          title="Rank"
          icon={<Users className="h-4 w-4 text-muted-foreground" />}
          value={codeforcesData?.userInfo?.rank ?? 'N/A'}
          description="Current rank"
          isLoading={isLoading}
        />
      </div>
      <div className="grid gap-4 md:gap-8 lg:grid-cols-2 xl:grid-cols-3 mt-4">
        <Card className="xl:col-span-2">
          <CardHeader>
            <CardTitle>Overview</CardTitle>
          </CardHeader>
          <CardContent className="pl-2">
            {isLoading ? (
                <div className="h-[350px] w-full flex items-center justify-center">
                    <Skeleton className="h-full w-full" />
                </div>
            ) : (
                <Overview ratingHistory={codeforcesData?.ratingHistory?.map(r => ({...r, handle: userData?.username || 'User'}))} />
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Topic Analysis</CardTitle>
            <CardDescription>
              Strengths and weaknesses across different topics.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
                <div className="h-[300px] w-full flex items-center justify-center">
                     <Skeleton className="h-full w-full" />
                </div>
             ) : (
                <TopicAnalysisChart data={topicProficiencies} />
             )}
          </CardContent>
        </Card>
      </div>
      <div className="grid gap-4 md:gap-8 lg:grid-cols-2 xl:grid-cols-3 mt-4">
          <SmartLearningPath topicProficiencies={topicProficiencies} isLoading={isLoading} />
          <AiProblemRecommender 
              topicProficiencies={topicProficiencies} 
              solvedProblems={solvedProblems}
              isLoading={isLoading}
          />
          <AiResumeGenerator codeforcesData={codeforcesData} topicProficiencies={topicProficiencies} isLoading={isLoading}/>
      </div>
      <div className="grid gap-4 md:gap-8 mt-4">
        <ContestReadiness 
          codeforcesData={codeforcesData} 
          isLoading={isLoading} 
        />
      </div>
      <AICoachChatbot />
    </>
  );
}

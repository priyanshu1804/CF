
import { NextResponse } from 'next/server';

// Interfaces from the original codeforces.ts - needed for type safety on the server
export interface UserInfo {
  lastName: string;
  country: string;
  lastOnlineTimeSeconds: number;
  city: string;
  rating: number;
  friendOfCount: number;
  titlePhoto: string;
  handle: string;
  avatar: string;
  firstName: string;
  contribution: number;
  organization: string;
  rank: string;
  maxRating: number;
  registrationTimeSeconds: number;
  maxRank: string;
}

export interface RatingChange {
  contestId: number;
  contestName: string;
  handle: string;
  rank: number;
  ratingUpdateTimeSeconds: number;
  oldRating: number;
  newRating: number;
}

export interface Submission {
    id: number;
    contestId?: number;
    creationTimeSeconds: number;
    relativeTimeSeconds: number;
    problem: Problem;
    author: Author;
    programmingLanguage: string;
    verdict?: string;
    testset?: string;
    passedTestCount: number;
    timeConsumedMillis: number;
    memoryConsumedBytes: number;
}

export interface Problem {
    contestId?: number;
    index: string;
    name: string;
    type: string;
    points?: number;
    rating?: number;
    tags: string[];
}

export interface Author {
    contestId?: number;
    members: Member[];
    participantType: string;
    ghost: boolean;
    room?: number;
    startTimeSeconds?: number;
}

export interface Member {
    handle: string;
}

export interface Contest {
  id: number;
  name: string;
  type: 'CF' | 'IOI' | 'ICPC';
  phase: 'BEFORE' | 'CODING' | 'PENDING_SYSTEM_TEST' | 'SYSTEM_TEST' | 'FINISHED';
  frozen: boolean;
  durationSeconds: number;
  startTimeSeconds: number;
  relativeTimeSeconds: number;
}


export interface CodeforcesData {
    userInfo: UserInfo | null;
    ratingHistory: RatingChange[] | null;
    solvedCount: number;
    submissions: Submission[] | null;
    upcomingContest: Contest | null;
}

// Server-side fetching logic, moved from the original lib file
async function fetchFromApi<T>(endpoint: string): Promise<T> {
    const url = `https://codeforces.com/api/${endpoint}`;
    try {
      const response = await fetch(url, { cache: 'no-store' });
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      if (data.status !== 'OK') {
        throw new Error(`Codeforces API error: ${data.comment}`);
      }
      return data.result;
    } catch (error) {
      console.error(`Failed to fetch ${endpoint}:`, error);
      throw error;
    }
}

async function fetchWithHandle<T>(endpoint: string, handle: string): Promise<T> {
    return fetchFromApi(`${endpoint}?handle=${handle}`);
}

async function fetchWithHandles<T>(endpoint: string, handle: string): Promise<T> {
    return fetchFromApi(`${endpoint}?handles=${handle}`);
}

export async function fetchContestList(): Promise<Contest[]> {
    return fetchFromApi<Contest[]>('contest.list');
}

// The GET handler for the API route
export async function GET(
  request: Request,
  context: { params: { handle: string } }
) {
  const { handle } = context.params;

  try {
    const [userInfoResult, ratingHistoryResult, statusResult, contestListResult] = await Promise.allSettled([
      fetchWithHandles<UserInfo[]>('user.info', handle),
      fetchWithHandle<RatingChange[]>('user.rating', handle),
      fetchWithHandle<Submission[]>('user.status', handle),
      fetchContestList(),
    ]);

    const getData = <T>(result: PromiseSettledResult<T>): T | null => {
        return result.status === 'fulfilled' ? result.value : null;
    }

    const userInfo = getData(userInfoResult);
    const ratingHistory = getData(ratingHistoryResult);
    const submissions = getData(statusResult);
    const contestList = getData(contestListResult);

    const solvedProblems = new Set();
    if (submissions) {
        submissions.forEach(submission => {
            if (submission.verdict === 'OK') {
                const problemId = `${submission.problem.contestId}-${submission.problem.index}`;
                solvedProblems.add(problemId);
            }
        });
    }

    const upcomingContest = contestList
        ?.filter(c => c.phase === 'BEFORE')
        .sort((a,b) => a.startTimeSeconds - b.startTimeSeconds)[0] || null;

    const data: CodeforcesData = {
      userInfo: userInfo?.[0] || null,
      ratingHistory: ratingHistory || [],
      solvedCount: solvedProblems.size,
      submissions: submissions || [],
      upcomingContest: upcomingContest,
    };

    return NextResponse.json(data);
  } catch (error) {
    console.error(`Failed to fetch Codeforces data for ${handle}:`, error);
    return NextResponse.json({ error: 'Failed to fetch Codeforces data' }, { status: 500 });
  }
}

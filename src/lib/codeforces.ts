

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

export async function fetchCodeforcesData(handle: string): Promise<CodeforcesData> {
  try {
    // Call the internal API route instead of the external Codeforces API
    const response = await fetch(`/api/codeforces/${handle}`);
    if (!response.ok) {
      throw new Error(`Failed to fetch data from proxy: ${response.statusText}`);
    }
    const data: CodeforcesData = await response.json();
    return data;
  } catch (error) {
    console.error(`Failed to fetch Codeforces data for ${handle}:`, error);
    // In case of an error, return a default structure
    return {
      userInfo: null,
      ratingHistory: [],
      solvedCount: 0,
      submissions: [],
      upcomingContest: null,
    };
  }
}

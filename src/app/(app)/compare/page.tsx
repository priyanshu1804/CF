'use client';

import { useState, useMemo, useEffect } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useUser, useFirestore, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { useDoc } from '@/firebase/firestore/use-doc';
import { fetchCodeforcesData, type CodeforcesData } from '@/lib/codeforces';
import { Skeleton } from '@/components/ui/skeleton';
import { Search, Users, Activity, CheckCircle, Crown } from 'lucide-react';
import { Overview } from '../dashboard/components/overview';
import { type RatingChange } from '@/lib/codeforces';

function ComparisonStatCard({
  title,
  icon,
  userValue,
  friendValue,
  isLoading,
}: {
  title: string;
  icon: React.ReactNode;
  userValue: React.ReactNode;
  friendValue: React.ReactNode;
  isLoading: boolean;
}) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        {icon}
      </CardHeader>
      <CardContent className="grid grid-cols-2 gap-4 divide-x">
        <div className="text-center">
          <p className="text-xs text-muted-foreground">You</p>
          {isLoading ? (
            <Skeleton className="h-7 w-20 mx-auto mt-1" />
          ) : (
            <div className="text-2xl font-bold">{userValue}</div>
          )}
        </div>
        <div className="text-center">
          <p className="text-xs text-muted-foreground">Friend</p>
          {isLoading ? (
            <Skeleton className="h-7 w-20 mx-auto mt-1" />
          ) : (
            <div className="text-2xl font-bold">{friendValue}</div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

export default function ComparePage() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  
  const [currentUserData, setCurrentUserData] = useState<CodeforcesData | null>(null);
  const [friendData, setFriendData] = useState<CodeforcesData | null>(null);
  
  const [friendHandle, setFriendHandle] = useState('');
  const [searchedHandle, setSearchedHandle] = useState('');

  const [loadingCurrentUser, setLoadingCurrentUser] = useState(true);
  const [loadingFriend, setLoadingFriend] = useState(false);
  
  const [error, setError] = useState<string | null>(null);

  const userDocRef = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return doc(firestore, 'users', user.uid);
  }, [user, firestore]);

  const { data: userData, isLoading: isUserDataLoading } = useDoc<{
    codeforcesHandle: string;
  }>(userDocRef);

  useEffect(() => {
    const fetchCurrentUserData = async () => {
      if (isUserLoading || isUserDataLoading) {
        setLoadingCurrentUser(true);
        return;
      }
      
      if (user && userData?.codeforcesHandle) {
        setLoadingCurrentUser(true);
        setError(null);
        try {
          const data = await fetchCodeforcesData(userData.codeforcesHandle);
          setCurrentUserData(data);
        } catch {
          setError('Failed to fetch your Codeforces data.');
        } finally {
          setLoadingCurrentUser(false);
        }
      } else if (user && !userData?.codeforcesHandle) {
        setError('Your Codeforces handle is not set. Please set it in your profile.');
        setLoadingCurrentUser(false);
      }
    };
  
    fetchCurrentUserData();
  }, [user, userData, isUserLoading, isUserDataLoading]);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!friendHandle) return;

    setLoadingFriend(true);
    setFriendData(null);
    setError(null);
    setSearchedHandle(friendHandle);

    try {
      const data = await fetchCodeforcesData(friendHandle);
      if (!data.userInfo) {
        setError(`Could not find Codeforces user: ${friendHandle}`);
      }
      setFriendData(data);
    } catch (err) {
      setError(`Failed to fetch data for ${friendHandle}.`);
    } finally {
      setLoadingFriend(false);
    }
  };

  const combinedRatingHistory: (RatingChange & {handle: string})[] = useMemo(() => {
    const history: (RatingChange & {handle: string})[] = [];
    if(currentUserData?.ratingHistory) {
        history.push(...currentUserData.ratingHistory.map(r => ({...r, handle: 'You'})))
    }
    if(friendData?.ratingHistory) {
        history.push(...friendData.ratingHistory.map(r => ({...r, handle: searchedHandle})))
    }
    return history.sort((a,b) => a.ratingUpdateTimeSeconds - b.ratingUpdateTimeSeconds);
  }, [currentUserData, friendData, searchedHandle]);
  
  const isLoading = loadingCurrentUser || loadingFriend;

  return (
    <>
      <div className="flex flex-col items-center gap-4">
        <div className="flex items-center gap-2">
            <Users className="h-6 w-6" />
            <h1 className="text-3xl font-bold">Compare with Friends</h1>
        </div>
        <Card className="w-full max-w-lg">
          <CardContent className="p-4">
            <form onSubmit={handleSearch} className="flex gap-2">
              <Input
                placeholder="Enter friend's Codeforces handle..."
                value={friendHandle}
                onChange={(e) => setFriendHandle(e.target.value)}
              />
              <Button type="submit" disabled={loadingFriend}>
                <Search className="h-4 w-4" />
                <span className="sr-only">Search</span>
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>

      {error && (
        <Card className="bg-destructive text-destructive-foreground mt-4">
          <CardHeader>
            <CardTitle>Error</CardTitle>
          </CardHeader>
          <CardContent>
            <p>{error}</p>
          </CardContent>
        </Card>
      )}

      {searchedHandle && (
        <>
            <div className="grid gap-4 md:grid-cols-2 md:gap-8 lg:grid-cols-3 mt-4">
                <ComparisonStatCard 
                    title="Rating"
                    icon={<Activity className="h-4 w-4 text-muted-foreground" />}
                    userValue={currentUserData?.userInfo?.rating ?? 'N/A'}
                    friendValue={friendData?.userInfo?.rating ?? 'N/A'}
                    isLoading={isLoading}
                />
                 <ComparisonStatCard 
                    title="Problems Solved"
                    icon={<CheckCircle className="h-4 w-4 text-muted-foreground" />}
                    userValue={currentUserData?.solvedCount ?? 'N/A'}
                    friendValue={friendData?.solvedCount ?? 'N/A'}
                    isLoading={isLoading}
                />
                 <ComparisonStatCard 
                    title="Max Rating"
                    icon={<Crown className="h-4 w-4 text-muted-foreground" />}
                    userValue={currentUserData?.userInfo?.maxRating ?? 'N/A'}
                    friendValue={friendData?.userInfo?.maxRating ?? 'N/A'}
                    isLoading={isLoading}
                />
            </div>
             <div className="mt-4 md:mt-8">
                <Card>
                    <CardHeader>
                        <CardTitle>Combined Rating History</CardTitle>
                        <CardDescription>
                            A visual comparison of your rating journeys.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                         {isLoading ? (
                            <div className="h-[350px] w-full flex items-center justify-center">
                                <Skeleton className="h-full w-full" />
                            </div>
                        ) : (
                            <Overview ratingHistory={combinedRatingHistory} />
                        )}
                    </CardContent>
                </Card>
             </div>
        </>
      )}
    </>
  );
}

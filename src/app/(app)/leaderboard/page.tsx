'use client';

import { useState, useEffect, useMemo } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { useCollection } from '@/firebase/firestore/use-collection';
import { ExternalLink, LoaderCircle, Search, Trophy } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import Link from 'next/link';

type LeaderboardUser = {
  id: string;
  handle: string;
  rating: number;
  collegeName: string;
  avatar: string;
};

function LeaderboardRow({
  user,
  rank,
}: {
  user: LeaderboardUser;
  rank: number;
}) {
  const getRankColor = (rank: number) => {
    if (rank === 1) return 'text-yellow-400';
    if (rank === 2) return 'text-gray-400';
    if (rank === 3) return 'text-orange-400';
    return 'text-muted-foreground';
  };

  return (
    <TableRow className="group">
      <TableCell className="w-16 text-center">
        {rank <= 3 ? (
          <Trophy className={`h-6 w-6 inline-block ${getRankColor(rank)}`} />
        ) : (
          <span className="font-bold text-lg">{rank}</span>
        )}
      </TableCell>
      <TableCell>
        <div className="flex items-center gap-3">
          <Avatar className="h-9 w-9">
            <AvatarImage src={user.avatar} alt={user.handle} />
            <AvatarFallback>{user.handle.charAt(0).toUpperCase()}</AvatarFallback>
          </Avatar>
          <div className="font-medium">{user.handle}</div>
        </div>
      </TableCell>
      <TableCell className="text-right font-semibold text-primary">
        {user.rating}
      </TableCell>
       <TableCell className="text-right">
        <Button asChild variant="ghost" size="icon" className="opacity-0 group-hover:opacity-100 transition-opacity">
            <Link href={`/analysis/${user.id}`}>
                <ExternalLink className="h-4 w-4" />
                <span className="sr-only">View Analysis</span>
            </Link>
        </Button>
      </TableCell>
    </TableRow>
  );
}

export default function LeaderboardPage() {
  const firestore = useFirestore();
  const [collegeName, setCollegeName] = useState('');
  const [searchedCollege, setSearchedCollege] = useState('');
  const [loading, setLoading] = useState(false);

  const leaderboardQuery = useMemoFirebase(() => {
    if (!firestore || !searchedCollege) return null;
    return query(
      collection(firestore, 'leaderboard'),
      where('collegeName', '==', searchedCollege)
    );
  }, [firestore, searchedCollege]);

  const {
    data: users,
    isLoading: usersLoading,
    error,
  } = useCollection<LeaderboardUser>(leaderboardQuery);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!collegeName) return;
    setSearchedCollege(collegeName);
  };

  const sortedUsers = useMemo(() => {
    if (!users) return [];
    return [...users].sort((a, b) => b.rating - a.rating);
  }, [users]);
  
  const isLoading = usersLoading || loading;

  return (
    <>
      <div className="flex flex-col items-center gap-4">
        <div className="flex items-center gap-2">
          <Trophy className="h-6 w-6" />
          <h1 className="text-3xl font-bold">College Leaderboard</h1>
        </div>
        <Card className="w-full max-w-lg">
          <CardContent className="p-4">
            <form onSubmit={handleSearch} className="flex gap-2">
              <Input
                placeholder="Enter college name..."
                value={collegeName}
                onChange={(e) => setCollegeName(e.target.value)}
              />
              <Button type="submit" disabled={isLoading}>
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
            <p>Could not load leaderboard. Please check security rules.</p>
          </CardContent>
        </Card>
      )}

      {searchedCollege && (
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Leaderboard for {searchedCollege}</CardTitle>
            <CardDescription>
              See who is at the top of the ranks at your college.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-16 text-center">Rank</TableHead>
                  <TableHead>Player</TableHead>
                  <TableHead className="text-right">Rating</TableHead>
                  <TableHead className="w-16 text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <TableRow key={i}>
                      <TableCell><Skeleton className="h-8 w-8 rounded-full mx-auto" /></TableCell>
                      <TableCell><Skeleton className="h-6 w-32" /></TableCell>
                      <TableCell><Skeleton className="h-6 w-20 ml-auto" /></TableCell>
                      <TableCell><Skeleton className="h-8 w-8 ml-auto" /></TableCell>
                    </TableRow>
                  ))
                ) : sortedUsers.length > 0 ? (
                  sortedUsers.map((user, index) => (
                    <LeaderboardRow
                      key={user.id}
                      user={user}
                      rank={index + 1}
                    />
                  ))
                ) : (
                  <TableRow>
                    <TableCell
                      colSpan={4}
                      className="h-24 text-center text-muted-foreground"
                    >
                      No users found for this college.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </>
  );
}

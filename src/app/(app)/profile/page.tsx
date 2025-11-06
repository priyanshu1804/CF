'use client';

import { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { useUser, useFirestore, useMemoFirebase } from '@/firebase';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { useDoc } from '@/firebase/firestore/use-doc';
import { useToast } from '@/hooks/use-toast';
import { LoaderCircle } from 'lucide-react';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { fetchCodeforcesData } from '@/lib/codeforces';

export default function ProfilePage() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();

  const [codeforcesHandle, setCodeforcesHandle] = useState('');
  const [collegeName, setCollegeName] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const userDocRef = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return doc(firestore, 'users', user.uid);
  }, [user, firestore]);

  const { data: userData, isLoading: isUserDataLoading } = useDoc<{
    codeforcesHandle: string;
    collegeName: string;
  }>(userDocRef);

  useEffect(() => {
    if (userData) {
      setCodeforcesHandle(userData.codeforcesHandle || '');
      setCollegeName(userData.collegeName || '');
    }
  }, [userData]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !firestore) {
      toast({
        title: 'Error',
        description: 'You must be logged in to save settings.',
        variant: 'destructive',
      });
      return;
    }
    if (!codeforcesHandle) {
      toast({
        title: 'Error',
        description: 'Codeforces handle cannot be empty.',
        variant: 'destructive',
      });
      return;
    }

    setIsSaving(true);

    try {
      // Fetch latest CF data to ensure rating is up-to-date
      const cfData = await fetchCodeforcesData(codeforcesHandle);
      if (!cfData.userInfo) {
        throw new Error('Could not validate Codeforces handle.');
      }
      
      const userDocRef = doc(firestore, 'users', user.uid);
      const dataToSave = {
        id: user.uid,
        email: user.email,
        username: user.displayName,
        codeforcesHandle: codeforcesHandle,
        collegeName: collegeName,
      };

      await setDoc(userDocRef, dataToSave, { merge: true });

      // Now, update the public leaderboard document
      const leaderboardDocRef = doc(firestore, 'leaderboard', user.uid);
      await setDoc(leaderboardDocRef, {
        handle: cfData.userInfo.handle,
        rating: cfData.userInfo.rating,
        collegeName: collegeName,
        avatar: cfData.userInfo.avatar,
      }, { merge: true });

      toast({
        title: 'Success',
        description: 'Your settings have been saved.',
      });

    } catch (serverError: any) {
      if (serverError instanceof FirestorePermissionError) {
         errorEmitter.emit('permission-error', serverError);
      } else {
        toast({
            title: 'Error Saving Profile',
            description: serverError.message || 'An unexpected error occurred.',
            variant: 'destructive'
        })
      }
    } finally {
      setIsSaving(false);
    }
  };

  const isLoading = isUserLoading || isUserDataLoading;

  return (
    <div className="grid gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Profile</CardTitle>
          <CardDescription>Update your account settings.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" value={user?.email || ''} disabled />
            </div>
            <div className="space-y-2">
              <Label htmlFor="handle">Codeforces Handle</Label>
              <Input
                id="handle"
                value={codeforcesHandle}
                onChange={(e) => setCodeforcesHandle(e.target.value)}
                placeholder="e.g., tourist"
                disabled={isLoading || isSaving}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="college">College Name</Label>
              <Input
                id="college"
                value={collegeName}
                onChange={(e) => setCollegeName(e.target.value)}
                placeholder="e.g., MIT"
                disabled={isLoading || isSaving}
              />
            </div>
            <Button type="submit" disabled={isLoading || isSaving}>
              {isSaving ? (
                <LoaderCircle className="animate-spin" />
              ) : (
                'Save Changes'
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

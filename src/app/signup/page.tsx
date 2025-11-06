'use client';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Code, Github, Chrome } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import {
  useAuth,
  useUser,
  useFirestore,
} from '@/firebase';
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  updateProfile,
} from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { fetchCodeforcesData } from '@/lib/codeforces';
import { useToast } from '@/hooks/use-toast';


export default function SignupPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [codeforcesHandle, setCodeforcesHandle] = useState('');
  const [collegeName, setCollegeName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSigningUp, setIsSigningUp] = useState(false);
  const auth = useAuth();
  const firestore = useFirestore();
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const { toast } = useToast();

  useEffect(() => {
    if (user) {
      router.push('/dashboard');
    }
  }, [user, router]);

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password || !codeforcesHandle || !collegeName) {
      setError('Please fill in all fields.');
      return;
    }
    setIsSigningUp(true);
    setError(null);
    try {
      // Step 1: Validate Codeforces handle
      const cfData = await fetchCodeforcesData(codeforcesHandle);
      if (!cfData.userInfo) {
        throw new Error(`Codeforces user "${codeforcesHandle}" not found.`);
      }

      // Step 2: Create Firebase Auth user
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );
      const createdUser = userCredential.user;
      await updateProfile(createdUser, { displayName: codeforcesHandle });

      // Step 3: Save user data to 'users' collection
      const userDocRef = doc(firestore, 'users', createdUser.uid);
      await setDoc(
        userDocRef,
        {
          id: createdUser.uid,
          email: createdUser.email,
          username: codeforcesHandle,
          codeforcesHandle: codeforcesHandle,
          collegeName: collegeName,
        },
        { merge: true }
      );

       // Step 4: Save public data to 'leaderboard' collection
       const leaderboardDocRef = doc(firestore, 'leaderboard', createdUser.uid);
       await setDoc(leaderboardDocRef, {
         handle: cfData.userInfo.handle,
         rating: cfData.userInfo.rating,
         collegeName: collegeName,
         avatar: cfData.userInfo.avatar,
       });

      // Navigation is handled by the useEffect hook
    } catch (error: any) {
      setError(error.message);
    } finally {
      setIsSigningUp(false);
    }
  };

  const handleGoogleSignIn = async () => {
    // We will implement this after we have a way to collect the Codeforces handle
    // for Google sign-in users.
    setError('Google Sign-In is not yet supported for sign-up.');
  };

  if (isUserLoading || user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        Loading...
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-background">
      <div className="w-full max-w-md p-4">
        <Link href="/" className="flex justify-center items-center mb-8">
          <Code className="h-8 w-8 text-primary" />
          <h1 className="ml-2 text-2xl font-bold text-foreground font-headline">
            Codeforces Guru
          </h1>
        </Link>
        <Card className="shadow-2xl">
          <CardHeader className="space-y-1 text-center">
            <CardTitle className="text-2xl">Create a Student Account</CardTitle>
            <CardDescription>
              Start your journey to becoming a Codeforces master
            </CardDescription>
          </CardHeader>
          <form onSubmit={handleSignup}>
            <CardContent className="grid gap-4">
              <div className="grid grid-cols-2 gap-6">
                <Button variant="outline" type="button" disabled>
                  <Github className="mr-2 h-4 w-4" />
                  Github
                </Button>
                <Button
                  variant="outline"
                  type="button"
                  onClick={handleGoogleSignIn}
                  disabled={isSigningUp}
                >
                  <Chrome className="mr-2 h-4 w-4" />
                  Google
                </Button>
              </div>
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-card px-2 text-muted-foreground">
                    Or continue with
                  </span>
                </div>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="username">Codeforces Handle</Label>
                <Input
                  id="username"
                  type="text"
                  placeholder="tourist"
                  value={codeforcesHandle}
                  onChange={(e) => setCodeforcesHandle(e.target.value)}
                  disabled={isSigningUp}
                />
              </div>
               <div className="grid gap-2">
                <Label htmlFor="college">College Name</Label>
                <Input
                  id="college"
                  type="text"
                  placeholder="MIT"
                  value={collegeName}
                  onChange={(e) => setCollegeName(e.target.value)}
                  disabled={isSigningUp}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="m@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={isSigningUp}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={isSigningUp}
                />
              </div>
              {error && <p className="text-destructive text-sm">{error}</p>}
            </CardContent>
            <CardFooter className="flex flex-col gap-4">
              <Button className="w-full" type="submit" disabled={isSigningUp}>
                {isSigningUp ? 'Creating account...' : 'Create Account'}
              </Button>
               <div className="text-xs text-center text-muted-foreground">
                  Are you a Teacher? <Link href="/teacher/signup" className="underline underline-offset-2 hover:text-primary">Sign Up Here</Link>
                </div>
              <p className="text-xs text-center text-muted-foreground">
                Already have an account?{' '}
                <Link
                  href="/login"
                  className="underline underline-offset-2 hover:text-primary"
                >
                  Login
                </Link>
              </p>
            </CardFooter>
          </form>
        </Card>
      </div>
    </div>
  );
}

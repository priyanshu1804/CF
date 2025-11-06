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
  updateProfile,
} from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';


export default function TeacherSignupPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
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
      router.push('/teacher/dashboard');
    }
  }, [user, router]);

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password || !name || !collegeName) {
      setError('Please fill in all fields.');
      return;
    }
    setIsSigningUp(true);
    setError(null);
    try {
      // Step 1: Create Firebase Auth user
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );
      const createdUser = userCredential.user;
      await updateProfile(createdUser, { displayName: name });

      // Step 2: Save teacher data to 'teachers' collection
      const teacherDocRef = doc(firestore, 'teachers', createdUser.uid);
      await setDoc(
        teacherDocRef,
        {
          id: createdUser.uid,
          email: createdUser.email,
          name: name,
          collegeName: collegeName,
        },
        { merge: true }
      );

      toast({
        title: "Account Created",
        description: "Your teacher account has been successfully created."
      })
      // Navigation is handled by the useEffect hook

    } catch (error: any) {
      setError(error.message);
    } finally {
      setIsSigningUp(false);
    }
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
            <CardTitle className="text-2xl">Create a Teacher Account</CardTitle>
            <CardDescription>
              Join to monitor your students' progress.
            </CardDescription>
          </CardHeader>
          <form onSubmit={handleSignup}>
            <CardContent className="grid gap-4">
               <div className="grid gap-2">
                <Label htmlFor="name">Full Name</Label>
                <Input
                  id="name"
                  type="text"
                  placeholder="John Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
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
              <p className="text-xs text-center text-muted-foreground">
                Already have a teacher account?{' '}
                <Link
                  href="/teacher/login"
                  className="underline underline-offset-2 hover:text-primary"
                >
                  Login
                </Link>
              </p>
               <p className="text-xs text-center text-muted-foreground">
                Are you a student?{' '}
                <Link
                  href="/signup"
                  className="underline underline-offset-2 hover:text-primary"
                >
                  Sign up here
                </Link>
              </p>
            </CardFooter>
          </form>
        </Card>
      </div>
    </div>
  );
}

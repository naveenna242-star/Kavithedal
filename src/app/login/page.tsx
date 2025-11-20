
'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { LogIn } from 'lucide-react';
import { useAuth, useFirestore } from '@/firebase';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const { toast } = useToast();
  const auth = useAuth();
  const firestore = useFirestore();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    if (email === 'naveenna242@gmail.com' && password === 'naveen123##') {
      try {
        const userCredential = await signInWithEmailAndPassword(auth, 'naveenna242@gmail.com', password);
        const userRef = doc(firestore, 'users', userCredential.user.uid);
        await setDoc(userRef, { isAdmin: true }, { merge: true });

        toast({
          title: 'Admin Login Successful',
          description: 'Welcome back, Admin!',
        });
        router.push('/admin');
      } catch (error: any) {
        if (error.code === 'auth/user-not-found') {
          try {
            const userCredential = await createUserWithEmailAndPassword(auth, 'naveenna242@gmail.com', password);
            const user = userCredential.user;
            const userRef = doc(firestore, 'users', user.uid);
            const now = new Date().toISOString();
            await setDoc(userRef, {
                id: user.uid,
                name: 'Admin',
                email: user.email,
                isAdmin: true,
                signupDate: now,
                lastLogin: now,
            });
            toast({
              title: 'Admin Account Created & Logged In',
              description: 'Welcome, Admin!',
            });
            router.push('/admin');
          } catch (creationError: any) {
              toast({
                variant: 'destructive',
                title: 'Admin Login Failed',
                description: creationError.message || 'Could not create or log in as admin.',
              });
          }
        } else {
             toast({
              variant: 'destructive',
              title: 'Admin Login Failed',
              description: error.message || 'Could not log in as admin.',
            });
        }
      } finally {
        setIsLoading(false);
      }
      return;
    }


    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const userRef = doc(firestore, 'users', userCredential.user.uid);
      await updateDoc(userRef, { lastLogin: new Date().toISOString() });
      toast({
        title: 'Login Successful',
        description: 'Welcome back!',
      });
      router.push('/');
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Login Failed',
        description: error.message || 'Invalid email or password. Please try again.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-[80vh] px-4">
      <Card className="w-full max-w-sm">
        <CardHeader className="text-center">
          <CardTitle className="font-headline text-3xl">Welcome Back</CardTitle>
          <CardDescription>Enter your credentials to access your account</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="m@example.com"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isLoading}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isLoading}
              />
            </div>
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? 'Logging in...' : <><LogIn className="mr-2 h-4 w-4" /> Log In</>}
            </Button>
          </form>
          <div className="mt-4 text-center text-sm">
            Don&apos;t have an account?{' '}
            <Link href="/signup" className="underline hover:text-primary">
              Sign up
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

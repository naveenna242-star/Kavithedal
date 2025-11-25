
'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState, useEffect, Suspense } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { UserPlus, Eye, EyeOff } from 'lucide-react';
import { useAuth, useFirestore } from '@/firebase';
import { isSignInWithEmailLink, signInWithEmailLink, updateProfile } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { LoadingSpinner } from '@/components/loading-spinner';

function FinishSignUpContent() {
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isVerifying, setIsVerifying] = useState(true);
  
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();
  const auth = useAuth();
  const firestore = useFirestore();

  useEffect(() => {
    const storedEmail = window.localStorage.getItem('emailForSignIn');
    const href = window.location.href;

    if (!storedEmail || !href || !isSignInWithEmailLink(auth, href)) {
      toast({
        variant: 'destructive',
        title: 'Invalid Link',
        description: 'The sign-up link is invalid or has expired. Please try again.',
      });
      router.push('/signup');
      return;
    }

    setEmail(storedEmail);
    setIsVerifying(false);
  }, [auth, router, toast]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    if (!name || !password) {
      toast({ variant: 'destructive', title: 'Missing Fields', description: 'Please fill in all fields.' });
      setIsLoading(false);
      return;
    }
    if (password.length < 6) {
      toast({ variant: 'destructive', title: 'Password Too Short', description: 'Password must be at least 6 characters.' });
      setIsLoading(false);
      return;
    }
    
    try {
      const userCredential = await signInWithEmailLink(auth, email, window.location.href);
      const user = userCredential.user;
      
      await updateProfile(user, { displayName: name });
      
      const userRef = doc(firestore, 'users', user.uid);
      const now = new Date().toISOString();
      await setDoc(userRef, {
        id: user.uid,
        name: name,
        email: user.email,
        phoneNumber: '',
        address: '',
        isAdmin: false,
        signupDate: now,
        lastLogin: now,
      });

      window.localStorage.removeItem('emailForSignIn');

      toast({
        title: 'Account Created!',
        description: 'You can now use your new account.',
      });

      router.push('/');

    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Sign Up Failed',
        description: error.message || 'An unexpected error occurred.',
      });
    } finally {
      setIsLoading(false);
    }
  };
  
  if (isVerifying) {
    return <LoadingSpinner />;
  }

  return (
    <div className="flex items-center justify-center min-h-[80vh] px-4 py-8">
      <Card className="w-full max-w-sm">
        <CardHeader className="text-center">
          <CardTitle className="font-headline text-3xl">Complete Your Account</CardTitle>
          <CardDescription>Your email is verified. Just add your name and password.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" value={email} disabled />
            </div>
            <div className="space-y-2">
              <Label htmlFor="name">Full Name</Label>
              <Input
                id="name"
                placeholder="Jane Doe"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={isLoading}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
               <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={isLoading}
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 flex items-center px-3 text-muted-foreground"
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? 'Creating Account...' : <><UserPlus className="mr-2 h-4 w-4" /> Create Account</>}
            </Button>
          </form>
          <div className="mt-4 text-center text-sm">
            Wrong link?{' '}
            <Link href="/signup" className="underline hover:text-primary">
              Start over
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function FinishSignUpPage() {
    return (
        <Suspense fallback={<LoadingSpinner />}>
            <FinishSignUpContent />
        </Suspense>
    )
}

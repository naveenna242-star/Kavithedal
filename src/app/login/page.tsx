
'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { LogIn, Eye, EyeOff } from 'lucide-react';
import { useAuth, useFirestore } from '@/firebase';
import { signInWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import type { User } from '@/lib/types';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const { toast } = useToast();
  const auth = useAuth();
  const firestore = useFirestore();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      // Special case for admin login
      if (email === 'naveenna242@gmail.com' && password === 'naveen123##') {
        const userCredential = await signInWithEmailAndPassword(auth, email, password).catch(
          async (error) => {
            // If the admin user doesn't exist, create it.
            if (error.code === 'auth/user-not-found') {
              return await createUserWithEmailAndPassword(auth, email, password);
            }
            throw error;
          }
        );
        const user = userCredential.user;
        const userRef = doc(firestore, 'users', user.uid);
        const userDoc = await getDoc(userRef);

        // Ensure the isAdmin flag is set correctly in Firestore.
        if (!userDoc.exists() || !userDoc.data()?.isAdmin) {
          await setDoc(userRef, { 
            isAdmin: true,
            id: user.uid,
            email: user.email,
            name: 'Admin',
            signupDate: new Date().toISOString(),
            lastLogin: new Date().toISOString(),
          }, { merge: true });
        }
        
        await updateDoc(userRef, { lastLogin: new Date().toISOString() });

        toast({
          title: 'Admin Login Successful',
          description: 'Welcome back, Admin!',
        });
        router.push('/admin');
        return;
      }
      
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      const userRef = doc(firestore, 'users', user.uid);
      
      // Update last login time for regular users
      await updateDoc(userRef, { lastLogin: new Date().toISOString() });
      
      toast({
        title: 'Login Successful',
        description: 'Welcome back!',
      });
      router.push('/');

    } catch (error: any) {
      if (error.code === 'auth/user-not-found') {
        toast({
          variant: 'destructive',
          title: 'Login Failed',
          description: 'No account found with this email. Please sign up.',
        });
      } else {
        toast({
          variant: 'destructive',
          title: 'Login Failed',
          description: error.message || 'Invalid email or password. Please try again.',
        });
      }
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
               <div className="flex items-center justify-between">
                <Label htmlFor="password">Password</Label>
                <Link
                  href="/forgot-password"
                  className="text-sm underline hover:text-primary"
                >
                  Forgot Password?
                </Link>
              </div>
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

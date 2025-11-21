
'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import type { User } from '@/lib/types';
import { useRouter } from 'next/navigation';
import { format } from 'date-fns';
import { useCollection, useFirestore, useUser, useMemoFirebase, useDoc } from '@/firebase';
import { collection, doc } from 'firebase/firestore';

export default function AdminUsersPage() {
  const router = useRouter();
  const firestore = useFirestore();
  const { user, isUserLoading } = useUser();

  const userDocRef = useMemoFirebase(() => (user ? doc(firestore, 'users', user.uid) : null), [user, firestore]);
  const { data: userData, isLoading: isUserDataLoading } = useDoc<User>(userDocRef);
  
  const usersQuery = useMemoFirebase(() => (userData?.isAdmin ? collection(firestore, 'users') : null), [firestore, userData?.isAdmin]);
  const { data: users, isLoading: isLoadingUsers } = useCollection<User>(usersQuery);

  useEffect(() => {
    // Wait until both user and user data are loaded
    if (isUserLoading || isUserDataLoading) {
      return; // Still loading, do nothing yet.
    }
    
    // If there is no user, redirect to login
    if (!user) {
      router.push('/login');
      return;
    }
    
    // If user data is loaded and the user is not an admin, redirect to home
    if (userData && !userData.isAdmin) {
      router.push('/');
    }
  }, [user, isUserLoading, userData, isUserDataLoading, router]);

  // Show loading state until we are certain about the user's admin status and users are loading
  if (isUserLoading || isUserDataLoading || isLoadingUsers || !userData) {
    return <div className="container mx-auto px-4 py-12 md:py-20 text-center">Loading...</div>;
  }
  
  // Final check to prevent non-admins from seeing the page content before redirect
  if (!userData.isAdmin) {
    return <div className="container mx-auto px-4 py-12 md:py-20 text-center">Redirecting...</div>;
  }


  return (
    <div className="container mx-auto px-4 py-12 md:py-20">
      <div className="text-center mb-12">
        <h1 className="font-headline text-4xl md:text-5xl font-bold">User Management</h1>
        <p className="mt-2 text-lg text-muted-foreground">View and manage user accounts.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="font-headline text-2xl">All Users</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Sign Up Date</TableHead>
                <TableHead>Last Login</TableHead>
                <TableHead className="text-right">Role</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users?.map((u) => (
                <TableRow key={u.id}>
                  <TableCell className="font-medium">{u.name}</TableCell>
                  <TableCell>{u.email}</TableCell>
                  <TableCell>{format(new Date(u.signupDate), 'PPP')}</TableCell>
                  <TableCell>{format(new Date(u.lastLogin), 'PPP p')}</TableCell>
                  <TableCell className="text-right">
                    {u.isAdmin ? (
                      <Badge variant="destructive">Admin</Badge>
                    ) : (
                      <Badge variant="secondary">Customer</Badge>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

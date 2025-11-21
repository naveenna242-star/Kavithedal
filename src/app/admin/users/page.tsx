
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
    if (isUserLoading || isUserDataLoading) {
      return; // Still loading, do nothing yet.
    }

    if (!user) {
      router.push('/login'); // Not logged in, redirect to login.
      return;
    }
    
    // Now we know user is loaded and their data is (or isn't) loaded.
    // If userData has loaded and they are NOT an admin, redirect.
    if (!isUserDataLoading && !userData?.isAdmin) {
      router.push('/');
    }
  }, [user, isUserLoading, userData, isUserDataLoading, router]);

  if (isUserLoading || isUserDataLoading || isLoadingUsers) {
    return <div className="container mx-auto px-4 py-12 md:py-20 text-center">Loading...</div>;
  }
  
  if (!userData?.isAdmin) {
    // This is a fallback for the brief moment before the redirect effect runs
    return <div className="container mx-auto px-4 py-12 md:py-20 text-center">Loading...</div>;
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

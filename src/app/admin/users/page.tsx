
'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import type { User } from '@/lib/types';
import { useRouter } from 'next/navigation';
import { format } from 'date-fns';
import { useCollection, useFirestore, useUser, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';

export default function AdminUsersPage() {
  const router = useRouter();
  const firestore = useFirestore();
  const { user, isUserLoading } = useUser();
  const [isAdmin, setIsAdmin] = useState(false);
  
  const usersQuery = useMemoFirebase(() => collection(firestore, 'users'), [firestore]);
  const { data: users, isLoading: isLoadingUsers } = useCollection<User>(usersQuery);

  useEffect(() => {
     if (!isUserLoading) {
      if (!user) {
        router.push('/login');
      } else {
        const adminEmail = "naveenna242@gmail.com";
        const userIsAdmin = user.email === adminEmail;
        if (!userIsAdmin) {
          router.push('/');
        } else {
          setIsAdmin(true);
        }
      }
    }
  }, [user, isUserLoading, router]);

  if (isUserLoading || !isAdmin || isLoadingUsers) {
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
              {users?.map((user) => (
                <TableRow key={user.id}>
                  <TableCell className="font-medium">{user.name}</TableCell>
                  <TableCell>{user.email}</TableCell>
                  <TableCell>{format(new Date(user.signupDate), 'PPP')}</TableCell>
                  <TableCell>{format(new Date(user.lastLogin), 'PPP p')}</TableCell>
                  <TableCell className="text-right">
                    {user.isAdmin ? (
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


'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import type { User } from '@/lib/types';
import { useRouter } from 'next/navigation';
import { sampleUsers } from '@/lib/sample-data';
import { format } from 'date-fns';

export default function AdminUsersPage() {
  const router = useRouter();
  const [users, setUsers] = useState<User[]>([]);

  // In a real app, this would come from an auth hook
  const isUserLoading = false;
  const isAdmin = true;

  useEffect(() => {
    if (!isUserLoading && !isAdmin) {
      router.push('/login');
    } else {
        setUsers(sampleUsers);
    }
  }, [isUserLoading, isAdmin, router]);

  if (isUserLoading || !isAdmin) {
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
              {users.map((user) => (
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

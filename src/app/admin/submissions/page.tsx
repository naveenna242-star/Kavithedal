
'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useCollection, useFirestore, useUser, useMemoFirebase, useDoc } from '@/firebase';
import { collection, doc, updateDoc, addDoc } from 'firebase/firestore';
import type { User, AuthorSubmission } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import Image from 'next/image';
import { useToast } from '@/hooks/use-toast';
import { LoadingSpinner } from '@/components/loading-spinner';
import { Check, X } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export default function AdminSubmissionsPage() {
  const router = useRouter();
  const firestore = useFirestore();
  const { user, isUserLoading } = useUser();
  const { toast } = useToast();

  const userDocRef = useMemoFirebase(() => (user ? doc(firestore, 'users', user.uid) : null), [user, firestore]);
  const { data: userData, isLoading: isUserDataLoading } = useDoc<User>(userDocRef);
  
  const submissionsQuery = useMemoFirebase(() => (userData?.isAdmin ? collection(firestore, 'authorSubmissions') : null), [firestore, userData?.isAdmin]);
  const { data: submissions, isLoading: isLoadingSubmissions } = useCollection<AuthorSubmission>(submissionsQuery);

  useEffect(() => {
    if (isUserLoading || isUserDataLoading) return;
    if (!user) {
      router.push('/login');
      return;
    }
    if (userData && !userData.isAdmin) {
      router.push('/');
    }
  }, [user, isUserLoading, userData, isUserDataLoading, router]);

  const handleStatusChange = async (submissionId: string, newStatus: 'approved' | 'declined') => {
    if (!firestore) return;
    try {
      const submissionRef = doc(firestore, 'authorSubmissions', submissionId);
      await updateDoc(submissionRef, { status: newStatus });
      toast({
        title: `Submission ${newStatus.charAt(0).toUpperCase() + newStatus.slice(1)}`,
        description: `The author submission has been ${newStatus}.`,
      });
      
      if (newStatus === 'approved') {
        const submission = submissions?.find(s => s.id === submissionId);
        if (submission) {
            const authorsCollection = collection(firestore, 'pinnedAuthors');
            const docRef = await addDoc(authorsCollection, {
                name: submission.name,
                imageUrl: submission.imageUrl,
            });
            await updateDoc(docRef, { id: docRef.id });
        }
      }

    } catch(e: any) {
        toast({
            variant: "destructive",
            title: "Update Failed",
            description: e.message || "Could not update the submission status.",
        });
    }
  };
  
  if (isUserLoading || isUserDataLoading || isLoadingSubmissions || !userData) {
    return <LoadingSpinner />;
  }
  
  if (!userData.isAdmin) {
    return <div className="container mx-auto px-4 py-12 md:py-20 text-center">Redirecting...</div>;
  }
  
  const sortedSubmissions = submissions?.sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime());
  const pending = sortedSubmissions?.filter(s => s.status === 'pending');
  const approved = sortedSubmissions?.filter(s => s.status === 'approved');
  const declined = sortedSubmissions?.filter(s => s.status === 'declined');

  const SubmissionList = ({ submissions }: { submissions: AuthorSubmission[] | undefined }) => {
    if (!submissions || submissions.length === 0) {
        return <p className="py-8 text-center text-muted-foreground">No submissions in this category.</p>;
    }
    return (
        <div className="space-y-4">
            {submissions.map(sub => (
                <Card key={sub.id}>
                    <CardContent className="p-4 flex flex-col md:flex-row gap-4 items-start">
                        <Image src={sub.imageUrl} alt={sub.name} width={100} height={100} className="rounded-md object-cover aspect-square border" />
                        <div className="flex-grow">
                            <div className="flex justify-between items-start">
                                <div>
                                    <h3 className="font-bold text-lg">{sub.name}</h3>
                                    <p className="text-xs text-muted-foreground">Submitted on {format(new Date(sub.submittedAt), 'PPP')}</p>
                                </div>
                                <Badge variant={sub.status === 'approved' ? 'default' : sub.status === 'declined' ? 'destructive' : 'secondary'}>
                                    {sub.status}
                                </Badge>
                            </div>
                            <p className="text-sm mt-2 text-muted-foreground">{sub.bio}</p>
                        </div>
                         {sub.status === 'pending' && (
                            <div className="flex md:flex-col gap-2 flex-shrink-0">
                                <Button size="sm" onClick={() => handleStatusChange(sub.id, 'approved')}>
                                    <Check className="mr-2 h-4 w-4" /> Approve
                                </Button>
                                <Button size="sm" variant="destructive" onClick={() => handleStatusChange(sub.id, 'declined')}>
                                    <X className="mr-2 h-4 w-4" /> Decline
                                </Button>
                            </div>
                        )}
                    </CardContent>
                </Card>
            ))}
        </div>
    );
  };

  return (
    <div className="container mx-auto px-4 py-12 md:py-20">
      <div className="text-center mb-12">
        <h1 className="font-headline text-4xl md:text-5xl font-bold">Author Submissions</h1>
        <p className="mt-2 text-lg text-muted-foreground">Review and approve new author requests.</p>
      </div>

      <Tabs defaultValue="pending" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="pending">Pending ({pending?.length || 0})</TabsTrigger>
            <TabsTrigger value="approved">Approved ({approved?.length || 0})</TabsTrigger>
            <TabsTrigger value="declined">Declined ({declined?.length || 0})</TabsTrigger>
        </TabsList>
        <TabsContent value="pending">
            <SubmissionList submissions={pending} />
        </TabsContent>
        <TabsContent value="approved">
            <SubmissionList submissions={approved} />
        </TabsContent>
        <TabsContent value="declined">
            <SubmissionList submissions={declined} />
        </TabsContent>
    </Tabs>

    </div>
  );
}
    
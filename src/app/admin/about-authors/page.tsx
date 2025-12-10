
'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import type { AboutAuthor, User } from '@/lib/types';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useCollection, useFirestore, useUser, useMemoFirebase, useDoc } from '@/firebase';
import { collection, addDoc, doc, deleteDoc, setDoc } from 'firebase/firestore';
import { Trash2 } from 'lucide-react';
import { LoadingSpinner } from '@/components/loading-spinner';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import Image from 'next/image';

const formSchema = z.object({
  name: z.string().min(2, { message: 'Author name must be at least 2 characters.' }),
  bio: z.string().min(10, { message: 'Bio must be at least 10 characters.' }),
  imageUrl: z.any().refine((file) => file instanceof File, "Image is required."),
});

export default function AdminAboutAuthorsPage() {
  const { toast } = useToast();
  const router = useRouter();
  const firestore = useFirestore();
  const { user, isUserLoading } = useUser();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const userDocRef = useMemoFirebase(() => (user ? doc(firestore, 'users', user.uid) : null), [user, firestore]);
  const { data: userData, isLoading: isUserDataLoading } = useDoc<User>(userDocRef);
  
  const authorsQuery = useMemoFirebase(() => collection(firestore, 'aboutAuthors'), [firestore]);
  const { data: aboutAuthors, isLoading: isLoadingAuthors } = useCollection<AboutAuthor>(authorsQuery);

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

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      bio: '',
      imageUrl: undefined,
    },
  });
  
  const handleDelete = async (authorId: string, authorName: string) => {
    if (!firestore) return;
    try {
        await deleteDoc(doc(firestore, 'aboutAuthors', authorId));
        toast({
            title: 'Author Removed',
            description: `"${authorName}" has been removed from the About Us page.`,
        });
    } catch(e: any) {
        toast({
            variant: "destructive",
            title: "Delete Failed",
            description: e.message || "Could not remove the author.",
        });
    }
  };

  const getFileDataURL = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => resolve(e.target?.result as string);
        reader.onerror = (error) => reject(error);
        reader.readAsDataURL(file);
    });
  };

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    if (!firestore) return;
    setIsSubmitting(true);

    try {
        const imageUrl = await getFileDataURL(values.imageUrl);

        const authorsCollection = collection(firestore, 'aboutAuthors');
        const docRef = await addDoc(authorsCollection, {
            name: values.name,
            bio: values.bio,
            imageUrl,
        });
        await setDoc(docRef, { id: docRef.id }, { merge: true });

        toast({
            title: 'Author Added!',
            description: `"${values.name}" has been added to the About Us page.`,
        });
        form.reset();
        // Manually reset file input
        const fileInput = document.getElementById('imageUrl') as HTMLInputElement;
        if(fileInput) fileInput.value = '';
    } catch (error: any) {
        toast({
            variant: 'destructive',
            title: 'Error adding author',
            description: error.message || 'There was an error saving the author.',
        });
    } finally {
        setIsSubmitting(false);
    }
};
  
  if (isUserLoading || isUserDataLoading || isLoadingAuthors || !userData) {
    return <LoadingSpinner />;
  }
  
  if (!userData.isAdmin) {
     return <div className="container mx-auto px-4 py-12 md:py-20 text-center">Redirecting...</div>;
  }

  return (
    <div className="container mx-auto px-4 py-12 md:py-20">
      <div className="text-center mb-12">
        <h1 className="font-headline text-4xl md:text-5xl font-bold">Manage About Us Authors</h1>
        <p className="mt-2 text-lg text-muted-foreground">Add or remove authors featured on the About Us page.</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-12">
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle className="font-headline text-2xl">Add New Author</CardTitle>
            </CardHeader>
            <CardContent>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Author Name</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., Jane Austen" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                   <FormField
                    control={form.control}
                    name="bio"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Short Bio</FormLabel>
                        <FormControl>
                          <Textarea placeholder="A short bio about the author..." {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                      control={form.control}
                      name="imageUrl"
                      render={({ field: { onChange, value, ...rest } }) => (
                          <FormItem>
                          <FormLabel>Author Image</FormLabel>
                          <FormControl>
                              <Input
                              id="imageUrl"
                              type="file"
                              accept="image/*"
                              onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  if (file) {
                                  onChange(file);
                                  }
                              }}
                              />
                          </FormControl>
                          <FormMessage />
                          </FormItem>
                      )}
                    />
                  <Button type="submit" className="w-full" disabled={isSubmitting}>
                    {isSubmitting ? 'Adding...' : 'Add Author'}
                  </Button>
                </form>
              </Form>
            </CardContent>
          </Card>
        </div>
        <div className="lg:col-span-2">
            <Card>
                 <CardHeader>
                    <CardTitle className="font-headline text-2xl">Current Authors</CardTitle>
                </CardHeader>
                <CardContent>
                    {isLoadingAuthors ? <LoadingSpinner /> : (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="w-[80px]">Image</TableHead>
                                    <TableHead>Name</TableHead>
                                    <TableHead>
                                        <span className="sr-only">Actions</span>
                                    </TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {aboutAuthors?.map((author) => (
                                <TableRow key={author.id}>
                                    <TableCell>
                                        <Image
                                            alt={author.name}
                                            className="aspect-square rounded-md object-cover"
                                            height="64"
                                            src={author.imageUrl}
                                            width="64"
                                        />
                                    </TableCell>
                                    <TableCell className="font-medium">{author.name}</TableCell>
                                    <TableCell className="text-right">
                                        <AlertDialog>
                                            <AlertDialogTrigger asChild>
                                                <Button variant="destructive" size="icon">
                                                    <Trash2 className="h-4 w-4" />
                                                    <span className="sr-only">Remove</span>
                                                </Button>
                                            </AlertDialogTrigger>
                                            <AlertDialogContent>
                                                <AlertDialogHeader>
                                                    <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                                    <AlertDialogDescription>
                                                        This will remove &quot;{author.name}&quot; from the About Us page.
                                                    </AlertDialogDescription>
                                                </AlertDialogHeader>
                                                <AlertDialogFooter>
                                                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                    <AlertDialogAction onClick={() => handleDelete(author.id, author.name)}>
                                                        Remove
                                                    </AlertDialogAction>
                                                </AlertDialogFooter>
                                            </AlertDialogContent>
                                        </AlertDialog>
                                    </TableCell>
                                </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    )}
                </CardContent>
            </Card>
        </div>
      </div>
    </div>
  );
}

    
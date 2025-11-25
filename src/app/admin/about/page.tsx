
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
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import type { User, AboutPageContent } from '@/lib/types';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useFirestore, useUser, useMemoFirebase, useDoc } from '@/firebase';
import { doc, setDoc } from 'firebase/firestore';
import { LoadingSpinner } from '@/components/loading-spinner';
import Image from 'next/image';

const formSchema = z.object({
  title: z.string().min(5, { message: 'Title must be at least 5 characters.' }),
  description: z.string().min(20, { message: 'Description must be at least 20 characters.' }),
  imageUrl: z.any(),
});


const getFileDataURL = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => resolve(e.target?.result as string);
    reader.onerror = (error) => reject(error);
    reader.readAsDataURL(file);
  });
};

export default function AdminAboutPage() {
  const { toast } = useToast();
  const router = useRouter();
  const firestore = useFirestore();
  const { user, isUserLoading } = useUser();
  const [isSubmitting, setIsSubmitting] = useState(false);

  // User and Admin Check
  const userDocRef = useMemoFirebase(() => (user ? doc(firestore, 'users', user.uid) : null), [user, firestore]);
  const { data: userData, isLoading: isUserDataLoading } = useDoc<User>(userDocRef);

  // About Page Content
  const aboutContentRef = useMemoFirebase(() => doc(firestore, 'siteContent', 'about'), [firestore]);
  const { data: aboutContent, isLoading: isLoadingContent } = useDoc<AboutPageContent>(aboutContentRef);


  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: '',
      description: '',
      imageUrl: undefined,
    },
  });
  
  useEffect(() => {
    if (aboutContent) {
      form.reset({
        title: aboutContent.title,
        description: aboutContent.description,
        imageUrl: aboutContent.imageUrl,
      });
    }
  }, [aboutContent, form]);

  useEffect(() => {
    if (isUserLoading || isUserDataLoading) return;
    if (!user) router.push('/login');
    if (userData && !userData.isAdmin) router.push('/');
  }, [user, isUserLoading, userData, isUserDataLoading, router]);

  
  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    if (!firestore) return;
    setIsSubmitting(true);
  
    try {
      const updatedContent: Partial<AboutPageContent> = {
        title: values.title,
        description: values.description,
      };
  
      if (values.imageUrl instanceof File) {
        updatedContent.imageUrl = await getFileDataURL(values.imageUrl);
      } else {
        updatedContent.imageUrl = aboutContent?.imageUrl || '';
      }

      await setDoc(aboutContentRef, updatedContent, { merge: true });
  
      toast({
        title: 'About Page Updated!',
        description: `The About Us page has been successfully updated.`,
      });
  
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Error updating content',
        description: error.message || 'There was an error updating the content.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };


  if (isUserLoading || isUserDataLoading || isLoadingContent || !userData) {
    return <LoadingSpinner />;
  }
  
  if (!userData.isAdmin) {
     return <div className="container mx-auto px-4 py-12 md:py-20 text-center">Redirecting...</div>;
  }

  return (
    <div className="container mx-auto px-4 py-12 md:py-20">
      <div className="max-w-2xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle className="font-headline text-2xl">Manage About Us Page</CardTitle>
            <CardDescription>Update the title, description, and image for the public About Us page.</CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Page Title</FormLabel>
                      <FormControl>
                        <Input placeholder="About Kavithedal" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Page Description</FormLabel>
                      <FormControl>
                        <Textarea rows={8} placeholder="Tell your story..." {...field} />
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
                        <FormLabel>Page Image</FormLabel>
                        {aboutContent?.imageUrl && typeof aboutContent.imageUrl === 'string' && (
                            <div className="my-4">
                                <p className="text-sm text-muted-foreground mb-2">Current Image:</p>
                                <Image src={aboutContent.imageUrl} alt="Current about page image" width={200} height={200} className="rounded-md border object-cover"/>
                            </div>
                        )}
                        <FormControl>
                            <Input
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
                    {isSubmitting ? 'Saving...' : 'Save Changes'}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

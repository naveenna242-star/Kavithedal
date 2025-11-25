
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
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import type { User, SocialLinks } from '@/lib/types';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useFirestore, useUser, useMemoFirebase, useDoc } from '@/firebase';
import { doc, setDoc } from 'firebase/firestore';
import { LoadingSpinner } from '@/components/loading-spinner';
import { Twitter, Facebook, Instagram } from 'lucide-react';

const formSchema = z.object({
  twitterUrl: z.string().url({ message: 'Please enter a valid URL.' }).optional().or(z.literal('')),
  facebookUrl: z.string().url({ message: 'Please enter a valid URL.' }).optional().or(z.literal('')),
  instagramUrl: z.string().url({ message: 'Please enter a valid URL.' }).optional().or(z.literal('')),
});

export default function AdminSettingsPage() {
  const { toast } = useToast();
  const router = useRouter();
  const firestore = useFirestore();
  const { user, isUserLoading } = useUser();
  const [isSubmitting, setIsSubmitting] = useState(false);

  // User and Admin Check
  const userDocRef = useMemoFirebase(() => (user ? doc(firestore, 'users', user.uid) : null), [user, firestore]);
  const { data: userData, isLoading: isUserDataLoading } = useDoc<User>(userDocRef);

  // Social Links Content
  const socialLinksRef = useMemoFirebase(() => doc(firestore, 'siteContent', 'socialLinks'), [firestore]);
  const { data: socialLinks, isLoading: isLoadingContent } = useDoc<SocialLinks>(socialLinksRef);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      twitterUrl: '',
      facebookUrl: '',
      instagramUrl: '',
    },
  });
  
  useEffect(() => {
    if (socialLinks) {
      form.reset({
        twitterUrl: socialLinks.twitterUrl || '',
        facebookUrl: socialLinks.facebookUrl || '',
        instagramUrl: socialLinks.instagramUrl || '',
      });
    }
  }, [socialLinks, form]);

  useEffect(() => {
    if (isUserLoading || isUserDataLoading) return;
    if (!user) router.push('/login');
    if (userData && !userData.isAdmin) router.push('/');
  }, [user, isUserLoading, userData, isUserDataLoading, router]);

  
  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    if (!firestore) return;
    setIsSubmitting(true);
  
    try {
      await setDoc(socialLinksRef, values, { merge: true });
  
      toast({
        title: 'Settings Updated!',
        description: `Social media links have been successfully updated.`,
      });
  
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Error updating links',
        description: error.message || 'There was an error updating the links.',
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
            <CardTitle className="font-headline text-2xl">Manage Site Settings</CardTitle>
            <CardDescription>Update social media links for the website footer.</CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="twitterUrl"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center gap-2"><Twitter className="h-4 w-4" /> Twitter URL</FormLabel>
                      <FormControl>
                        <Input placeholder="https://twitter.com/your-profile" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="facebookUrl"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center gap-2"><Facebook className="h-4 w-4" /> Facebook URL</FormLabel>
                      <FormControl>
                        <Input placeholder="https://facebook.com/your-page" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                 <FormField
                  control={form.control}
                  name="instagramUrl"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center gap-2"><Instagram className="h-4 w-4" /> Instagram URL</FormLabel>
                      <FormControl>
                        <Input placeholder="https://instagram.com/your-profile" {...field} />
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

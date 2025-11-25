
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
import { useState } from 'react';
import { useFirestore } from '@/firebase';
import { collection, addDoc, setDoc } from 'firebase/firestore';
import { Send } from 'lucide-react';
import Link from 'next/link';

const formSchema = z.object({
  name: z.string().min(2, { message: 'Author name must be at least 2 characters.' }),
  bio: z.string().min(20, { message: 'Biography must be at least 20 characters long.' }),
  imageUrl: z.any().refine((file) => file instanceof File, "Image is required."),
});

const getFileDataURL = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target?.result as string);
      reader.onerror = (error) => reject(error);
      reader.readAsDataURL(file);
  });
};

export default function AuthorSubmissionPage() {
  const { toast } = useToast();
  const firestore = useFirestore();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      bio: '',
      imageUrl: undefined,
    },
  });

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    if (!firestore) {
        toast({
            variant: 'destructive',
            title: 'Submission Failed',
            description: 'Cannot connect to the database. Please try again later.',
        });
        return;
    };
    setIsSubmitting(true);

    try {
      const imageUrl = await getFileDataURL(values.imageUrl);
      
      const submissionData = {
        name: values.name,
        bio: values.bio,
        imageUrl: imageUrl,
        status: 'pending' as const,
        submittedAt: new Date().toISOString(),
      };

      const submissionsCollection = collection(firestore, 'authorSubmissions');
      const docRef = await addDoc(submissionsCollection, submissionData);
      await setDoc(docRef, { id: docRef.id }, { merge: true });

      setIsSubmitted(true);
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Submission Failed',
        description: error.message || 'There was an error submitting your details.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };
  
  if (isSubmitted) {
    return (
        <div className="container mx-auto px-4 py-12 md:py-20 flex items-center justify-center">
            <Card className="w-full max-w-lg text-center">
                <CardHeader>
                    <CardTitle className="font-headline text-3xl">Submission Received!</CardTitle>
                    <CardDescription className="text-lg">Thank you for submitting your details.</CardDescription>
                </CardHeader>
                <CardContent>
                    <p className="text-muted-foreground">Our team will review your submission. You will be notified if your profile is approved.</p>
                    <Button asChild className="mt-6">
                        <Link href="/">Return to Home</Link>
                    </Button>
                </CardContent>
            </Card>
        </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12 md:py-20">
      <div className="max-w-xl mx-auto">
        <Card>
          <CardHeader className="text-center">
            <CardTitle className="font-headline text-3xl md:text-4xl">Author Submission</CardTitle>
            <CardDescription>Fill out the form below to be featured on our platform.</CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Full Name</FormLabel>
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
                        <FormLabel>Biography</FormLabel>
                        <FormControl>
                        <Textarea rows={5} placeholder="Tell us about yourself, your work, and your inspirations..." {...field} />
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
                        <FormLabel>Author Portrait</FormLabel>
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
                <Button type="submit" className="w-full" disabled={isSubmitting || !firestore}>
                  {isSubmitting ? 'Submitting...' : !firestore ? 'Connecting...' : <><Send className="mr-2 h-4 w-4" /> Submit for Review</>}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

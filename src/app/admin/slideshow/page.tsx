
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
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import type { SlideshowImage, User } from '@/lib/types';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useCollection, useFirestore, useUser, useMemoFirebase, useDoc } from '@/firebase';
import { collection, addDoc, doc, deleteDoc, setDoc } from 'firebase/firestore';
import { Trash2 } from 'lucide-react';
import { LoadingSpinner } from '@/components/loading-spinner';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import Image from 'next/image';

const formSchema = z.object({
  altText: z.string().min(2, { message: 'Alt text must be at least 2 characters.' }),
  linkUrl: z.string().url({ message: "Please enter a valid URL." }).optional().or(z.literal('')),
  imageUrl: z.any().refine((file) => file instanceof File, "Image is required."),
});

export default function AdminSlideshowPage() {
  const { toast } = useToast();
  const router = useRouter();
  const firestore = useFirestore();
  const { user, isUserLoading } = useUser();

  const userDocRef = useMemoFirebase(() => (user ? doc(firestore, 'users', user.uid) : null), [user, firestore]);
  const { data: userData, isLoading: isUserDataLoading } = useDoc<User>(userDocRef);
  
  const slideshowQuery = useMemoFirebase(() => collection(firestore, 'slideshowImages'), [firestore]);
  const { data: slideshowImages, isLoading: isLoadingSlideshow } = useCollection<SlideshowImage>(slideshowQuery);

  useEffect(() => {
    if (isUserLoading || isUserDataLoading) {
      return;
    }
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
      altText: '',
      linkUrl: '',
      imageUrl: undefined,
    },
  });
  
  const handleDelete = async (imageId: string, altText: string) => {
    if (!firestore) return;

    try {
        const imageRef = doc(firestore, 'slideshowImages', imageId);
        await deleteDoc(imageRef);
        toast({
            title: 'Image Deleted',
            description: `The image "${altText}" has been removed from the slideshow.`,
        });
    } catch(e: any) {
        toast({
            variant: "destructive",
            title: "Delete Failed",
            description: e.message || "Could not delete the slideshow image.",
        });
    }
  };

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    if (!firestore) return;

    const file = values.imageUrl;
    const reader = new FileReader();
    
    reader.onload = async (e) => {
        const imageUrl = e.target?.result as string;

        try {
            const slideshowCollection = collection(firestore, 'slideshowImages');
            const docRef = await addDoc(slideshowCollection, {
                altText: values.altText,
                linkUrl: values.linkUrl,
                imageUrl,
            });
            await setDoc(docRef, { id: docRef.id }, { merge: true });

            toast({
                title: 'Image Added!',
                description: 'The new image has been added to the slideshow.',
            });
            form.reset();
        } catch (error: any) {
            toast({
                variant: 'destructive',
                title: 'Error adding image',
                description: error.message || 'There was an error adding the image.',
            });
        }
    };

    reader.onerror = (error) => {
        toast({
            variant: 'destructive',
            title: 'Error reading file',
            description: 'Could not read the selected image file.',
        });
    };

    reader.readAsDataURL(file);
};
  
  if (isUserLoading || isUserDataLoading || !userData) {
    return <LoadingSpinner />;
  }
  
  if (!userData.isAdmin) {
     return <div className="container mx-auto px-4 py-12 md:py-20 text-center">Redirecting...</div>;
  }

  return (
    <div className="container mx-auto px-4 py-12 md:py-20">
      <div className="text-center mb-12">
        <h1 className="font-headline text-4xl md:text-5xl font-bold">Manage Slideshow</h1>
        <p className="mt-2 text-lg text-muted-foreground">Add, remove, and manage homepage slideshow images.</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-12">
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle className="font-headline text-2xl">Add New Image</CardTitle>
            </CardHeader>
            <CardContent>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  <FormField
                      control={form.control}
                      name="imageUrl"
                      render={({ field: { onChange, value, ...rest } }) => (
                          <FormItem>
                          <FormLabel>Image File</FormLabel>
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
                  <FormField
                    control={form.control}
                    name="altText"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Alt Text</FormLabel>
                        <FormControl>
                          <Input placeholder="A descriptive caption for the image" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="linkUrl"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Link URL (Optional)</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., /books/123 or /categories" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Button type="submit" className="w-full">Add Image</Button>
                </form>
              </Form>
            </CardContent>
          </Card>
        </div>
        <div className="lg:col-span-2">
            <Card>
                 <CardHeader>
                    <CardTitle className="font-headline text-2xl">Current Slideshow Images</CardTitle>
                </CardHeader>
                <CardContent>
                    {isLoadingSlideshow ? <LoadingSpinner /> : (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="w-[100px]">Image</TableHead>
                                    <TableHead>Alt Text</TableHead>
                                    <TableHead>Link URL</TableHead>
                                    <TableHead>
                                        <span className="sr-only">Actions</span>
                                    </TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {slideshowImages?.map((image) => (
                                <TableRow key={image.id}>
                                    <TableCell>
                                        <Image
                                            alt={image.altText}
                                            className="aspect-video rounded-md object-cover"
                                            height="64"
                                            src={image.imageUrl}
                                            width="112"
                                        />
                                    </TableCell>
                                    <TableCell className="font-medium">{image.altText}</TableCell>
                                    <TableCell>{image.linkUrl || 'None'}</TableCell>
                                    <TableCell>
                                         <div className="flex gap-2 justify-end">
                                            <AlertDialog>
                                                <AlertDialogTrigger asChild>
                                                    <Button variant="destructive" size="icon">
                                                        <Trash2 className="h-4 w-4" />
                                                        <span className="sr-only">Delete</span>
                                                    </Button>
                                                </AlertDialogTrigger>
                                                <AlertDialogContent>
                                                    <AlertDialogHeader>
                                                        <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                                        <AlertDialogDescription>
                                                            This action cannot be undone. This will permanently delete the image
                                                            "{image.altText}".
                                                        </AlertDialogDescription>
                                                    </AlertDialogHeader>
                                                    <AlertDialogFooter>
                                                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                        <AlertDialogAction onClick={() => handleDelete(image.id, image.altText)}>
                                                            Delete
                                                        </AlertDialogAction>
                                                    </AlertDialogFooter>
                                                </AlertDialogContent>
                                            </AlertDialog>
                                        </div>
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

    
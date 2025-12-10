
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
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import type { Banner, User } from '@/lib/types';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useCollection, useFirestore, useUser, useMemoFirebase, useDoc } from '@/firebase';
import { collection, addDoc, doc, deleteDoc, setDoc, updateDoc } from 'firebase/firestore';
import { Trash2, Edit, PlusCircle, Megaphone, Image as ImageIcon } from 'lucide-react';
import { LoadingSpinner } from '@/components/loading-spinner';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import Image from 'next/image';

const formSchema = z.object({
  text: z.string().min(5, { message: 'Banner text must be at least 5 characters.' }),
  linkUrl: z.string().url({ message: "Please enter a valid URL." }).optional().or(z.literal('')),
  imageUrl: z.any().optional(),
  backgroundColor: z.string().startsWith('#', { message: "Color must be a hex value." }).length(7, { message: "Color must be a 7-character hex value (e.g., #RRGGBB)." }),
  textColor: z.string().startsWith('#', { message: "Color must be a hex value." }).length(7, { message: "Color must be a 7-character hex value (e.g., #RRGGBB)." }),
  height: z.coerce.number().positive({ message: 'Height must be a positive number.' }).optional(),
  isActive: z.boolean(),
});


const getFileDataURL = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target?.result as string);
      reader.onerror = (error) => reject(error);
      reader.readAsDataURL(file);
    });
};

export default function AdminBannersPage() {
  const { toast } = useToast();
  const router = useRouter();
  const firestore = useFirestore();
  const { user, isUserLoading } = useUser();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDialogOpen, setDialogOpen] = useState(false);
  const [editingBanner, setEditingBanner] = useState<Banner | null>(null);

  const userDocRef = useMemoFirebase(() => (user ? doc(firestore, 'users', user.uid) : null), [user, firestore]);
  const { data: userData, isLoading: isUserDataLoading } = useDoc<User>(userDocRef);
  
  const bannersQuery = useMemoFirebase(() => collection(firestore, 'banners'), [firestore]);
  const { data: banners, isLoading: isLoadingBanners } = useCollection<Banner>(bannersQuery);

  useEffect(() => {
    if (!isUserLoading && !isUserDataLoading) {
      if (!user) router.push('/login');
      if (userData && !userData.isAdmin) router.push('/');
    }
  }, [user, isUserLoading, userData, isUserDataLoading, router]);
  
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      text: '',
      linkUrl: '',
      imageUrl: undefined,
      backgroundColor: '#10B981',
      textColor: '#FFFFFF',
      height: 80,
      isActive: false,
    },
  });

  useEffect(() => {
    if (editingBanner) {
      form.reset({
          ...editingBanner,
          linkUrl: editingBanner.linkUrl || '',
          imageUrl: editingBanner.imageUrl, // Keep imageUrl as string for display
          height: editingBanner.height || 80,
      });
      setDialogOpen(true);
    } else {
      form.reset({
        text: '',
        linkUrl: '',
        imageUrl: undefined,
        backgroundColor: '#10B981',
        textColor: '#FFFFFF',
        height: 80,
        isActive: false,
      });
    }
  }, [editingBanner, form]);

  const handleDelete = async (bannerId: string, bannerText: string) => {
    if (!firestore) return;
    try {
      await deleteDoc(doc(firestore, 'banners', bannerId));
      toast({ title: 'Banner Deleted', description: `The banner "${bannerText}" has been removed.` });
    } catch (e: any) {
      toast({ variant: "destructive", title: "Delete Failed", description: e.message || "Could not delete the banner." });
    }
  };

  const handleToggleActive = async (banner: Banner) => {
    if (!firestore) return;
    try {
        const bannerRef = doc(firestore, 'banners', banner.id);
        await updateDoc(bannerRef, { isActive: !banner.isActive });
        toast({ title: 'Banner Updated', description: `"${banner.text}" is now ${!banner.isActive ? 'active' : 'inactive'}.` });
    } catch (e: any) {
        toast({ variant: "destructive", title: "Update Failed", description: e.message || "Could not update the banner status." });
    }
  };

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    if (!firestore) return;
    setIsSubmitting(true);
    
    try {
      const bannerData: Partial<Banner> = { ...values };

      if (values.imageUrl instanceof File) {
        bannerData.imageUrl = await getFileDataURL(values.imageUrl);
      } else if (editingBanner) {
        bannerData.imageUrl = editingBanner.imageUrl;
      }
      
      if (editingBanner) {
        // Update existing banner
        const bannerRef = doc(firestore, 'banners', editingBanner.id);
        await updateDoc(bannerRef, bannerData);
        toast({ title: 'Banner Updated!', description: `The banner has been updated.` });
      } else {
        // Create new banner
        const docRef = await addDoc(collection(firestore, 'banners'), bannerData);
        await setDoc(docRef, { id: docRef.id }, { merge: true });
        toast({ title: 'Banner Added!', description: `A new banner has been created.` });
      }

      form.reset();
      setDialogOpen(false);
      setEditingBanner(null);
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: error.message || 'There was an error saving the banner.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const openNewBannerDialog = () => {
    setEditingBanner(null);
    setDialogOpen(true);
  };
  
  if (isUserLoading || isUserDataLoading || isLoadingBanners || !userData) {
    return <LoadingSpinner />;
  }
  
  if (!userData.isAdmin) {
    return <div className="container mx-auto px-4 py-12 md:py-20 text-center">Redirecting...</div>;
  }

  return (
    <>
      <div className="container mx-auto px-4 py-12 md:py-20">
        <div className="text-center mb-8">
          <h1 className="font-headline text-4xl md:text-5xl font-bold">Manage Banners</h1>
          <p className="mt-2 text-lg text-muted-foreground">Create and manage site-wide promotional banners.</p>
        </div>

        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle className="font-headline text-2xl">Existing Banners</CardTitle>
              <Button onClick={openNewBannerDialog}>
                <PlusCircle className="mr-2 h-4 w-4" /> Add New Banner
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Preview</TableHead>
                  <TableHead>Text</TableHead>
                  <TableHead>Link</TableHead>
                  <TableHead>Active</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {banners?.map((banner) => (
                  <TableRow key={banner.id}>
                    <TableCell>
                      {banner.imageUrl ? (
                        <Image src={banner.imageUrl} alt={banner.text} width={120} height={30} className="object-cover rounded-sm h-8" />
                      ) : (
                        <div className="w-24 h-8 rounded-sm flex items-center justify-center" style={{ backgroundColor: banner.backgroundColor, color: banner.textColor }}>
                            <Megaphone className="h-4 w-4" />
                        </div>
                      )}
                    </TableCell>
                    <TableCell className="font-medium max-w-sm truncate">{banner.text}</TableCell>
                    <TableCell className="max-w-xs truncate">{banner.linkUrl || 'None'}</TableCell>
                    <TableCell>
                      <Switch
                        checked={banner.isActive}
                        onCheckedChange={() => handleToggleActive(banner)}
                        aria-label="Toggle active status"
                      />
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="outline" size="icon" className="mr-2" onClick={() => setEditingBanner(banner)}>
                        <Edit className="h-4 w-4" />
                        <span className="sr-only">Edit</span>
                      </Button>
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
                              This will permanently delete the banner "{banner.text}".
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={() => handleDelete(banner.id, banner.text)}>
                              Delete
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      <Dialog open={isDialogOpen} onOpenChange={(open) => { if (!open) { setEditingBanner(null); setDialogOpen(false); } else { setDialogOpen(true); }}}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingBanner ? 'Edit Banner' : 'Create New Banner'}</DialogTitle>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4 max-h-[80vh] overflow-y-auto px-2">
              <FormField
                control={form.control}
                name="text"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Banner Text</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Free shipping on all orders!" {...field} />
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
                      <Input placeholder="/books" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="imageUrl"
                render={({ field: { onChange } }) => (
                  <FormItem>
                    <FormLabel>Background Image (Optional)</FormLabel>
                     {editingBanner?.imageUrl && (
                        <div className="my-2">
                           <p className="text-xs text-muted-foreground mb-1">Current Image:</p>
                           <Image src={editingBanner.imageUrl} alt="Current banner image" width={200} height={50} className="rounded-md border object-cover"/>
                        </div>
                    )}
                    <FormControl>
                      <Input type="file" accept="image/*" onChange={(e) => onChange(e.target.files?.[0])} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
               <FormField
                  control={form.control}
                  name="height"
                  render={({ field }) => (
                  <FormItem>
                      <FormLabel>Banner Height (px)</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="e.g., 80" {...field} />
                      </FormControl>
                      <FormMessage />
                  </FormItem>
                  )}
              />
              <div className="grid grid-cols-2 gap-4">
                 <FormField
                    control={form.control}
                    name="backgroundColor"
                    render={({ field }) => (
                    <FormItem>
                        <FormLabel>Background Color</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <Input type="text" {...field} className="pl-10" />
                            <Input type="color" value={field.value} onChange={field.onChange} className="absolute left-2 top-1/2 -translate-y-1/2 h-6 w-6 p-0 border-none appearance-none cursor-pointer"/>
                          </div>
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                    )}
                />
                 <FormField
                    control={form.control}
                    name="textColor"
                    render={({ field }) => (
                    <FormItem>
                        <FormLabel>Text Color</FormLabel>
                        <FormControl>
                           <div className="relative">
                              <Input type="text" {...field} className="pl-10" />
                              <Input type="color" value={field.value} onChange={field.onChange} className="absolute left-2 top-1/2 -translate-y-1/2 h-6 w-6 p-0 border-none appearance-none cursor-pointer"/>
                           </div>
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                    )}
                />
              </div>
              <FormField
                control={form.control}
                name="isActive"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm mt-4">
                    <div className="space-y-0.5">
                      <FormLabel>Activate Banner</FormLabel>
                    </div>
                    <FormControl>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
               <DialogFooter className="mt-4 pt-4 border-t sticky bottom-0 bg-background z-10">
                  <DialogClose asChild>
                    <Button type="button" variant="outline">Cancel</Button>
                  </DialogClose>
                  <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? 'Saving...' : 'Save Banner'}
                  </Button>
                </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </>
  );
}

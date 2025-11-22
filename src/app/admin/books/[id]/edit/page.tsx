
'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import type { Book, Category, User } from '@/lib/types';
import { useRouter, useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useCollection, useFirestore, useUser, useMemoFirebase, useDoc } from '@/firebase';
import { collection, doc, setDoc } from 'firebase/firestore';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Check, ChevronsUpDown } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { sampleCategories } from '@/lib/sample-data';
import { LoadingSpinner } from '@/components/loading-spinner';

const formSchema = z.object({
  title: z.string().min(2, { message: 'Title must be at least 2 characters.' }),
  author: z.string().min(2, { message: 'Author must be at least 2 characters.' }),
  categoryIds: z.array(z.string()).refine((value) => value.some((item) => item), {
    message: "You have to select at least one item.",
  }),
  price: z.coerce.number().positive({ message: 'Price must be a positive number.' }),
  description: z.string().min(10, { message: 'Description must be at least 10 characters.' }),
  imageUrl: z.any(),
});


export default function EditBookPage() {
  const { toast } = useToast();
  const router = useRouter();
  const params = useParams();
  const { id } = params;
  const firestore = useFirestore();
  const { user, isUserLoading } = useUser();
  const [isSubmitting, setIsSubmitting] = useState(false);

  // User and Admin Check
  const userDocRef = useMemoFirebase(() => (user ? doc(firestore, 'users', user.uid) : null), [user, firestore]);
  const { data: userData, isLoading: isUserDataLoading } = useDoc<User>(userDocRef);

  // Book Data
  const bookRef = useMemoFirebase(() => (firestore && id ? doc(firestore, 'books', id as string) : null), [firestore, id]);
  const { data: bookData, isLoading: isLoadingBook } = useDoc<Book>(bookRef);

  // Categories Data
  const categoriesQuery = useMemoFirebase(() => collection(firestore, 'categories'), [firestore]);
  const { data: dbCategories, isLoading: isLoadingCategories } = useCollection<Category>(categoriesQuery);
  const categories = dbCategories && dbCategories.length > 0 ? dbCategories : sampleCategories;

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: '',
      author: '',
      categoryIds: [],
      price: 0,
      description: '',
      imageUrl: undefined,
    },
  });
  
  useEffect(() => {
    if (bookData) {
      form.reset({
        title: bookData.title,
        author: bookData.author,
        categoryIds: bookData.categoryIds,
        price: bookData.price,
        description: bookData.description,
        imageUrl: bookData.imageUrl, // This will be a URL string
      });
    }
  }, [bookData, form]);

  useEffect(() => {
    if (isUserLoading || isUserDataLoading) return;
    if (!user) router.push('/login');
    if (userData && !userData.isAdmin) router.push('/');
  }, [user, isUserLoading, userData, isUserDataLoading, router]);
  
  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    if (!firestore || !id) return;
    setIsSubmitting(true);
  
    const bookRef = doc(firestore, 'books', id as string);
  
    try {
      let finalImageUrl = bookData?.imageUrl; // Keep the old URL by default
  
      // Check if a new file was uploaded
      if (values.imageUrl instanceof File) {
        finalImageUrl = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = (e) => resolve(e.target?.result as string);
          reader.onerror = (error) => reject(error);
          reader.readAsDataURL(values.imageUrl);
        });
      }
  
      await setDoc(bookRef, {
        ...values,
        imageUrl: finalImageUrl,
      }, { merge: true });
  
      toast({
        title: 'Book Updated!',
        description: `"${values.title}" has been successfully updated.`,
      });
      router.push('/admin');
  
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Error updating book',
        description: error.message || 'There was an error updating the book.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isUserLoading || isUserDataLoading || isLoadingBook || isLoadingCategories || !userData) {
    return <LoadingSpinner />;
  }
  
  if (!userData.isAdmin) {
     return <div className="container mx-auto px-4 py-12 md:py-20 text-center">Redirecting...</div>;
  }
  
  if (!bookData) {
      return <div className="container mx-auto px-4 py-12 md:py-20 text-center">Book not found.</div>;
  }

  return (
    <div className="container mx-auto px-4 py-12 md:py-20">
      <div className="max-w-xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle className="font-headline text-2xl">Edit Book</CardTitle>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Title</FormLabel>
                      <FormControl>
                        <Input placeholder="The Great Gatsby" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="author"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Author</FormLabel>
                      <FormControl>
                        <Input placeholder="F. Scott Fitzgerald" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="categoryIds"
                  render={({ field }) => (
                    <FormItem>
                       <FormLabel>Categories</FormLabel>
                        <Popover>
                          <PopoverTrigger asChild>
                            <FormControl>
                              <Button
                                variant="outline"
                                role="combobox"
                                className="w-full justify-between font-normal"
                              >
                                {field.value?.length > 0
                                  ? `${field.value.length} selected`
                                  : "Select categories"}
                                <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                              </Button>
                            </FormControl>
                          </PopoverTrigger>
                          <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
                            <Command>
                              <CommandInput placeholder="Search categories..." />
                              <CommandList>
                                <CommandEmpty>No categories found.</CommandEmpty>
                                <CommandGroup>
                                  <ScrollArea className="h-48">
                                    {categories?.map((category) => {
                                      const isSelected = field.value?.includes(category.id);
                                      return (
                                        <CommandItem
                                          key={category.id}
                                          onSelect={() => {
                                            const newSelection = isSelected
                                              ? field.value?.filter((id) => id !== category.id)
                                              : [...(field.value || []), category.id];
                                            field.onChange(newSelection);
                                          }}
                                        >
                                          <div className={cn(
                                              "mr-2 flex h-4 w-4 items-center justify-center rounded-sm border border-primary",
                                              isSelected
                                              ? "bg-primary text-primary-foreground"
                                              : "opacity-50 [&_svg]:invisible"
                                          )}>
                                              <Check className="h-4 w-4" />
                                          </div>
                                          <span>{category.name}</span>
                                        </CommandItem>
                                      );
                                    })}
                                  </ScrollArea>
                                </CommandGroup>
                              </CommandList>
                            </Command>
                          </PopoverContent>
                        </Popover>
                       <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="price"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Price</FormLabel>
                      <FormControl>
                        <Input type="number" step="0.01" {...field} />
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
                      <FormLabel>Description</FormLabel>
                      <FormControl>
                        <Textarea placeholder="A novel about the American dream..." {...field} />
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
                        <FormLabel>Book Cover Image</FormLabel>
                        <FormDescription>Leave blank to keep the current image.</FormDescription>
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

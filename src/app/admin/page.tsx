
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
import type { Book, Category, User } from '@/lib/types';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useCollection, useFirestore, useUser, useMemoFirebase, useDoc } from '@/firebase';
import { collection, addDoc, doc, deleteDoc, setDoc } from 'firebase/firestore';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Check, ChevronsUpDown, Trash2, Edit } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { sampleCategories } from '@/lib/sample-data';
import { LoadingSpinner } from '@/components/loading-spinner';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import Image from 'next/image';
import Link from 'next/link';

const formSchema = z.object({
  title: z.string().min(2, { message: 'Title must be at least 2 characters.' }),
  author: z.string().min(2, { message: 'Author must be at least 2 characters.' }),
  categoryIds: z.array(z.string()).refine((value) => value.some((item) => item), {
    message: "You have to select at least one item.",
  }),
  price: z.coerce.number().positive({ message: 'Price must be a positive number.' }),
  description: z.string().min(10, { message: 'Description must be at least 10 characters.' }),
  imageUrl: z.any().refine((file) => file instanceof File, "Image is required."),
});

export default function AdminPage() {
  const { toast } = useToast();
  const router = useRouter();
  const firestore = useFirestore();
  const { user, isUserLoading } = useUser();

  const userDocRef = useMemoFirebase(() => (user ? doc(firestore, 'users', user.uid) : null), [user, firestore]);
  const { data: userData, isLoading: isUserDataLoading } = useDoc<User>(userDocRef);
  
  const booksQuery = useMemoFirebase(() => collection(firestore, 'books'), [firestore]);
  const { data: books, isLoading: isLoadingBooks } = useCollection<Book>(booksQuery);

  const categoriesQuery = useMemoFirebase(() => collection(firestore, 'categories'), [firestore]);
  const { data: dbCategories, isLoading: isLoadingCategories } = useCollection<Category>(categoriesQuery);

  const categories = dbCategories && dbCategories.length > 0 ? dbCategories : sampleCategories;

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
      title: '',
      author: '',
      categoryIds: [],
      price: 0,
      description: '',
      imageUrl: undefined,
    },
  });
  
  const handleDelete = async (bookId: string, bookTitle: string) => {
    if (!firestore) return;

    try {
        const bookRef = doc(firestore, 'books', bookId);
        await deleteDoc(bookRef);
        toast({
            title: 'Book Deleted',
            description: `"${bookTitle}" has been removed.`,
        });
    } catch(e: any) {
        toast({
            variant: "destructive",
            title: "Delete Failed",
            description: e.message || "Could not delete the book.",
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
            const booksCollection = collection(firestore, 'books');
            const docRef = await addDoc(booksCollection, {
                ...values,
                imageUrl,
            });
            // Also update the document with its own ID for easier reference
            await setDoc(docRef, { id: docRef.id }, { merge: true });

            toast({
                title: 'Book Added!',
                description: `"${values.title}" has been successfully added.`,
            });
            form.reset();
        } catch (error: any) {
            toast({
                variant: 'destructive',
                title: 'Error adding book',
                description: error.message || 'There was an error adding the book.',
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
        <h1 className="font-headline text-4xl md:text-5xl font-bold">Admin Dashboard</h1>
        <p className="mt-2 text-lg text-muted-foreground">Manage the book catalog.</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-12">
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle className="font-headline text-2xl">Add New Book</CardTitle>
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
                  <Button type="submit" className="w-full">Add Book</Button>
                </form>
              </Form>
            </CardContent>
          </Card>
        </div>
        <div className="lg:col-span-2">
            <Card>
                 <CardHeader>
                    <CardTitle className="font-headline text-2xl">Existing Books</CardTitle>
                </CardHeader>
                <CardContent>
                    {isLoadingBooks ? <LoadingSpinner /> : (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="hidden w-[100px] sm:table-cell">
                                        Image
                                    </TableHead>
                                    <TableHead>Title</TableHead>
                                    <TableHead>Author</TableHead>
                                    <TableHead className="hidden md:table-cell">Price</TableHead>
                                    <TableHead>
                                        <span className="sr-only">Actions</span>
                                    </TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {books?.map((book) => (
                                <TableRow key={book.id}>
                                    <TableCell className="hidden sm:table-cell">
                                        <Image
                                            alt={book.title}
                                            className="aspect-square rounded-md object-cover"
                                            height="64"
                                            src={book.imageUrl}
                                            width="64"
                                        />
                                    </TableCell>
                                    <TableCell className="font-medium">{book.title}</TableCell>
                                    <TableCell>{book.author}</TableCell>
                                    <TableCell className="hidden md:table-cell">₹{book.price.toFixed(2)}</TableCell>
                                    <TableCell>
                                         <div className="flex gap-2 justify-end">
                                            <Button asChild variant="outline" size="icon">
                                                <Link href={`/admin/books/${book.id}/edit`}>
                                                    <Edit className="h-4 w-4" />
                                                    <span className="sr-only">Edit</span>
                                                </Link>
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
                                                            This action cannot be undone. This will permanently delete the book
                                                            &quot;{book.title}&quot;.
                                                        </AlertDialogDescription>
                                                    </AlertDialogHeader>
                                                    <AlertDialogFooter>
                                                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                        <AlertDialogAction onClick={() => handleDelete(book.id, book.title)}>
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

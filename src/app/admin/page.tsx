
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
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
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
import { Check, ChevronsUpDown, Trash2, Edit, PlusCircle } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { sampleCategories } from '@/lib/sample-data';
import { LoadingSpinner } from '@/components/loading-spinner';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import Image from 'next/image';
import Link from 'next/link';

const formSchema = z.object({
  title: z.string().min(2, { message: 'Book Name must be at least 2 characters.' }),
  author: z.string().min(2, { message: 'Author Name must be at least 2 characters.' }),
  pages: z.coerce.number().positive({ message: 'Number of pages must be positive.' }),
  mrp: z.coerce.number().positive({ message: 'MRP must be a positive number.' }),
  discountedPrice: z.coerce.number().positive({ message: 'Discounted Price must be a positive number.' }),
  isbn: z.string().min(10, { message: 'ISBN must be at least 10 characters.' }),
  categoryIds: z.array(z.string()).refine((value) => value.some((item) => item), {
    message: "You have to select at least one item.",
  }),
  description: z.string().min(10, { message: 'Description must be at least 10 characters.' }),
  imageUrl: z.any().refine((file) => file instanceof File, "Front cover image is required."),
  imageUrlBack: z.any().refine((file) => file instanceof File, "Back cover image is required."),
  samplePdfUrl: z.any().refine((file) => file instanceof File && file.type === 'application/pdf', "A sample PDF is required."),
  ebookPdfUrl: z.any().refine((file) => file instanceof File && file.type === 'application/pdf', "An e-book PDF is required."),
});

// Helper to upload a file and get its Data URL
const getFileDataURL = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => resolve(e.target?.result as string);
        reader.onerror = (error) => reject(error);
        reader.readAsDataURL(file);
    });
};


export default function AdminPage() {
  const { toast } = useToast();
  const router = useRouter();
  const firestore = useFirestore();
  const { user, isUserLoading } = useUser();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCategoryDialogOpen, setCategoryDialogOpen] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');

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
      pages: 0,
      mrp: 0,
      discountedPrice: 0,
      isbn: '',
      categoryIds: [],
      description: '',
      imageUrl: undefined,
      imageUrlBack: undefined,
      samplePdfUrl: undefined,
      ebookPdfUrl: undefined,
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

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    if (!firestore) return;
    setIsSubmitting(true);
    
    try {
        const imageUrl = await getFileDataURL(values.imageUrl);
        const imageUrlBack = await getFileDataURL(values.imageUrlBack);
        const samplePdfUrl = await getFileDataURL(values.samplePdfUrl);
        const ebookPdfUrl = await getFileDataURL(values.ebookPdfUrl);

        const booksCollection = collection(firestore, 'books');
        const docRef = await addDoc(booksCollection, {
            ...values,
            imageUrl,
            imageUrlBack,
            samplePdfUrl,
            ebookPdfUrl,
        });
        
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
    } finally {
        setIsSubmitting(false);
    }
  };

  const handleCreateCategory = async () => {
    if (!firestore || !newCategoryName.trim()) {
      toast({ variant: 'destructive', title: 'Category name cannot be empty.' });
      return;
    }
    try {
      const categoriesCollection = collection(firestore, 'categories');
      const docRef = await addDoc(categoriesCollection, { name: newCategoryName.trim() });
      await setDoc(docRef, { id: docRef.id }, { merge: true });

      // Add new category to the form selection
      const currentCategoryIds = form.getValues('categoryIds');
      form.setValue('categoryIds', [...currentCategoryIds, docRef.id]);
      
      toast({ title: 'Category Created', description: `"${newCategoryName}" has been added.` });
      setNewCategoryName('');
      setCategoryDialogOpen(false);
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Error creating category', description: error.message });
    }
  };
  
  if (isUserLoading || isUserDataLoading || !userData) {
    return <LoadingSpinner />;
  }
  
  if (!userData.isAdmin) {
     return <div className="container mx-auto px-4 py-12 md:py-20 text-center">Redirecting...</div>;
  }

  return (
    <>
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
                          <FormLabel>Book Name</FormLabel>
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
                          <FormLabel>Author Name</FormLabel>
                          <FormControl>
                            <Input placeholder="F. Scott Fitzgerald" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="pages"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Num. of Book Pages</FormLabel>
                          <FormControl>
                            <Input type="number" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                          control={form.control}
                          name="mrp"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>MRP Price</FormLabel>
                              <FormControl>
                                <Input type="number" step="0.01" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="discountedPrice"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Discounted Price</FormLabel>
                              <FormControl>
                                <Input type="number" step="0.01" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                    </div>
                    <FormField
                      control={form.control}
                      name="isbn"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>ISBN</FormLabel>
                          <FormControl>
                            <Input placeholder="978-3-16-148410-0" {...field} />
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
                                    <CommandGroup>
                                        <CommandItem
                                            onSelect={() => setCategoryDialogOpen(true)}
                                            className="text-primary cursor-pointer"
                                        >
                                            <PlusCircle className="mr-2 h-4 w-4" />
                                            Create new category
                                        </CommandItem>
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
                            <FormLabel>Book Cover Image (Front)</FormLabel>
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
                        name="imageUrlBack"
                        render={({ field: { onChange, value, ...rest } }) => (
                            <FormItem>
                            <FormLabel>Book Cover Image (Back)</FormLabel>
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
                        name="samplePdfUrl"
                        render={({ field: { onChange, value, ...rest } }) => (
                            <FormItem>
                            <FormLabel>Sample PDF</FormLabel>
                            <FormControl>
                                <Input
                                type="file"
                                accept="application/pdf"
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
                        name="ebookPdfUrl"
                        render={({ field: { onChange, value, ...rest } }) => (
                            <FormItem>
                            <FormLabel>E-book PDF</FormLabel>
                            <FormControl>
                                <Input
                                type="file"
                                accept="application/pdf"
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
                      {isSubmitting ? 'Adding Book...' : 'Add Book'}
                    </Button>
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
                                      <TableCell className="hidden md:table-cell">
                                          {typeof book.discountedPrice === 'number' ? `₹${book.discountedPrice.toFixed(2)}` : 'N/A'}
                                      </TableCell>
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
      
      <Dialog open={isCategoryDialogOpen} onOpenChange={setCategoryDialogOpen}>
          <DialogContent>
              <DialogHeader>
                  <DialogTitle>Create New Category</DialogTitle>
                  <DialogDescription>
                      Enter the name for the new book category. It will be automatically selected after creation.
                  </DialogDescription>
              </DialogHeader>
              <div className="py-4">
                  <Input 
                      placeholder="e.g., Contemporary Fiction"
                      value={newCategoryName}
                      onChange={(e) => setNewCategoryName(e.target.value)}
                  />
              </div>
              <DialogFooter>
                  <Button variant="outline" onClick={() => setCategoryDialogOpen(false)}>Cancel</Button>
                  <Button onClick={handleCreateCategory}>Create</Button>
              </DialogFooter>
          </DialogContent>
      </Dialog>
    </>
  );
}

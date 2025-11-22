
import { Book, Category, CartItem, Review, User, SlideshowImage } from '@/lib/types';

export const sampleCategories: Category[] = [
  { id: '1', name: 'Classic Literature', imageUrl: 'https://picsum.photos/seed/cat1/400/600' },
  { id: '2', name: 'Dystopian Fiction', imageUrl: 'https://picsum.photos/seed/cat2/400/600' },
  { id: '3', name: 'Coming-of-Age', imageUrl: 'https://picsum.photos/seed/cat3/400/600' },
  { id: '4', name: 'Romance', imageUrl: 'https://picsum.photos/seed/cat4/400/600' },
  { id: '5', name: 'Adventure', imageUrl: 'https://picsum.photos/seed/cat5/400/600' },
  { id: '6', name: 'Fantasy', imageUrl: 'https://picsum.photos/seed/cat6/400/600' },
  { id: '7', name: 'Gothic Fiction', imageUrl: 'https://picsum.photos/seed/cat7/400/600' },
  { id: '8', name: 'Science Fiction', imageUrl: 'https://picsum.photos/seed/cat8/400/600' },
  { id: '9', name: 'Mystery', imageUrl: 'https://picsum.photos/seed/cat9/400/600' },
  { id: '10', name: 'Thriller', imageUrl: 'https://picsum.photos/seed/cat10/400/600' },
  { id: '11', name: 'Horror', imageUrl: 'https://picsum.photos/seed/cat11/400/600' },
  { id: '12', name: 'Biography', imageUrl: 'https://picsum.photos/seed/cat12/400/600' },
  { id: '13', name: 'Autobiography', imageUrl: 'https://picsum.photos/seed/cat13/400/600' },
  { id: '14', name: 'History', imageUrl: 'https://picsum.photos/seed/cat14/400/600' },
  { id: '15', name: 'Philosophy', imageUrl: 'https://picsum.photos/seed/cat15/400/600' },
  { id: '16', name: 'Psychology', imageUrl: 'https://picsum.photos/seed/cat16/400/600' },
  { id: '17', name: 'Self-Help', imageUrl: 'https://picsum.photos/seed/cat17/400/600' },
  { id: '18', name: 'Business', imageUrl: 'https://picsum.photos/seed/cat18/400/600' },
  { id: '19', name: 'Economics', imageUrl: 'https://picsum.photos/seed/cat19/400/600' },
  { id: '20', name: 'Poetry', imageUrl: 'https://picsum.photos/seed/cat20/400/600' },
  { id: '21', name: 'Drama', imageUrl: 'https://picsum.photos/seed/cat21/400/600' },
  { id: '22', name: 'Comedy', imageUrl: 'https://picsum.photos/seed/cat22/400/600' },
  { id: '23', name: 'Satire', imageUrl: 'https://picsum.photos/seed/cat23/400/600' },
  { id: '24', name: 'Crime', imageUrl: 'https://picsum.photos/seed/cat24/400/600' },
  { id: '25', name: 'Historical Fiction', imageUrl: 'https://picsum.photos/seed/cat25/400/600' },
  { id: '26', name: 'Urban Fantasy', imageUrl: 'https://picsum.photos/seed/cat26/400/600' },
  { id: '27', name: 'High Fantasy', imageUrl: 'https://picsum.photos/seed/cat27/400/600' },
  { id: '28', name: 'Epic Fantasy', imageUrl: 'https://picsum.photos/seed/cat28/400/600' },
  { id: '29', name: 'Dark Fantasy', imageUrl: 'https://picsum.photos/seed/cat29/400/600' },
  { id: '30', name: 'Fairy Tale', imageUrl: 'https://picsum.photos/seed/cat30/400/600' },
  { id: '31', name: 'Mythology', imageUrl: 'https://picsum.photos/seed/cat31/400/600' },
  { id: '32', name: 'Magical Realism', imageUrl: 'https://picsum.photos/seed/cat32/400/600' },
  { id: '33', name: 'Space Opera', imageUrl: 'https://picsum.photos/seed/cat33/400/600' },
  { id: '34', name: 'Cyberpunk', imageUrl: 'https://picsum.photos/seed/cat34/400/600' },
  { id: '35', name: 'Steampunk', imageUrl: 'https://picsum.photos/seed/cat35/400/600' },
  { id: '36', name: 'Military Sci-Fi', imageUrl: 'https://picsum.photos/seed/cat36/400/600' },
  { id: '37', name: 'Hard Sci-Fi', imageUrl: 'https://picsum.photos/seed/cat37/400/600' },
  { id: '38', name: 'Fiction', imageUrl: 'https://picsum.photos/seed/cat38/400/600' },
  { id: '39', name: 'Science', imageUrl: 'https://picsum.photos/seed/cat39/400/600' },
  { id: '40', name: 'Physics', imageUrl: 'https://picsum.photos/seed/cat40/400/600' },
  { id: '41', name: 'Chemistry', imageUrl: 'https://picsum.photos/seed/cat41/400/600' },
  { id: '42', name: 'Biology', imageUrl: 'https://picsum.photos/seed/cat42/400/600' },
  { id: '43', name: 'Astronomy', imageUrl: 'https://picsum.photos/seed/cat43/400/600' },
  { id: '44', name: 'Geology', imageUrl: 'https://picsum.photos/seed/cat44/400/600' },
  { id: '45', name: 'Mathematics', imageUrl: 'https://picsum.photos/seed/cat45/400/600' },
  { id: '101', name: 'Young Adult', imageUrl: 'https://picsum.photos/seed/cat101/400/600' },
];

export const sampleBooks: Book[] = [
  {
    id: '11',
    title: 'The Silent Patient',
    author: 'Alex Michaelides',
    price: 13.99,
    description: 'A psychological thriller about a woman\'s act of violence against her husband and the therapist obsessed with uncovering her motive.',
    categoryIds: ['2', '9', '10'],
    imageUrl: 'https://picsum.photos/seed/book11/400/600',
    themeColor: '220 10% 95%', // light gray tint
  },
  {
    id: '12',
    title: 'Circe',
    author: 'Madeline Miller',
    price: 14.50,
    description: 'A feminist retelling of the Greek myth of Circe, the goddess of magic.',
    categoryIds: ['6', '31', '25'],
    imageUrl: 'https://picsum.photos/seed/book12/400/600',
    themeColor: '210 50% 97%', // very light blue tint
  },
  {
    id: '13',
    title: 'Project Hail Mary',
    author: 'Andy Weir',
    price: 16.00,
    description: 'An amnesiac astronaut awakens on a solo mission in deep space, tasked with saving humanity from extinction.',
    categoryIds: ['8', '37'],
    imageUrl: 'https://picsum.photos/seed/book13/400/600',
    themeColor: '250 40% 96%', // soft lavender
  },
  {
    id: '14',
    title: 'The Vanishing Half',
    author: 'Brit Bennett',
    price: 12.99,
    description: 'The story of identical twin sisters who run away from home at sixteen and choose to live in two very different worlds, one black and one white.',
    categoryIds: ['1', '25'],
    imageUrl: 'https://picsum.photos/seed/book14/400/600',
    themeColor: '270 50% 96%', // light purple tint
  },
  {
    id: '15',
    title: 'Klara and the Sun',
    author: 'Kazuo Ishiguro',
    price: 15.50,
    description: 'A novel seen through the eyes of Klara, an Artificial Friend with outstanding observational qualities, who, from her place in the store, watches the behavior of those who come in to browse.',
    categoryIds: ['8', '2'],
    imageUrl: 'https://picsum.photos/seed/book15/400/600',
    themeColor: '50 50% 95%', // light yellow tint
  },
  {
    id: '1',
    title: 'The Great Gatsby',
    author: 'F. Scott Fitzgerald',
    price: 10.99,
    description: 'A novel about the American dream, set in the Roaring Twenties. It tells the story of the mysterious millionaire Jay Gatsby and his obsession for the beautiful Daisy Buchanan.',
    categoryIds: ['1'],
    imageUrl: 'https://picsum.photos/seed/book1/400/600',
    themeColor: '210 40% 96.1%', // Light Grayish Blue
  },
  {
    id: '2',
    title: '1984',
    author: 'George Orwell',
    price: 9.99,
    description: 'A dystopian novel set in Airstrip One, a province of the superstate Oceania in a world of perpetual war, omnipresent government surveillance, and public manipulation.',
    categoryIds: ['2'],
    imageUrl: 'https://picsum.photos/seed/book2/400/600',
    themeColor: '20 50% 95%', // Soft Orange
  },
  {
    id: '3',
    title: 'To Kill a Mockingbird',
    author: 'Harper Lee',
    price: 12.50,
    description: 'A novel about the seriousness of the issues of rape and racial inequality. The story is told through the eyes of a young girl, Scout Finch.',
    categoryIds: ['1', '3'],
    imageUrl: 'https://picsum.photos/seed/book3/400/600',
    themeColor: '50 30% 94%', // Pale Yellow
  },
  {
    id: '4',
    title: 'The Catcher in the Rye',
    author: 'J.D. Salinger',
    price: 8.99,
    description: 'A story about adolescent alienation and loss of innocence. The protagonist, Holden Caulfield, has become an icon for teenage rebellion.',
    categoryIds: ['3'],
    imageUrl: 'https://picsum.photos/seed/book4/400/600',
    themeColor: '350 40% 96%', // Soft Pink
  },
  {
    id: '5',
    title: 'Pride and Prejudice',
    author: 'Jane Austen',
    price: 7.99,
    description: 'A romantic novel of manners, which charts the emotional development of the protagonist, Elizabeth Bennet, who learns the error of making hasty judgments.',
    categoryIds: ['1', '4'],
    imageUrl: 'https://picsum.photos/seed/book5/400/600',
    themeColor: '120 20% 95%', // Mint Green
  },
  {
    id: '6',
    title: 'Moby-Dick',
    author: 'Herman Melville',
    price: 14.99,
    description: "The narrative of the sailor Ishmael's quest to find the white whale Moby Dick, on the Pequod, captained by the monomaniacal Captain Ahab.",
    categoryIds: ['1', '5'],
    imageUrl: 'https://picsum.photos/seed/book6/400/600',
    themeColor: '210 40% 96.1%', // Light Grayish Blue
  },
  {
    id: '7',
    title: "The Hobbit",
    author: "J.R.R. Tolkien",
    price: 11.99,
    description: "A fantasy novel about the hobbit Bilbo Baggins, who is swept into an epic quest to reclaim the lost Dwarf Kingdom of Erebor from the fearsome dragon Smaug.",
    categoryIds: ['5', '6'],
    imageUrl: "https://picsum.photos/seed/book7/400/600",
    themeColor: '50 30% 94%', // Pale Yellow
  },
  {
    id: '8',
    title: "Frankenstein",
    author: "Mary Shelley",
    price: 9.50,
    description: "A Gothic novel that tells the story of Victor Frankenstein, a young scientist who creates a sapient creature in an unorthodox scientific experiment.",
    categoryIds: ['1', '7', '8'],
    imageUrl: "https://picsum.photos/seed/book8/400/600",
    themeColor: '20 50% 95%', // Soft Orange
  },
  {
    id: '9',
    title: 'Dune',
    author: 'Frank Herbert',
    price: 15.00,
    description: 'A science fiction novel set in the distant future amidst a feudal interstellar society in which various noble houses control planetary fiefs.',
    categoryIds: ['8'],
    imageUrl: 'https://picsum.photos/seed/book9/400/600',
    themeColor: '350 40% 96%', // Soft Pink
  },
  {
    id: '10',
    title: 'Wuthering Heights',
    author: 'Emily Brontë',
    price: 8.50,
    description: 'A wild, passionate story of the intense and almost demonic love between Catherine Earnshaw and Heathcliff, a foundling adopted by Catherine\'s father.',
    categoryIds: ['1', '7'],
    imageUrl: 'https://picsum.photos/seed/book10/400/600',
    themeColor: '120 20% 95%', // Mint Green
  },
];

export const sampleCartItems: CartItem[] = [
    {
        id: '1',
        book: sampleBooks.find(b => b.id === '1')!,
        quantity: 2
    },
    {
        id: '5',
        book: sampleBooks.find(b => b.id === '5')!,
        quantity: 1
    },
    {
        id: '7',
        book: sampleBooks.find(b => b.id === '7')!,
        quantity: 3
    }
];

export const sampleReviews: Review[] = [
    {
        id: 'r1',
        bookId: '1',
        reviewer: 'Alice',
        avatarUrl: 'https://picsum.photos/seed/user1/40/40',
        rating: 5,
        comment: 'An absolute masterpiece. The prose is beautiful, and the characters are unforgettable. A must-read for any lover of literature.',
        date: '2024-05-20'
    },
    {
        id: 'r2',
        bookId: '1',
        reviewer: 'Bob',
        avatarUrl: 'https://picsum.photos/seed/user2/40/40',
        rating: 4,
        comment: 'A poignant look at the American Dream. The symbolism is rich, though the pacing can be slow at times. Still, a classic for a reason.',
        date: '2024-05-18'
    },
    {
        id: 'r3',
        bookId: '2',
        reviewer: 'Charlie',
        avatarUrl: 'https://picsum.photos/seed/user3/40/40',
        rating: 5,
        comment: 'Chillingly relevant. Orwell\'s vision of the future is a stark warning that everyone should heed. This book has stayed with me for years.',
        date: '2024-04-10'
    },
     {
        id: 'r4',
        bookId: '1',
        reviewer: 'Diana',
        avatarUrl: 'https://picsum.photos/seed/user4/40/40',
        rating: 3,
        comment: 'I found it a bit overrated. The characters felt distant and hard to connect with. Beautiful writing, but the story left me cold.',
        date: '2024-05-15'
    }
];

export const sampleUsers: User[] = [
  {
    id: 'usr1',
    name: 'Alice Johnson',
    email: 'alice.j@example.com',
    signupDate: '2024-01-15T10:30:00Z',
    lastLogin: '2024-07-20T15:00:00Z',
    isAdmin: false,
  },
  {
    id: 'usr2',
    name: 'Bob Smith',
    email: 'bob.smith@example.com',
    signupDate: '2024-02-20T08:00:00Z',
    lastLogin: '2024-07-19T11:45:00Z',
    isAdmin: false,
  },
  {
    id: 'usr3',
    name: 'Charlie Brown',
    email: 'charlie@example.com',
    signupDate: '2024-03-10T12:00:00Z',
    lastLogin: '2024-07-21T09:10:00Z',
    isAdmin: false,
  },
  {
    id: 'usr4',
    name: 'Diana Prince',
    email: 'diana.p@example.com',
    signupDate: '2024-05-01T18:20:00Z',
    lastLogin: '2024-07-21T18:30:00Z',
    isAdmin: false,
  },
  {
    id: 'usr5',
    name: 'Admin User',
    email: 'root@kavithedal.com',
    signupDate: '2024-01-01T00:00:00Z',
    lastLogin: '2024-07-22T00:00:00Z',
    isAdmin: true,
  },
];

export const sampleSlideshowImages: SlideshowImage[] = [
  {
    id: 'slide1',
    imageUrl: 'https://picsum.photos/seed/slide1/800/800',
    altText: 'A beautiful stack of old books.',
    linkUrl: '/books'
  },
  {
    id: 'slide2',
    imageUrl: 'https://picsum.photos/seed/slide2/800/800',
    altText: 'A person reading a book in a cozy chair.',
    linkUrl: '/categories'
  },
  {
    id: 'slide3',
    imageUrl: 'https://picsum.photos/seed/slide3/800/800',
    altText: 'An open book with pages fluttering.',
    linkUrl: '/about'
  }
];


'use client';

import Link from 'next/link';
import { Twitter, Facebook, Instagram, Phone, Mail, MapPin } from 'lucide-react';
import Image from 'next/image';
import { useDoc, useFirestore, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import type { SocialLinks } from '@/lib/types';
import { Skeleton } from './ui/skeleton';

export function Footer() {
  const logoUrl = "https://i.imgur.com/gOFq3Iu.png";
  const logoDescription = "Kavithedal Logo";
  
  const firestore = useFirestore();
  const socialLinksRef = useMemoFirebase(() => doc(firestore, 'siteContent', 'socialLinks'), [firestore]);
  const { data: socialLinks, isLoading } = useDoc<SocialLinks>(socialLinksRef);

  return (
    <footer className="bg-secondary text-secondary-foreground">
      <div className="container mx-auto px-4 py-16 md:py-24">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-10">
          {/* Column 1: About */}
          <div className="space-y-4 rounded-lg bg-secondary-foreground/5 p-6">
            <div className="flex items-center">
               <div
                  style={{
                      backgroundImage: `url(${logoUrl})`,
                      backgroundSize: 'contain',
                      backgroundRepeat: 'no-repeat',
                      backgroundPosition: 'center left',
                      width: '150px',
                      height: '50px',
                  }}
                  aria-label={logoDescription}
                />
            </div>
            <p className="text-sm text-secondary-foreground">
              Your curated corner for the world's most captivating books and literary adventures.
            </p>
             <div className="flex space-x-4 pt-2">
                {isLoading ? (
                    <div className="flex space-x-4">
                        <Skeleton className="h-6 w-6" />
                        <Skeleton className="h-6 w-6" />
                        <Skeleton className="h-6 w-6" />
                    </div>
                ) : (
                    <>
                        {socialLinks?.twitterUrl && (
                            <Link href={socialLinks.twitterUrl} target="_blank" rel="noopener noreferrer" className="text-secondary-foreground hover:text-white transition-colors">
                                <Twitter className="h-6 w-6" />
                                <span className="sr-only">Twitter</span>
                            </Link>
                        )}
                        {socialLinks?.facebookUrl && (
                            <Link href={socialLinks.facebookUrl} target="_blank" rel="noopener noreferrer" className="text-secondary-foreground hover:text-white transition-colors">
                                <Facebook className="h-6 w-6" />
                                <span className="sr-only">Facebook</span>
                            </Link>
                        )}
                        {socialLinks?.instagramUrl && (
                            <Link href={socialLinks.instagramUrl} target="_blank" rel="noopener noreferrer" className="text-secondary-foreground hover:text-white transition-colors">
                                <Instagram className="h-6 w-6" />
                                <span className="sr-only">Instagram</span>
                            </Link>
                        )}
                    </>
                )}
            </div>
          </div>

          {/* Column 2: Reach Us */}
          <div className="space-y-4 rounded-lg bg-secondary-foreground/5 p-6">
            <h3 className="font-headline text-lg font-semibold">Reach Us</h3>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start">
                <Phone className="h-5 w-5 mr-3 mt-0.5 text-primary flex-shrink-0"/>
                <a href="tel:+1234567890" className="text-secondary-foreground hover:text-white transition-colors">+1 (234) 567-890</a>
              </li>
              <li className="flex items-start">
                <Mail className="h-5 w-5 mr-3 mt-0.5 text-primary flex-shrink-0"/>
                <a href="mailto:kavithedaldpi@gmail.com" className="text-secondary-foreground hover:text-white transition-colors">kavithedaldpi@gmail.com</a>
              </li>
              <li className="flex items-start">
                <MapPin className="h-5 w-5 mr-3 mt-0.5 text-primary flex-shrink-0"/>
                <span className="text-secondary-foreground">123 Bookworm Lane,<br/>Reader's City, BK 54321</span>
              </li>
            </ul>
          </div>

          {/* Column 3: Quick Links */}
          <div className="space-y-4 rounded-lg bg-secondary-foreground/5 p-6">
            <h3 className="font-headline text-lg font-semibold">Quick Links</h3>
            <nav className="flex flex-col space-y-2 text-sm">
              <Link href="/" className="font-semibold text-secondary-foreground hover:text-white transition-colors">Home</Link>
              <Link href="/books" className="font-semibold text-secondary-foreground hover:text-white transition-colors">Books</Link>
              <Link href="/categories" className="font-semibold text-secondary-foreground hover:text-white transition-colors">Categories</Link>
              <Link href="/about" className="font-semibold text-secondary-foreground hover:text-white transition-colors">About</Link>
              <Link href="/author-submission" className="font-semibold text-secondary-foreground hover:text-white transition-colors">For Authors</Link>
            </nav>
          </div>

          {/* Column 4: Map */}
          <div className="space-y-4 rounded-lg bg-secondary-foreground/5 p-6">
             <h3 className="font-headline text-lg font-semibold">Our Location</h3>
             <div className="overflow-hidden rounded-lg shadow-md aspect-video">
                <iframe 
                    src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3022.608339333334!2d-73.98785368459388!3d40.74844097932824!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x89c259a9a4b3f5a7%3A0x68bdfd188b8c2d58!2sEmpire%20State%20Building!5e0!3m2!1sen!2sus!4v1628 Empire State Building" 
                    width="100%" 
                    height="100%" 
                    style={{border:0}} 
                    allowFullScreen={false} 
                    loading="lazy"
                    title="Company Location"
                ></iframe>
             </div>
          </div>
        </div>
        
        <div className="mt-12 pt-10 border-t border-secondary-foreground/20 text-center text-sm text-secondary-foreground">
          <p>&copy; {new Date().getFullYear()} Kavithedal. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}

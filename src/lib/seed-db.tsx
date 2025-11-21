
'use client';

import { useFirestore } from '@/firebase';
import { collection, writeBatch, getDocs, limit, query } from 'firebase/firestore';
import { useEffect } from 'react';
import { sampleCategories } from './sample-data';

// This component is designed to run once to seed the database.
// It checks if the 'categories' collection is empty and, if so, populates it.
export function SeedDatabase() {
  const firestore = useFirestore();

  useEffect(() => {
    const seedData = async () => {
      if (!firestore) return;

      const categoriesCollection = collection(firestore, 'categories');
      const q = query(categoriesCollection, limit(1));
      const snapshot = await getDocs(q);

      // Only seed if the collection is empty
      if (snapshot.empty) {
        console.log('Seeding database with categories...');
        const batch = writeBatch(firestore);
        
        sampleCategories.forEach((category) => {
          const docRef = collection(firestore, 'categories');
          batch.set(docRef.doc(category.id), category);
        });

        try {
          await batch.commit();
          console.log('Database seeded successfully!');
        } catch (error) {
          console.error('Error seeding database:', error);
        }
      }
    };

    seedData();
  }, [firestore]);

  // This component does not render anything
  return null;
}

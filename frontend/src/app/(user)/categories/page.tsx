'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { getCategories } from '@/lib/api';
import { motion } from 'framer-motion';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import type { Category } from '@/lib/types';

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchCategories = async () => {
      setIsLoading(true);
      const fetchedCategories = await getCategories();
      setCategories(fetchedCategories);
      setIsLoading(false);
    };
    fetchCategories();
  }, []);

  const containerVariants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.5,
        ease: 'easeOut',
      },
    },
  };
  
  return (
    <div className="bg-background px-4 sm:px-6 lg:px-8">
      <header className="py-12 text-left">
          <h1 className="text-2xl font-extrabold tracking-tight">
              All Collections
          </h1>
          <p className="mt-2 max-w-2xl text-lg text-muted-foreground">
              Discover curated styles that define you. From essential streetwear to custom designs, your next favorite outfit awaits.
          </p>
      </header>

      {isLoading ? (
        <div className="pb-16 md:pb-24 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="w-full aspect-square rounded-lg" />)}
        </div>
      ) : (
        <motion.section
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="pb-16 md:pb-24 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {categories.length > 0 ? categories.map((category) => (
            <motion.div key={category.id} variants={itemVariants}>
              <Link
                href={`/products?category=${category.slug}`}
                className="group block relative overflow-hidden rounded-lg shadow-sm border bg-card"
              >
                <Image
                  src={category.image}
                  alt={category.name}
                  width={800}
                  height={800}
                  className="w-full aspect-square object-cover transition-transform duration-500 group-hover:scale-105"
                  data-ai-hint="fashion category"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/40 to-transparent" />
                <div className="absolute bottom-0 left-0 p-6 w-full">
                  <h3 className="text-2xl font-bold text-white">{category.name}</h3>
                  <p className="mt-1 text-sm text-white/80">{category.description}</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                      {category.subCategories.slice(0,3).map(sub => (
                          <Badge key={sub.id} variant="secondary" className="font-normal bg-white/20 text-white backdrop-blur-sm border-0 pointer-events-none">{sub.name}</Badge>
                      ))}
                  </div>
                  <Button variant="outline" className="mt-4 bg-transparent text-white border-white/50 hover:bg-white/10 hover:text-white transition-all duration-300 transform group-hover:translate-y-0 translate-y-2 opacity-0 group-hover:opacity-100">
                        Shop Now
                    </Button>
                </div>
              </Link>
            </motion.div>
          )) : (
            <p className="col-span-full text-center text-muted-foreground">No categories found.</p>
          )}
        </motion.section>
      )}
    </div>
  );
}

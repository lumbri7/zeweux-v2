'use client';

import Image from 'next/image';
import Link from 'next/link';
import React, { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { ProductCard } from '@/components/user/ProductCard';
import { getFeaturedProducts, getFeaturedCategories, getHomepageContent, getStoreSettings } from '@/lib/api';
import { motion } from 'framer-motion';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from '@/components/ui/carousel';
import Autoplay from "embla-carousel-autoplay";
import { Card, CardContent } from '@/components/ui/card';
import type { HeroLink, Product, Category, HomepageContent as HomepageContentType } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';

interface StoreSettings {
  services: {
      pod: boolean;
  };
}


export default function HomePage() {
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [featuredCategories, setFeaturedCategories] = useState<Category[]>([]);
  const [homepageContent, setHomepageContent] = useState<HomepageContentType | null>(null);
  const [settings, setSettings] = useState<StoreSettings | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const [products, categories, content, storeSettings] = await Promise.all([
          getFeaturedProducts(),
          getFeaturedCategories(),
          getHomepageContent(),
          getStoreSettings(),
        ]);
        setFeaturedProducts(products.slice(0, 10));
        setFeaturedCategories(categories);
        setHomepageContent(content);
        setSettings(storeSettings);
      } catch (error) {
        console.error("Failed to fetch homepage data", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  const sectionVariants = {
    hidden: { opacity: 0, y: 50 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' } },
  };

  const [api, setApi] = useState<CarouselApi>()
  const [current, setCurrent] = useState(0)
  const [count, setCount] = useState(0)

  useEffect(() => {
    if (!api) {
      return
    }

    setCount(api.scrollSnapList().length)
    setCurrent(api.selectedScrollSnap() + 1)

    api.on("select", () => {
      setCurrent(api.selectedScrollSnap() + 1)
    })
  }, [api])

  const scrollTo = useCallback((index: number) => {
    api?.scrollTo(index);
  }, [api]);

  const getLinkUrl = (link: HeroLink): string => {
    if (!link.enabled) return '#';
    switch (link.linkType) {
        case 'url':
            return link.linkValue || '#';
        case 'product':
            return `/products/${link.linkValue}`;
        case 'category':
            return `/products?category=${link.linkValue}`;
        case 'trending':
            return '/products?sort=trending';
        case 'new-arrivals':
            return '/products?sort=newest';
        case 'categories-page':
            return '/categories';
        default:
            return '#';
    }
  };


  return (
    <div className="space-y-4">
      {/* Hero Section */}
      <section className="relative w-full mt-4 px-4 sm:px-6 lg:px-8">
        {isLoading ? (
          <Skeleton className="aspect-[3/4] md:aspect-[5/2] w-full rounded-2xl" />
        ) : (
          homepageContent && homepageContent.heroSlides.length > 0 && (
            <>
              <Carousel
                setApi={setApi}
                opts={{
                  align: "start",
                  loop: true,
                }}
                plugins={[
                  Autoplay({
                    delay: 5000,
                    stopOnInteraction: true,
                  }),
                ]}
                className="w-full"
              >
                <CarouselContent>
                  {homepageContent.heroSlides.map((slide) => (
                    <CarouselItem key={slide.id}>
                      <Link href={getLinkUrl(slide.link)} className="block group">
                        <div className="relative aspect-[3/4] md:aspect-[5/2] w-full rounded-2xl overflow-hidden shadow-2xl bg-muted">
                          <Image
                            src={slide.mobileImageUrl}
                            alt={slide.description}
                            fill
                            className="object-cover md:hidden"
                            priority
                            data-ai-hint={slide.imageHint}
                          />
                          <Image
                            src={slide.desktopImageUrl}
                            alt={slide.description}
                            fill
                            className="object-cover hidden md:block"
                            priority
                            data-ai-hint={slide.imageHint}
                          />
                        </div>
                      </Link>
                    </CarouselItem>
                  ))}
                </CarouselContent>
              </Carousel>
              <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 flex gap-2">
                  {Array.from({ length: Math.min(count, 10) }).map((_, i) => (
                    <button
                      key={i}
                      onClick={() => scrollTo(i)}
                      className={`h-2 w-2 rounded-full transition-all duration-300 ${
                        current === i + 1 ? 'w-6 bg-white' : 'bg-white/50'
                      }`}
                      aria-label={`Go to slide ${i + 1}`}
                    />
                  ))}
              </div>
            </>
          )
        )}
      </section>


      {/* Featured Products Section */}
      <motion.section
        variants={sectionVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.1 }}
        className="pt-8"
      >
        <div className="px-4 sm:px-6 lg:px-8">
            <div className="mb-8">
              <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight">Featured Products</h2>
              <p className="mt-4 max-w-2xl text-lg text-muted-foreground">
                Handpicked styles, just for you. Our most popular items.
              </p>
            </div>
            {isLoading ? (
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="space-y-2">
                      <Skeleton className="aspect-[3/4] w-full" />
                      <Skeleton className="h-4 w-2/3" />
                      <Skeleton className="h-5 w-1/2" />
                  </div>
                ))}
              </div>
            ) : (
              featuredProducts.length > 0 ? (
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                  {featuredProducts.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              ) : (
                <p>No featured products available.</p>
              )
            )}
             <div className="mt-8">
                <Button asChild size="lg" variant="outline" className="rounded-full font-bold">
                    <Link href="/products">View All Products</Link>
                </Button>
            </div>
        </div>
      </motion.section>

      {/* Featured Categories Section */}
      <motion.section
        variants={sectionVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.2 }}
        className="pb-8 px-4 sm:px-6 lg:px-8"
      >
        <div className="mb-8 text-left mt-12">
          <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight">{homepageContent?.featuredCategoriesTitle || 'Featured Categories'}</h2>
          <p className="mt-4 max-w-2xl text-lg text-muted-foreground">
            {homepageContent?.featuredCategoriesSubtitle || 'Curated styles that define you. Find your fit.'}
          </p>
        </div>
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="aspect-[4/3] w-full rounded-lg" />
            ))}
          </div>
        ) : (
          featuredCategories.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {featuredCategories.map((category) => (
                  <Card key={category.id} className="overflow-hidden group transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
                    <Link href={`/products?category=${category.slug}`} className="block">
                      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
                        <Image
                          src={category.image}
                          alt={category.name}
                          fill
                          className="object-cover transition-transform duration-500 group-hover:scale-105"
                          data-ai-hint="fashion category"
                        />
                      </div>
                      <CardContent className="p-6">
                        <h3 className="text-xl font-bold">{category.name}</h3>
                        <p className="mt-2 text-sm text-muted-foreground">{category.description}</p>
                        <Button variant="link" className="p-0 mt-4 h-auto text-primary">Shop Now &rarr;</Button>
                      </CardContent>
                    </Link>
                  </Card>
              ))}
            </div>
          ) : (
            <p>No featured categories available.</p>
          )
        )}
      </motion.section>

      {/* POD Highlight Section */}
      {settings?.services?.pod && (
        <motion.section
          variants={sectionVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.3 }}
          className="py-8 px-4 sm:px-6 lg:px-8"
        >
          <div className="bg-card rounded-2xl shadow-lg overflow-hidden">
            <div className="grid md:grid-cols-2 items-center">
              <div className="p-8 md:p-12">
                   <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight">Create Your Own Style</h2>
                   <p className="mt-4 text-lg text-muted-foreground max-w-2xl">
                      Unleash your creativity with our Print-on-Demand service. Add your own designs, text, or photos to high-quality apparel. Perfect for personal style, gifts, or your own brand.
                   </p>
                   <Button asChild size="lg" className="mt-8 rounded-full font-bold">
                       <Link href="/custom">Start Customizing</Link>
                   </Button>
              </div>
               <div className="relative h-64 md:h-full w-full bg-muted">
                  <Image
                      src="https://images.unsplash.com/photo-1593747176945-ef77e62547eb?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHw5fHxjdXN0b20lMjBwcmludGluZ3xlbnwwfHx8fDE3Njg1NDM5MTN8MA&ixlib=rb-4.1.0&q=80&w=1080"
                      alt="Custom printing machine"
                      fill
                      className="object-cover"
                      data-ai-hint="custom printing"
                  />
              </div>
            </div>
          </div>
        </motion.section>
      )}
    </div>
  );
}

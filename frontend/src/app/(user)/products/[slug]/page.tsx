'use client';

import Image from 'next/image';
import { notFound } from 'next/navigation';
import { useState, useEffect } from 'react';
import { Heart, Gift, Loader2 } from 'lucide-react';
import { getProductBySlug, getApplicableOffersForProduct, getProducts } from '@/lib/api';
import { AddToCartForm } from '@/components/user/AddToCartForm';
import { Badge } from '@/components/ui/badge';
import { Currency } from '@/components/shared/Currency';
import { Separator } from '@/components/ui/separator';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { ProductCard } from '@/components/user/ProductCard';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';

import { Card, CardContent } from '@/components/ui/card';
import type { Product, Offer } from '@/lib/types';

export default function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { toast } = useToast();
  const [resolvedParams, setResolvedParams] = useState<{ slug: string } | null>(null);
  const [product, setProduct] = useState<Product | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [selectedColor, setSelectedColor] = useState<string>('');
  const [similarProducts, setSimilarProducts] = useState<Product[]>([]);
  const [applicableOffers, setApplicableOffers] = useState<Offer[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [mainImage, setMainImage] = useState<{ id: string; url: string } | null>(null);
  const [isWishlisted, setIsWishlisted] = useState(false);

  useEffect(() => {
    async function resolveParams() {
      const resolved = await params;
      setResolvedParams(resolved);
    }
    resolveParams();
  }, [params]);

  useEffect(() => {
    if (!resolvedParams) return;

    const fetchProduct = async () => {
      try {
        setIsLoading(true);
        const fetchedProduct = await getProductBySlug(resolvedParams.slug);
        
        if (fetchedProduct) {
          setProduct(fetchedProduct);
          setMainImage(fetchedProduct.images[0]);

          const [offers, similar] = await Promise.all([
            getApplicableOffersForProduct(fetchedProduct.id, fetchedProduct.category.id),
            getProducts({ categorySlugs: [fetchedProduct.category.name] })
          ]);
          
          setApplicableOffers(offers);
          setSimilarProducts(similar.filter(p => p.id !== fetchedProduct.id).slice(0, 5));
          
        } else {
          setProduct(null);
        }
      } catch (error) {
        console.error("Failed to fetch product:", error);
        setProduct(null);
      } finally {
        setIsLoading(false);
      }
    };
    fetchProduct();
  }, [resolvedParams]);


  const toggleWishlist = () => {
    if (!product) return;
    setIsWishlisted(!isWishlisted);
    toast({
      title: isWishlisted ? "Removed from Wishlist" : "Added to Wishlist",
      description: `${product.name} has been ${isWishlisted ? 'removed from' : 'added to'} your wishlist.`,
    });
  };

  if (isLoading) {
    return (
      <div className="py-12 md:py-16 px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 lg:gap-12">
          <div className="lg:col-span-2 grid grid-cols-1 lg:grid-cols-[80px_1fr] gap-4 items-start">
            <div className="order-last lg:order-first grid grid-cols-5 lg:grid-cols-1 gap-2">
              {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="aspect-square w-full" />)}
            </div>
            <Skeleton className="relative aspect-[4/5] w-full" />
          </div>
          <div className="lg:col-span-3 space-y-6">
            <Skeleton className="h-6 w-1/4" />
            <Skeleton className="h-10 w-3/4" />
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-8 w-1/3" />
            <div className="space-y-4">
              <Skeleton className="h-6 w-1/4" />
              <div className="flex gap-4">
                <Skeleton className="h-12 w-12" />
                <Skeleton className="h-12 w-12" />
                <Skeleton className="h-12 w-12" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    notFound();
  }

  const { name, description, price, originalPrice, images, category } = product;
  const discount = originalPrice > price ? Math.round(((originalPrice - price) / originalPrice) * 100) : 0;

  return (
    <div className="py-6 md:py-8">
      <div className="px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 lg:gap-12">
          {/* Image Gallery */}
          <div className="lg:col-span-2 grid grid-cols-1 lg:grid-cols-[80px_1fr] gap-4 items-start">
              {/* Thumbnails */}
              <div className="order-last lg:order-first grid grid-cols-5 lg:grid-cols-1 gap-2">
                  {images.slice(0, 5).map((image: any) => (
                      <button
                          key={image.id}
                          onClick={() => setMainImage(image)}
                          className={cn(
                          'aspect-square relative overflow-hidden rounded-md border-2 transition',
                          mainImage?.id === image.id ? 'border-primary' : 'border-border'
                          )}
                      >
                          <Image
                              src={image.url}
                              alt={`${name} thumbnail`}
                              fill
                              className="object-cover"
                              sizes="20vw"
                          />
                      </button>
                  ))}
              </div>
              {/* Main Image */}
              <div className="relative aspect-[4/5] overflow-hidden rounded-lg shadow-lg bg-muted">
                  {mainImage && <Image
                      key={mainImage.id}
                      src={mainImage.url}
                      alt={name}
                      fill
                      className="object-contain"
                      sizes="(max-width: 1024px) 100vw, 40vw"
                      priority
                  />}
              </div>
          </div>

          {/* Product Info */}
          <div className="lg:col-span-3 space-y-6">
            <div>
              <div className="flex justify-between items-start gap-4">
                  <div className="flex-1">
                      <Link href={`/products?category=${product.category.name}`} className="text-sm font-medium text-primary uppercase tracking-wider hover:underline">{product.category.name}</Link>
                      <h1 className="text-2xl lg:text-3xl tracking-tight">{name}</h1>
                  </div>
                  <div className="flex items-center gap-4">
                      <Button variant="ghost" size="icon" className="shrink-0 group" onClick={toggleWishlist}>
                          <Heart className={cn("h-6 w-6 text-muted-foreground group-hover:text-red-500 transition-colors", isWishlisted && "fill-red-500 text-red-500")} />
                          <span className="sr-only">Add to Wishlist</span>
                      </Button>
                  </div>
              </div>
              <p className="text-base text-muted-foreground leading-relaxed mt-2">{description}</p>
            </div>
            
            <div className="flex items-baseline gap-4">
              <Currency amount={price} className="text-xl text-foreground" />
              {originalPrice > price && (
                <>
                  <Currency amount={originalPrice} className="text-sm text-muted-foreground line-through" />
                  {discount > 0 && (
                    <span className="text-xs font-semibold text-destructive">({discount}% OFF)</span>
                  )}
                </>
              )}
            </div>

            {applicableOffers.length > 0 && (
              <div className="space-y-2 md:w-1/2">
                {applicableOffers.map(offer => (
                  <Card key={offer.id} className="bg-green-50 border-green-200 dark:bg-green-950 dark:border-green-800">
                    <CardContent className="p-2 flex items-center gap-2">
                      <div className="bg-green-100 dark:bg-green-900 p-1 rounded-full">
                        <Gift className="h-4 w-4 text-green-600 dark:text-green-400" />
                      </div>
                      <div>
                        <h4 className="text-sm font-semibold text-green-800 dark:text-green-200">{offer.name}</h4>
                        <p className="text-xs text-green-700 dark:text-green-300">
                          Buy {offer.buyQuantity}, Get {offer.getQuantity} Free!
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}

            {product.stock > 0 && product.stock < 10 && (
              <Badge variant="outline" className="text-yellow-600 border-yellow-600/50">
                Only {product.stock} left in stock!
              </Badge>
            )}

            {product.stock === 0 && (
              <Badge variant="destructive">Out of Stock</Badge>
            )}
            
            <Separator />

            <AddToCartForm product={product} />
          </div>
        </div>
      </div>
      
      {similarProducts.length > 0 && (
        <div className="mt-16 md:mt-24">
          <Separator />
          <div className="py-16 px-4 sm:px-6 lg:px-8">
            <h2 className="text-3xl font-extrabold tracking-tight text-center mb-12">You Might Also Like</h2>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              {similarProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

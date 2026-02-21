import Image from 'next/image';
import Link from 'next/link';
import type { Product, ProductTag } from '@/lib/types';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { Currency } from '../shared/Currency';
import { getProductTags } from '@/lib/api';
import { useEffect, useState } from 'react';

type ProductCardProps = {
  product: Product;
  className?: string;
};

export function ProductCard({ product, className }: ProductCardProps) {
  const [applicableTags, setApplicableTags] = useState<ProductTag[]>([]);

  useEffect(() => {
    const fetchTags = async () => {
      const allTags = await getProductTags();
      const filteredTags = allTags.filter(tag => {
        if (tag.appliesTo === 'all') return true;
        if (tag.appliesTo === 'specific-products' && tag.productIds?.includes(product.id)) return true;
        if (tag.appliesTo === 'specific-categories' && tag.categoryIds?.includes(product.category.id)) return true;
        return false;
      });
      setApplicableTags(filteredTags);
    };
    fetchTags();
  }, [product.id, product.category.id]);

  const discount = product.originalPrice > product.price 
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  const getPositionClasses = (position: ProductTag['position']) => {
    switch (position) {
      case 'top-left': return 'top-3 left-3';
      case 'top-right': return 'top-3 right-3';
      case 'bottom-left': return 'bottom-3 left-3';
      case 'bottom-right': return 'bottom-3 right-3';
      default: return 'top-3 left-3';
    }
  };

  const getAnimationClasses = (animation: ProductTag['animation']) => {
    switch (animation) {
      case 'pulse': return 'animate-pulse';
      case 'bounce': return 'animate-bounce';
      default: return '';
    }
  };

  const renderImage = () => {
    if (product.images?.length && product.images[0]?.url) {
      return (
        <Image
          src={product.images[0].url}
          alt={product.name || 'Product Image'}
          fill
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
      );
    }
    return (
      <div className="flex items-center justify-center h-full text-sm text-gray-400">
        No Image Available
      </div>
    );
  };

  return (
    <div className={cn('group relative overflow-hidden rounded-xl border bg-card text-card-foreground transition-all duration-300 hover:shadow-lg hover:-translate-y-1', className)}>
      <Link href={`/products/${product.slug}`} className="block">
        <div className="relative aspect-[3/4] overflow-hidden bg-muted">
          {renderImage()}
          {applicableTags.map(tag => (
            <div
              key={tag.id}
              className={cn(
                'absolute z-10 rounded-full px-2.5 py-1 text-xs font-semibold shadow-md',
                getPositionClasses(tag.position),
                getAnimationClasses(tag.animation)
              )}
              style={{
                backgroundColor: tag.backgroundColor,
                color: tag.textColor,
              }}
            >
              {tag.text}
            </div>
          ))}
        </div>
        <div className="p-4 space-y-1">
          <h3 className="font-semibold truncate text-sm leading-tight">
            {product.name}
          </h3>
          <p className="text-xs text-muted-foreground truncate">{product.description}</p>
          <div className="flex items-baseline flex-wrap gap-x-2 pt-1">
            <Currency amount={product.price} className="text-xs md:text-sm font-bold text-foreground" />
            {discount > 0 && (
              <>
                <Currency amount={product.originalPrice} className="text-[10px] md:text-xs text-muted-foreground line-through" />
                <span className="text-[10px] md:text-xs font-semibold text-destructive">({discount}% OFF)</span>
              </>
            )}
          </div>
        </div>
      </Link>
    </div>
  );
}

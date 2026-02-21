'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { ChevronLeft, Upload, X } from 'lucide-react';
import { createCategory } from '@/lib/api';
import type { SubCategory } from '@/lib/types';
import { Badge } from '@/components/ui/badge';

export default function NewCategoryPage() {
  const router = useRouter();
  const { toast } = useToast();

  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState<{ url: string; file?: File } | null>(null);
  const [subCategories, setSubCategories] = useState<Partial<SubCategory>[]>([]);
  const [newSubCategory, setNewSubCategory] = useState('');

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newName = e.target.value;
    setName(newName);
    setSlug(newName.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, ''));
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const imageUrl = URL.createObjectURL(file);
      setImage({ url: imageUrl, file });
    }
  };

  const removeImage = () => {
    if (image?.file) {
      URL.revokeObjectURL(image.url);
    }
    setImage(null);
  };
  
  const handleAddSubCategory = () => {
    if (newSubCategory.trim() !== '') {
      const subCategorySlug = newSubCategory.trim().toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
      setSubCategories([...subCategories, { name: newSubCategory.trim(), slug: subCategorySlug }]);
      setNewSubCategory('');
    }
  };

  const handleRemoveSubCategory = (index: number) => {
    setSubCategories(subCategories.filter((_, i) => i !== index));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!name || !slug || !description) {
      toast({
        variant: 'destructive',
        title: 'Validation Error',
        description: 'Please fill out all required fields.',
      });
      return;
    }

    try {
      const result = await createCategory({
        name,
        slug,
        description,
        image: image?.url || '',
        subCategories: subCategories.map(sub => ({
          name: sub.name!,
          slug: sub.slug!,
          description: (sub as any).description || ''
        }))
      });

      if (result.success) {
        toast({
          title: 'Category Created',
          description: `Category "${name}" has been created successfully.`,
        });
        router.push('/admin/categories');
      } else {
        toast({
          variant: 'destructive',
          title: 'Error',
          description: result.message || 'Failed to create category',
        });
      }
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Network error while creating category',
      });
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="flex items-center gap-4 mb-4">
        <Button variant="outline" size="icon" className="h-7 w-7" asChild>
          <Link href="/admin/categories">
            <ChevronLeft className="h-4 w-4" />
            <span className="sr-only">Back</span>
          </Link>
        </Button>
        <h1 className="flex-1 shrink-0 whitespace-nowrap text-xl font-semibold tracking-tight sm:grow-0">
          Add New Category
        </h1>
        <div className="hidden items-center gap-2 md:ml-auto md:flex">
          <Button variant="outline" asChild>
            <Link href="/admin/categories">Cancel</Link>
          </Button>
          <Button type="submit">Save Category</Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-[1fr_250px] lg:grid-cols-3 lg:gap-8">
        <div className="grid auto-rows-max items-start gap-4 lg:col-span-2 lg:gap-8">
          <Card>
            <CardHeader>
              <CardTitle>Category Details</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-6">
                <div className="grid gap-3">
                  <Label htmlFor="name">Name</Label>
                  <Input id="name" type="text" className="w-full" value={name} onChange={handleNameChange} required />
                </div>
                 <div className="grid gap-3">
                  <Label htmlFor="slug">Slug</Label>
                  <Input id="slug" type="text" className="w-full" value={slug} onChange={(e) => setSlug(e.target.value)} required />
                </div>
                <div className="grid gap-3">
                  <Label htmlFor="description">Description</Label>
                  <Textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)} required />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
                <CardTitle>Subcategories</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="grid gap-3">
                    <Label htmlFor="new-subcategory">Add Subcategory</Label>
                    <div className="flex gap-2">
                        <Input id="new-subcategory" type="text" value={newSubCategory} onChange={(e) => setNewSubCategory(e.target.value)} placeholder="e.g. Oversized" />
                        <Button type="button" onClick={handleAddSubCategory}>Add</Button>
                    </div>
                </div>
                {subCategories.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-4">
                        {subCategories.map((sub, index) => (
                            <Badge key={index} variant="secondary" className="flex items-center gap-1">
                                {sub.name}
                                <button type="button" onClick={() => handleRemoveSubCategory(index)} className="rounded-full hover:bg-muted-foreground/20 p-0.5">
                                    <X className="h-3 w-3" />
                                </button>
                            </Badge>
                        ))}
                    </div>
                )}
            </CardContent>
          </Card>
        </div>
        <div className="grid auto-rows-max items-start gap-4 lg:gap-8">
            <Card>
                <CardHeader>
                    <CardTitle>Category Image</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid gap-2">
                        {image ? (
                            <div className="relative group">
                                <Image src={image.url} alt="Category image" width={200} height={200} className="rounded-md object-cover w-full aspect-square" />
                                <Button type="button" variant="destructive" size="icon" className="absolute top-1 right-1 h-6 w-6 opacity-0 group-hover:opacity-100" onClick={removeImage}>
                                    <X className="h-4 w-4" />
                                </Button>
                            </div>
                        ) : (
                            <Label htmlFor="image-upload" className="aspect-square flex items-center justify-center border-2 border-dashed rounded-lg cursor-pointer hover:bg-muted">
                                <div className="text-center">
                                    <Upload className="mx-auto h-8 w-8 text-muted-foreground" />
                                    <span className="mt-2 text-sm text-muted-foreground">Upload Image</span>
                                </div>
                                <Input id="image-upload" type="file" className="sr-only" onChange={handleImageUpload} accept="image/*" />
                            </Label>
                        )}
                    </div>
                </CardContent>
            </Card>
        </div>
      </div>
       <div className="mt-4 flex items-center justify-center gap-2 md:hidden">
          <Button variant="outline" type="button" onClick={() => router.back()}>Cancel</Button>
          <Button type="submit">Save Category</Button>
        </div>
    </form>
  );
}

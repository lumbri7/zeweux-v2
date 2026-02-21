'use client';

import { useState, useMemo, useEffect } from 'react';
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
    CardDescription,
    CardFooter
} from "@/components/ui/card";
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Tags, PlusCircle, Trash2, Search, X } from 'lucide-react';
import { getProductTags, setProductTags, getProducts, getCategories } from '@/lib/api';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger, DialogClose } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Table, TableBody, TableCell, TableRow } from '@/components/ui/table';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import type { ProductTag, Product, Category } from '@/lib/types';
import { cn } from '@/lib/utils';

const defaultTag: Omit<ProductTag, 'id'> = {
  text: 'New Tag',
  backgroundColor: '#000000',
  textColor: '#FFFFFF',
  position: 'top-left',
  animation: 'none',
  appliesTo: 'all',
  productIds: [],
  categoryIds: [],
};

export default function ProductTagsPage() {
    const { toast } = useToast();
    const [allProducts, setAllProducts] = useState<Product[]>([]);
    const [allCategories, setAllCategories] = useState<Category[]>([]);

    useEffect(() => {
        async function loadData() {
            const products = await getProducts();
            const categories = await getCategories();
            const tags = await getProductTags();
            setAllProducts(products);
            setAllCategories(categories);
            setTags(tags);
        }
        loadData();
    }, []);

    const [tags, setTags] = useState<ProductTag[]>([]);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [editingTag, setEditingTag] = useState<ProductTag | null>(null);

    const handleOpenDialog = (tag: ProductTag | null) => {
        setEditingTag(tag);
        setIsDialogOpen(true);
    };

    const handleDeleteTag = (id: string) => {
        setTags(prev => prev.filter(t => t.id !== id));
    };

    const handleSaveTag = (tag: ProductTag) => {
        if (editingTag) {
            setTags(prev => prev.map(t => t.id === tag.id ? tag : t));
        } else {
            setTags(prev => [...prev, { ...tag, id: Date.now().toString() }]);
        }
        setEditingTag(null);
        setIsDialogOpen(false);
        toast({
            title: 'Tag Saved',
            description: 'Your product tag has been saved.',
        });
    };

    const handleSave = () => {
        setProductTags(tags);
        toast({
            title: 'Tags Saved',
            description: 'Your product tags have been updated.',
        });
    };

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-semibold tracking-tight">Product Tags</h1>
            <Card>
                <CardHeader>
                    <div className="flex justify-between items-center">
                        <div>
                            <CardTitle className="flex items-center gap-2"><Tags /> Manage Product Tags</CardTitle>
                            <CardDescription>Create and manage tags that appear on your product cards.</CardDescription>
                        </div>
                        <Button onClick={() => handleOpenDialog(null)}>
                            <PlusCircle className="mr-2 h-4 w-4" /> Add New Tag
                        </Button>
                    </div>
                </CardHeader>
                <CardContent className="space-y-4">
                    {tags.length > 0 ? tags.map(tag => (
                        <div key={tag.id} className="p-4 border rounded-lg flex justify-between items-center">
                            <div className="flex items-center gap-4">
                                <span className="font-semibold text-lg">{tag.text}</span>
                                <Badge style={{ backgroundColor: tag.backgroundColor, color: tag.textColor }}>{tag.text}</Badge>
                                <Badge variant="outline" className="capitalize">{tag.position.replace('-', ' ')}</Badge>
                                {tag.animation !== 'none' && <Badge variant="secondary" className="capitalize">{tag.animation}</Badge>}
                            </div>
                            <div className="flex gap-2">
                                <Button variant="outline" size="sm" onClick={() => handleOpenDialog(tag)}>Edit</Button>
                                <Button variant="destructive" size="sm" onClick={() => handleDeleteTag(tag.id)}>Delete</Button>
                            </div>
                        </div>
                    )) : (
                        <div className="text-center py-12 border-2 border-dashed rounded-lg">
                            <p className="text-muted-foreground">You have no product tags yet.</p>
                        </div>
                    )}
                </CardContent>
                <CardFooter>
                    <Button onClick={handleSave}>Save All Changes</Button>
                </CardFooter>
            </Card>

            <TagEditorDialog
                isOpen={isDialogOpen}
                onOpenChange={setIsDialogOpen}
                tag={editingTag}
                onSave={handleSaveTag}
                allProducts={allProducts}
                allCategories={allCategories}
            />
        </div>
    );
}

function TagEditorDialog({ isOpen, onOpenChange, tag, onSave, allProducts, allCategories }: {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    tag: ProductTag | null;
    onSave: (tag: ProductTag) => void;
    allProducts: Product[];
    allCategories: Category[];
}) {
    const [tagData, setTagData] = useState<Omit<ProductTag, 'id'> & { id?: string }>(tag || defaultTag);

    useEffect(() => {
        setTagData(tag || { ...defaultTag, id: undefined });
    }, [tag, isOpen]);

    const handleSave = () => {
        onSave(tagData as ProductTag);
    };
    
    const handleFieldChange = <K extends keyof ProductTag>(field: K, value: ProductTag[K]) => {
        setTagData(prev => ({...prev, [field]: value}));
    };

    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-2xl">
                <DialogHeader>
                    <DialogTitle>{tag ? 'Edit Product Tag' : 'Create New Product Tag'}</DialogTitle>
                    <DialogDescription>Customize the tag's appearance, position, and targeting.</DialogDescription>
                </DialogHeader>
                <div className="py-4 space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="grid gap-2">
                            <Label htmlFor="tag-text">Tag Text</Label>
                            <Input id="tag-text" value={tagData.text} onChange={e => handleFieldChange('text', e.target.value)} />
                        </div>
                    </div>
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="grid gap-2">
                            <Label htmlFor="tag-bg-color">Background Color</Label>
                            <Input id="tag-bg-color" type="color" value={tagData.backgroundColor} onChange={e => handleFieldChange('backgroundColor', e.target.value)} />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="tag-text-color">Text Color</Label>
                            <Input id="tag-text-color" type="color" value={tagData.textColor} onChange={e => handleFieldChange('textColor', e.target.value)} />
                        </div>
                    </div>
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="grid gap-2">
                            <Label htmlFor="tag-position">Position</Label>
                            <Select value={tagData.position} onValueChange={(v: ProductTag['position']) => handleFieldChange('position', v)}>
                                <SelectTrigger><SelectValue /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="top-left">Top Left</SelectItem>
                                    <SelectItem value="top-right">Top Right</SelectItem>
                                    <SelectItem value="bottom-left">Bottom Left</SelectItem>
                                    <SelectItem value="bottom-right">Bottom Right</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="tag-animation">Animation</Label>
                             <Select value={tagData.animation} onValueChange={(v: ProductTag['animation']) => handleFieldChange('animation', v)}>
                                <SelectTrigger><SelectValue /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="none">None</SelectItem>
                                    <SelectItem value="pulse">Pulse</SelectItem>
                                    <SelectItem value="bounce">Bounce</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                    <div className="grid gap-2">
                        <Label>Applies To</Label>
                        <Select value={tagData.appliesTo} onValueChange={(v: ProductTag['appliesTo']) => handleFieldChange('appliesTo', v)}>
                            <SelectTrigger><SelectValue /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Products</SelectItem>
                                <SelectItem value="specific-products">Specific Products</SelectItem>
                                <SelectItem value="specific-categories">Specific Categories</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    {tagData.appliesTo === 'specific-products' && (
                        <div className="grid gap-3">
                            <Label>Products</Label>
                            <ItemSelectorDialog 
                                type="product"
                                allItems={allProducts.map(p => ({ id: p.id, name: p.name }))} 
                                selectedIds={tagData.productIds || []} 
                                onSelectIds={(ids) => handleFieldChange('productIds', ids)}
                            />
                        </div>
                    )}
                     {tagData.appliesTo === 'specific-categories' && (
                        <div className="grid gap-3">
                            <Label>Categories</Label>
                            <ItemSelectorDialog 
                                type="category"
                                allItems={allCategories.map(c => ({ id: c.id, name: c.name }))} 
                                selectedIds={tagData.categoryIds || []} 
                                onSelectIds={(ids) => handleFieldChange('categoryIds', ids)}
                            />
                        </div>
                    )}
                </div>
                <DialogFooter>
                    <DialogClose asChild><Button variant="outline">Cancel</Button></DialogClose>
                    <Button onClick={handleSave}>Save Tag</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}

function ItemSelectorDialog({ type, allItems, selectedIds, onSelectIds }: { 
    type: 'product' | 'category',
    allItems: { id: string, name: string }[],
    selectedIds: string[],
    onSelectIds: (ids: string[]) => void
}) {
    const [open, setOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [dialogSelectedIds, setDialogSelectedIds] = useState<string[]>(selectedIds);
    const { toast } = useToast();

    useEffect(() => {
        if (open) {
            setDialogSelectedIds(selectedIds);
        }
    }, [open, selectedIds]);
    
    const filteredItems = allItems.filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()));

    const handleItemToggle = (itemId: string) => {
        setDialogSelectedIds(prev => {
            if (prev.includes(itemId)) {
                return prev.filter(id => id !== itemId);
            } else {
                return [...prev, itemId];
            }
        });
    };

    const handleSave = () => {
        onSelectIds(dialogSelectedIds);
        setOpen(false);
    };

    return (
        <>
            <div className="flex flex-wrap gap-1">
                {selectedIds.map(id => (
                    <Badge key={id} variant="secondary">
                        {allItems.find(item => item.id === id)?.name || 'Unknown'}
                        <button type="button" className="ml-1 rounded-full p-0.5 hover:bg-muted-foreground/20" onClick={() => onSelectIds(selectedIds.filter(i => i !== id))}>
                            <X className="h-3 w-3"/>
                        </button>
                    </Badge>
                ))}
            </div>
            <Dialog open={open} onOpenChange={setOpen}>
                <DialogTrigger asChild>
                    <Button type="button" variant="outline">Select {type === 'product' ? 'Products' : 'Categories'} ({selectedIds.length})</Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>Select {type === 'product' ? 'Products' : 'Categories'}</DialogTitle>
                    </DialogHeader>
                    <div className="grid gap-4">
                        <div className="relative">
                            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                            <Input placeholder={`Search for ${type}s...`} className="pl-8" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
                        </div>
                        <ScrollArea className="h-72 border rounded-md">
                            <Table>
                                <TableBody>
                                    {filteredItems.map(item => (
                                        <TableRow key={item.id}>
                                            <TableCell className="w-12">
                                                <Checkbox
                                                    checked={dialogSelectedIds.includes(item.id)}
                                                    onCheckedChange={() => handleItemToggle(item.id)}
                                                />
                                            </TableCell>
                                            <TableCell>{item.name}</TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </ScrollArea>
                    </div>
                    <DialogFooter>
                         <DialogClose asChild>
                            <Button type="button" variant="secondary">Cancel</Button>
                        </DialogClose>
                        <Button type="button" onClick={handleSave}>Save Selection</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}

'use client';

import { useState, useEffect } from 'react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Search, LifeBuoy, ShoppingBag, Truck, RefreshCw, Loader2 } from 'lucide-react';
import { getFaqs } from '@/lib/api';
import { Skeleton } from '@/components/ui/skeleton';

type FaqCategory = {
    category: string;
    icon: any; // Ideally should be a more specific type
    questions: { q: string; a: string; }[]
}

const iconMap: { [key: string]: React.ElementType } = {
    Orders: ShoppingBag,
    Shipping: Truck,
    'Returns & Refunds': RefreshCw,
};

export default function SupportPage() {
  const [faqs, setFaqs] = useState<FaqCategory[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
      const fetchFaqs = async () => {
          setIsLoading(true);
          const data = await getFaqs();
          setFaqs(data as FaqCategory[]);
          setIsLoading(false);
      }
      fetchFaqs();
  }, []);

  return (
    <div className="py-12 px-4 sm:px-6 lg:px-8">
      <header className="text-center mb-12">
        <LifeBuoy className="mx-auto h-12 w-12 text-primary" />
        <h1 className="text-4xl font-extrabold tracking-tight mt-4">Help Center</h1>
        <p className="mt-2 text-lg text-muted-foreground">How can we help you today?</p>
        <div className="mt-8 max-w-md mx-auto relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <Input placeholder="Search for answers..." className="pl-10 h-12 rounded-full" />
        </div>
      </header>

      <main className="max-w-4xl mx-auto">
        {isLoading ? (
            <div className="space-y-8">
                {Array.from({length: 3}).map((_, i) => (
                    <Card key={i}>
                        <CardHeader><Skeleton className="h-8 w-48" /></CardHeader>
                        <CardContent className="space-y-4">
                            <Skeleton className="h-10 w-full" />
                            <Skeleton className="h-10 w-full" />
                        </CardContent>
                    </Card>
                ))}
            </div>
        ) : faqs.length > 0 ? (
            faqs.map((category) => {
                const Icon = iconMap[category.category] || LifeBuoy;
                return (
                 <Card key={category.category} className="mb-8">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-3">
                            <Icon className="h-6 w-6" />
                            {category.category}
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <Accordion type="single" collapsible className="w-full">
                            {category.questions.map((faq) => (
                                <AccordionItem value={faq.q} key={faq.q}>
                                    <AccordionTrigger>{faq.q}</AccordionTrigger>
                                    <AccordionContent>
                                    {faq.a}
                                    </AccordionContent>
                                </AccordionItem>
                            ))}
                        </Accordion>
                    </CardContent>
                 </Card>
            )})
        ) : (
            <p className="text-center text-muted-foreground">No FAQs found.</p>
        )}
      </main>
    </div>
  );
}

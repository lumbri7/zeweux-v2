'use client';

import { useState, useEffect } from 'react';
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
    CardDescription,
    CardFooter
} from "@/components/ui/card"
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { FileText, Loader2 } from 'lucide-react';
import { getLegalPages, updateLegalPages } from '@/lib/api';
import { Skeleton } from '@/components/ui/skeleton';

type LegalPagesContent = {
  privacy: string;
  termsAndConditions: string;
  shipping: string;
  podPolicy: string;
  returnPolicy: string;
  contactUs: string;
  aboutUs: string;
  faq: string;
  disclaimer: string;
};
type LegalPageKeys = keyof LegalPagesContent;

const legalPageLabels: Record<LegalPageKeys, string> = {
    privacy: 'Privacy Policy',
    termsAndConditions: 'Terms and Conditions',
    shipping: 'Shipping Policy',
    podPolicy: 'POD Policy',
    returnPolicy: 'Return, Cancellation & Refund Policy',
    contactUs: 'Contact Us',
    aboutUs: 'About Us',
    faq: 'FAQ',
    disclaimer: 'Disclaimer',
};

export default function LegalPages() {
    const { toast } = useToast();
    const [legalPages, setLegalPages] = useState<LegalPagesContent | null>(null);
    const [activeLegalPage, setActiveLegalPage] = useState<LegalPageKeys>('privacy');
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchPages = async () => {
            setIsLoading(true);
            const data = await getLegalPages();
            setLegalPages(data);
            setIsLoading(false);
        };
        fetchPages();
    }, []);

    const handleSave = async () => {
        if (!legalPages) return;
        await updateLegalPages(legalPages);
        toast({
            title: 'Content Saved',
            description: `Legal Pages have been updated successfully.`,
        });
    };

    if (isLoading || !legalPages) {
        return (
            <div className="space-y-6">
                <h1 className="text-2xl font-semibold tracking-tight">Legal Pages</h1>
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2"><FileText /> Legal & Info Pages</CardTitle>
                        <CardDescription>Edit the content of your legal and informational pages.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <Skeleton className="h-10 w-[280px]" />
                        <Skeleton className="h-[400px] w-full" />
                    </CardContent>
                    <CardFooter>
                        <Skeleton className="h-10 w-24" />
                    </CardFooter>
                </Card>
            </div>
        )
    }

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-semibold tracking-tight">Legal Pages</h1>
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><FileText /> Legal & Info Pages</CardTitle>
                    <CardDescription>Edit the content of your legal and informational pages.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                        <Select value={activeLegalPage} onValueChange={(v) => setActiveLegalPage(v as LegalPageKeys)}>
                        <SelectTrigger className="w-[280px]">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {Object.entries(legalPageLabels).map(([key, label]) => (
                                <SelectItem key={key} value={key}>{label}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <div className="grid gap-3">
                        <Label htmlFor="legal-content">Page Content</Label>
                        <Textarea
                            id="legal-content"
                            value={legalPages[activeLegalPage]}
                            onChange={e => setLegalPages(p => p ? ({...p, [activeLegalPage]: e.target.value}) : null)}
                            rows={20}
                            placeholder={`Enter content for ${legalPageLabels[activeLegalPage]}...`}
                        />
                    </div>
                </CardContent>
                <CardFooter>
                    <Button onClick={handleSave}>Save Changes</Button>
                </CardFooter>
            </Card>
        </div>
    )
}

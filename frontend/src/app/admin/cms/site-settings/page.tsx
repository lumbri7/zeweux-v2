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
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Globe } from 'lucide-react';
import { getSiteSettings, updateSiteSettings } from '@/lib/api';
import { Skeleton } from '@/components/ui/skeleton';

type SiteSettings = {
    title: string;
    description: string;
    instagram: string;
    facebook: string;
    twitter: string;
};

export default function SiteSettingsPage() {
    const { toast } = useToast();
    const [siteSettings, setSiteSettings] = useState<SiteSettings | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchSettings = async () => {
            setIsLoading(true);
            const data = await getSiteSettings();
            setSiteSettings(data);
            setIsLoading(false);
        };
        fetchSettings();
    }, []);

    const handleSave = async () => {
        if (!siteSettings) return;
        await updateSiteSettings(siteSettings);
        toast({
            title: 'Content Saved',
            description: `Site Settings have been updated successfully.`,
        });
    };

    if (isLoading || !siteSettings) {
        return (
             <div className="space-y-6">
                <h1 className="text-2xl font-semibold tracking-tight">Site Settings</h1>
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2"><Globe /> General Settings</CardTitle>
                        <CardDescription>Manage general site information and social media links.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <Skeleton className="h-10 w-1/2" />
                        <Skeleton className="h-20 w-full" />
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                           <Skeleton className="h-10 w-full" />
                           <Skeleton className="h-10 w-full" />
                           <Skeleton className="h-10 w-full" />
                        </div>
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
            <h1 className="text-2xl font-semibold tracking-tight">Site Settings</h1>
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><Globe /> General Settings</CardTitle>
                    <CardDescription>Manage general site information and social media links.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="grid gap-3">
                        <Label htmlFor="site-title">Site Title</Label>
                        <Input id="site-title" value={siteSettings.title} onChange={e => setSiteSettings(s => s ? ({...s, title: e.target.value}) : null)} />
                    </div>
                        <div className="grid gap-3">
                        <Label htmlFor="site-description">Site Description (for SEO)</Label>
                        <Textarea id="site-description" value={siteSettings.description} onChange={e => setSiteSettings(s => s ? ({...s, description: e.target.value}) : null)} />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="grid gap-3">
                            <Label htmlFor="insta-link">Instagram URL</Label>
                            <Input id="insta-link" value={siteSettings.instagram} onChange={e => setSiteSettings(s => s ? ({...s, instagram: e.target.value}) : null)} />
                        </div>
                            <div className="grid gap-3">
                            <Label htmlFor="fb-link">Facebook URL</Label>
                            <Input id="fb-link" value={siteSettings.facebook} onChange={e => setSiteSettings(s => s ? ({...s, facebook: e.target.value}) : null)} />
                        </div>
                            <div className="grid gap-3">
                            <Label htmlFor="twitter-link">Twitter URL</Label>
                            <Input id="twitter-link" value={siteSettings.twitter} onChange={e => setSiteSettings(s => s ? ({...s, twitter: e.target.value}) : null)} />
                        </div>
                    </div>
                </CardContent>
                <CardFooter>
                    <Button onClick={handleSave}>Save Changes</Button>
                </CardFooter>
            </Card>
        </div>
    )
}

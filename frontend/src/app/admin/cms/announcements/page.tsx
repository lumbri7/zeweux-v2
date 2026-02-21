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
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import { Megaphone, Loader2 } from 'lucide-react';
import { getAnnouncementSettings, updateAnnouncementSettings } from '@/lib/api';
import { Skeleton } from '@/components/ui/skeleton';

type AnnouncementSettings = {
  enabled: boolean;
  text: string;
  link: string;
};

export default function AnnouncementsPage() {
    const { toast } = useToast();
    const [settings, setSettings] = useState<AnnouncementSettings | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchSettings = async () => {
            setIsLoading(true);
            const data = await getAnnouncementSettings();
            setSettings(data);
            setIsLoading(false);
        };
        fetchSettings();
    }, []);

    const handleSave = async () => {
        if (!settings) return;
        await updateAnnouncementSettings(settings);
        toast({
            title: 'Content Saved',
            description: `Announcements settings have been updated successfully.`,
        });
    };

    if (isLoading || !settings) {
        return (
            <div className="space-y-6">
                <h1 className="text-2xl font-semibold tracking-tight">Announcements</h1>
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2"><Megaphone /> Announcement Banner</CardTitle>
                        <CardDescription>Manage the site-wide announcement banner shown at the top of the page.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <Skeleton className="h-10 w-full" />
                        <Skeleton className="h-10 w-full" />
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
            <h1 className="text-2xl font-semibold tracking-tight">Announcements</h1>
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><Megaphone /> Announcement Banner</CardTitle>
                    <CardDescription>Manage the site-wide announcement banner shown at the top of the page.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="flex items-center space-x-2">
                        <Switch id="announcement-enabled" checked={settings.enabled} onCheckedChange={checked => setSettings(s => s ? ({...s, enabled: checked}) : null)} />
                        <Label htmlFor="announcement-enabled">Enable Announcement Banner</Label>
                    </div>
                    {settings.enabled && (
                        <div className="space-y-4">
                                <div className="grid gap-3">
                                <Label htmlFor="announcement-text">Banner Text</Label>
                                <Input id="announcement-text" value={settings.text} onChange={e => setSettings(s => s ? ({...s, text: e.target.value}) : null)} />
                            </div>
                            <div className="grid gap-3">
                                <Label htmlFor="announcement-link">Banner Link (Optional)</Label>
                                <Input id="announcement-link" value={settings.link} onChange={e => setSettings(s => s ? ({...s, link: e.target.value}) : null)} placeholder="/products" />
                            </div>
                        </div>
                    )}
                </CardContent>
                <CardFooter>
                    <Button onClick={handleSave}>Save Changes</Button>
                </CardFooter>
            </Card>
        </div>
    )
}

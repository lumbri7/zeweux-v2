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
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import { Globe, Bell, Palette, Loader2 } from 'lucide-react';
import { getStoreSettings, updateStoreSettings } from '@/lib/api';
import { Skeleton } from '@/components/ui/skeleton';

type StoreSettings = {
    storeName: string;
    storeEmail: string;
    storePhone: string;
    storeAddress: string;
    notifications: {
        newOrders: boolean;
        newTickets: boolean;
        lowStock: boolean;
    };
    services: {
        pod: boolean;
    };
};

export default function SettingsPage() {
    const { toast } = useToast();
    const [settings, setSettings] = useState<StoreSettings | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchSettings = async () => {
            setIsLoading(true);
            const data = await getStoreSettings();
            setSettings(data);
            setIsLoading(false);
        };
        fetchSettings();
    }, []);

    const handleSave = async (section: string) => {
        if (!settings) return;
        await updateStoreSettings(settings);
        toast({
            title: 'Settings Saved',
            description: `Your ${section} have been updated.`,
        });
    };

    if (isLoading || !settings) {
        return (
            <div className="space-y-8">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
                    <p className="text-muted-foreground">Manage your store settings and preferences.</p>
                </div>
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2"><Globe /> General Settings</CardTitle>
                        <CardDescription>Basic information about your store.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <Skeleton className="h-10 w-1/2" />
                        <Skeleton className="h-10 w-1/2" />
                        <Skeleton className="h-20 w-full" />
                    </CardContent>
                     <CardFooter>
                        <Skeleton className="h-10 w-40" />
                    </CardFooter>
                </Card>
            </div>
        )
    }

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
                <p className="text-muted-foreground">Manage your store settings and preferences.</p>
            </div>
            
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><Globe /> General Settings</CardTitle>
                    <CardDescription>Basic information about your store.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="grid sm:grid-cols-2 gap-4">
                        <div className="grid gap-2">
                            <Label htmlFor="store-name">Store Name</Label>
                            <Input id="store-name" value={settings.storeName} onChange={e => setSettings(s => s ? ({ ...s, storeName: e.target.value }) : null)} />
                        </div>
                    </div>
                    <div className="grid sm:grid-cols-2 gap-4">
                        <div className="grid gap-2">
                            <Label htmlFor="store-email">Contact Email</Label>
                            <Input id="store-email" type="email" value={settings.storeEmail} onChange={e => setSettings(s => s ? ({ ...s, storeEmail: e.target.value }) : null)} />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="store-phone">Contact Phone</Label>
                            <Input id="store-phone" value={settings.storePhone} onChange={e => setSettings(s => s ? ({ ...s, storePhone: e.target.value }) : null)} />
                        </div>
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="store-address">Store Address</Label>
                        <Textarea id="store-address" value={settings.storeAddress} onChange={e => setSettings(s => s ? ({ ...s, storeAddress: e.target.value }) : null)} />
                    </div>
                </CardContent>
                <CardFooter>
                    <Button onClick={() => handleSave('General Settings')}>Save General Settings</Button>
                </CardFooter>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><Palette /> Service Settings</CardTitle>
                    <CardDescription>Manage the availability of your store's services.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex items-center justify-between p-4 border rounded-lg">
                        <div>
                            <Label htmlFor="pod-service" className="cursor-pointer">Print-on-Demand (POD)</Label>
                            <p className="text-sm text-muted-foreground">Enable or disable the custom apparel creation service.</p>
                        </div>
                        <Switch id="pod-service" checked={settings.services.pod} onCheckedChange={checked => setSettings(s => s ? ({...s, services: {...s.services, pod: checked}}) : null)} />
                    </div>
                </CardContent>
                 <CardFooter>
                    <Button onClick={() => handleSave('Service Settings')}>Save Service Settings</Button>
                </CardFooter>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><Bell /> Notifications</CardTitle>
                    <CardDescription>Manage email notifications for store events.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex items-center justify-between p-4 border rounded-lg">
                        <div>
                            <Label htmlFor="new-orders-notification">New Orders</Label>
                            <p className="text-sm text-muted-foreground">Receive an email for every new order placed.</p>
                        </div>
                        <Switch id="new-orders-notification" checked={settings.notifications.newOrders} onCheckedChange={checked => setSettings(s => s ? ({...s, notifications: {...s.notifications, newOrders: checked}}) : null)} />
                    </div>
                     <div className="flex items-center justify-between p-4 border rounded-lg">
                        <div>
                            <Label htmlFor="new-tickets-notification">New Support Tickets</Label>
                            <p className="text-sm text-muted-foreground">Receive an email when a new support ticket is created.</p>
                        </div>
                        <Switch id="new-tickets-notification" checked={settings.notifications.newTickets} onCheckedChange={checked => setSettings(s => s ? ({...s, notifications: {...s.notifications, newTickets: checked}}) : null)} />
                    </div>
                     <div className="flex items-center justify-between p-4 border rounded-lg">
                        <div>
                            <Label htmlFor="low-stock-notification">Low Stock Alerts</Label>
                            <p className="text-sm text-muted-foreground">Get notified when product stock falls below a threshold (e.g., 10 units).</p>
                        </div>
                        <Switch id="low-stock-notification" checked={settings.notifications.lowStock} onCheckedChange={checked => setSettings(s => s ? ({...s, notifications: {...s.notifications, lowStock: checked}}) : null)} />
                    </div>
                </CardContent>
                 <CardFooter>
                    <Button onClick={() => handleSave('Notification Settings')}>Save Notification Settings</Button>
                </CardFooter>
            </Card>
        </div>
    )
}

'use client';

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { MapPin, PlusCircle, Edit, Trash2, Loader2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useEffect, useState } from 'react';
import type { Address } from '@/lib/types';

export default function AccountAddressesPage() {
    const [addresses, setAddresses] = useState<Address[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    
    // In a real app, you would fetch addresses from an API
    useEffect(() => {
        // Example: getMyAddresses().then(setAddresses);
        setIsLoading(false);
    }, []);

  if (isLoading) {
    return (
        <div className="flex justify-center items-center h-64">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-start">
            <div>
                <CardTitle className="flex items-center gap-2"><MapPin /> Saved Addresses</CardTitle>
                <CardDescription>Manage your shipping and billing addresses.</CardDescription>
            </div>
            <Button size="sm">
                <PlusCircle className="mr-2 h-4 w-4" />
                Add New Address
            </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {addresses.length > 0 ? addresses.map(address => (
            <div key={address.id} className="p-4 border rounded-lg flex justify-between items-start">
                <div>
                    <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold">{/* Address Type */}</h3>
                        {address.isDefault && <Badge>Default</Badge>}
                    </div>
                    <p className="text-sm text-muted-foreground">{address.street}</p>
                    <p className="text-sm text-muted-foreground">{address.city}, {address.state} - {address.zip}</p>
                    <p className="text-sm text-muted-foreground">{address.country}</p>
                </div>
                 <div className="flex gap-2">
                    <Button variant="outline" size="icon">
                        <Edit className="h-4 w-4" />
                        <span className="sr-only">Edit Address</span>
                    </Button>
                     <Button variant="destructive" size="icon">
                        <Trash2 className="h-4 w-4" />
                        <span className="sr-only">Delete Address</span>
                    </Button>
                </div>
            </div>
        )) : (
             <div className="text-center py-12 border-2 border-dashed rounded-lg">
                <p className="text-muted-foreground">You have no saved addresses.</p>
            </div>
        )}
      </CardContent>
    </Card>
  );
}

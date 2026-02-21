'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Ticket, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { useEffect, useState } from 'react';
import { getCoupons } from '@/lib/api';
import type { Coupon } from '@/lib/types';
import { format } from 'date-fns';

export default function AccountCouponsPage() {
  const { toast } = useToast();
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchCoupons = async () => {
        setIsLoading(true);
        // This should be an API call to get coupons applicable to the current user
        const fetchedCoupons = await getCoupons(); 
        setCoupons(fetchedCoupons.filter(c => c.status === 'active'));
        setIsLoading(false);
    };
    fetchCoupons();
  }, []);

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    toast({
        title: 'Copied!',
        description: `Coupon code "${code}" has been copied to your clipboard.`,
    })
  }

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
        <CardTitle className="flex items-center gap-2"><Ticket /> My Coupons</CardTitle>
        <CardDescription>Available coupons for your next purchase.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {coupons.length > 0 ? coupons.map((coupon) => (
            <div key={coupon.code} className="p-4 border rounded-lg flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h3 className="font-semibold text-lg text-primary">{coupon.code}</h3>
                    <p className="text-sm text-muted-foreground mt-1">
                        {coupon.type === 'percentage' ? `${coupon.value}% off` : `₹${coupon.value} off`}
                    </p>
                    <p className="text-xs text-muted-foreground mt-2">Expires: {format(coupon.expiresAt, 'PPP')}</p>
                </div>
                <Button variant="outline" size="sm" onClick={() => handleCopyCode(coupon.code)}>
                    Copy Code
                </Button>
            </div>
        )) : (
             <div className="text-center py-12 border-2 border-dashed rounded-lg">
                <p className="text-muted-foreground">You have no available coupons.</p>
            </div>
        )}
      </CardContent>
    </Card>
  );
}

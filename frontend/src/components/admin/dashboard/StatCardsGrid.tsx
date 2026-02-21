'use client';

import {
  ShoppingCart,
  Clock,
  CheckCircle,
  CreditCard,
  Truck,
  CheckCheck,
  Banknote,
  FileWarning,
  XCircle,
  Undo2,
  PackageCheck,
} from 'lucide-react';
import { StatCard } from './StatCard';


const stats = [
    { title: 'Total Orders', value: '1,234', icon: ShoppingCart, color: 'text-blue-600' },
    { title: 'Pending', value: '56', icon: Clock, color: 'text-yellow-600' },
    { title: 'Confirmed', value: '1,100', icon: CheckCircle, color: 'text-green-600' },
    { title: 'Prepaid', value: '980', icon: CreditCard, color: 'text-green-600' },
    { title: 'COD', value: '170', icon: Banknote, color: 'text-yellow-600' },
    { title: 'Out for Delivery', value: '45', icon: Truck, color: 'text-blue-600' },
    { title: 'Delivered', value: '1,055', icon: CheckCheck, color: 'text-green-600' },
    { title: 'Cancel Request', value: '5', icon: FileWarning, color: 'text-orange-600' },
    { title: 'Canceled', value: '12', icon: XCircle, color: 'text-red-600' },
    { title: 'Return Request', value: '8', icon: Undo2, color: 'text-orange-600' },
    { title: 'Returned', value: '4', icon: PackageCheck, color: 'text-red-600' },
];

export function StatCardsGrid() {
    return (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {stats.map((stat) => (
                <StatCard
                    key={stat.title}
                    title={stat.title}
                    value={stat.value}
                    icon={stat.icon}
                    colorClassName={stat.color}
                />
            ))}
        </div>
    )
}

'use client';

import { notFound, useParams } from 'next/navigation';
import Link from 'next/link';
import { getTicketById } from '@/lib/api';
import { format, parseISO, formatDistanceToNow } from 'date-fns';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ChevronLeft, User, MessageSquare, Calendar, Clock, Mail, Ticket as TicketIcon, ShoppingCart } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { useState, useEffect } from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import type { Ticket, TicketStatus, TicketPriority } from '@/lib/types';
import { Textarea } from '@/components/ui/textarea';

const ticketPriorities: TicketPriority[] = ['Low', 'Medium', 'High', 'Urgent'];
const ticketStatuses: TicketStatus[] = ['Open', 'In Progress', 'On Hold', 'Closed'];

export default function TicketDetailPage() {
    const params = useParams();
    const ticketId = params.id as string;
    const { toast } = useToast();

    const [isClient, setIsClient] = useState(false);
    useEffect(() => { setIsClient(true) }, []);
    
    const [ticket, setTicket] = useState<Ticket | undefined>(undefined);

    useEffect(() => {
        async function loadTicket() {
            const ticketData = await getTicketById(ticketId);
            setTicket(ticketData);
        }
        loadTicket();
    }, [ticketId]);

    if (!ticket) {
        return <div>Loading...</div>;
    }


    const handlePropertyChange = <T extends keyof Ticket>(property: T, value: Ticket[T]) => {
        setTicket(prev => prev ? { ...prev, [property]: value, updatedAt: new Date().toISOString() } : undefined);
        toast({
            title: `Ticket Updated`,
            description: `Ticket ${property} has been updated.`,
        });
    };
    
    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4">
                <Button variant="outline" size="icon" className="h-7 w-7" asChild>
                    <Link href="/admin/tickets">
                        <ChevronLeft className="h-4 w-4" />
                        <span className="sr-only">Back to tickets</span>
                    </Link>
                </Button>
                <div className="flex items-baseline gap-2">
                    <h1 className="text-xl font-semibold tracking-tight">
                        Support Ticket
                    </h1>
                    <Badge variant="outline">#{ticket.id}</Badge>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-6">
                    <Card>
                        <CardHeader>
                             <CardTitle className="flex items-center gap-2 text-lg">
                                <MessageSquare className="h-5 w-5" />
                                {ticket.subject}
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-muted-foreground whitespace-pre-wrap">{ticket.description || 'No description provided.'}</p>
                        </CardContent>
                    </Card>
                     <Card>
                        <CardHeader>
                             <CardTitle className="flex items-center gap-2 text-lg">
                                Reply
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <Textarea placeholder="Type your reply here..." rows={5} />
                        </CardContent>
                        <CardFooter>
                            <Button>Send Reply</Button>
                        </CardFooter>
                    </Card>
                </div>

                <div className="space-y-6">
                    <Card>
                        <CardHeader>
                             <CardTitle className="flex items-center gap-2 text-lg">
                                <TicketIcon className="h-5 w-5" />
                                Ticket Properties
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4 text-sm">
                            {ticket.orderId && (
                                <div className="flex justify-between items-center">
                                    <span className="text-muted-foreground flex items-center gap-2">
                                        <ShoppingCart className="h-4 w-4" />
                                        Order ID
                                    </span>
                                    <Link href={`/admin/orders/${ticket.orderId}`} className="font-medium text-primary hover:underline">
                                        #{ticket.orderId}
                                    </Link>
                                </div>
                            )}
                            <div className="flex justify-between items-center">
                                <span className="text-muted-foreground">Priority</span>
                                <Select value={ticket.priority} onValueChange={(v: TicketPriority) => handlePropertyChange('priority', v)}>
                                    <SelectTrigger className="w-[180px]">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {ticketPriorities.map(p => (
                                            <SelectItem key={p} value={p}>{p}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                             <div className="flex justify-between items-center">
                                <span className="text-muted-foreground">Status</span>
                                <Select value={ticket.status} onValueChange={(v: TicketStatus) => handlePropertyChange('status', v)}>
                                    <SelectTrigger className="w-[180px]">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {ticketStatuses.map(s => (
                                            <SelectItem key={s} value={s}>{s}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                             <div className="flex justify-between items-center">
                                <span className="text-muted-foreground">Agent</span>
                                <Select value={ticket.agent?.id} onValueChange={(v) => handlePropertyChange('agent', v ? { id: v, name: v === 'agent-1' ? 'Alex Green' : 'Samantha Blue' } : undefined)}>
                                    <SelectTrigger className="w-[180px]">
                                        <SelectValue placeholder="Unassigned" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="agent-1">Alex Green</SelectItem>
                                        <SelectItem value="agent-2">Samantha Blue</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                             <Separator />
                             <div className="flex items-center gap-2">
                                <Calendar className="h-4 w-4 text-muted-foreground" />
                                <span>Created: {isClient ? format(parseISO(ticket.createdAt), 'PPP p') : '...'}</span>
                            </div>
                             <div className="flex items-center gap-2">
                                <Clock className="h-4 w-4 text-muted-foreground" />
                                <span>Updated: {isClient ? formatDistanceToNow(parseISO(ticket.updatedAt), { addSuffix: true }) : '...'}</span>
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-lg">
                                <User className="h-5 w-5" />
                                Customer Details
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-2 text-sm">
                            <Link href={`/admin/customers/${ticket.customer.id}`} className="font-semibold text-primary hover:underline">
                                {ticket.customer.name}
                            </Link>
                            <div className="flex items-center gap-2">
                                <Mail className="h-4 w-4 text-muted-foreground" />
                                <Link href={`mailto:${ticket.customer.email}`} className="text-primary hover:underline">{ticket.customer.email}</Link>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}

'use client';

import { useState, useMemo, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { ChevronLeft, Search as SearchIcon, Loader2 } from 'lucide-react';
import { getCustomers } from '@/lib/api';
import type { Customer, Ticket } from '@/lib/types';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger, DialogClose } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableRow } from '@/components/ui/table';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Textarea } from '@/components/ui/textarea';

const ticketPriorities: Ticket['priority'][] = ['Low', 'Medium', 'High', 'Urgent'];
const ticketStatuses: Ticket['status'][] = ['Open', 'In Progress', 'On Hold', 'Closed'];

export default function NewTicketPage() {
  const router = useRouter();
  const { toast } = useToast();
  
  const [allCustomers, setAllCustomers] = useState<Customer[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [priority, setPriority] = useState<Ticket['priority']>('Medium');
  const [status, setStatus] = useState<Ticket['status']>('Open');
  const [agentId, setAgentId] = useState<string | undefined>(undefined);
  const [orderId, setOrderId] = useState('');

  useEffect(() => {
      const fetchCustomersData = async () => {
          setIsLoading(true);
          const data = await getCustomers();
          setAllCustomers(data);
          setIsLoading(false);
      }
      fetchCustomersData();
  }, []);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!subject || !description || !customer) {
      toast({
        variant: 'destructive',
        title: 'Validation Error',
        description: 'Please fill out all required fields and select a customer.',
      });
      return;
    }
    
    // In a real app, you would send this to your backend
    console.log({
      subject,
      description,
      customerId: customer.id,
      priority,
      status,
      agentId,
      orderId: orderId || undefined,
    });

    toast({
      title: 'Ticket Created',
      description: `Support ticket has been created successfully.`,
    });
    router.push('/admin/tickets');
  };

  if (isLoading) {
    return (
        <div className="flex items-center justify-center h-full">
            <Loader2 className="h-8 w-8 animate-spin" />
        </div>
    );
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="flex items-center gap-4 mb-4">
        <Button variant="outline" size="icon" className="h-7 w-7" asChild>
          <Link href="/admin/tickets">
            <ChevronLeft className="h-4 w-4" />
            <span className="sr-only">Back</span>
          </Link>
        </Button>
        <h1 className="flex-1 shrink-0 whitespace-nowrap text-xl font-semibold tracking-tight sm:grow-0">
          Create New Ticket
        </h1>
        <div className="hidden items-center gap-2 md:ml-auto md:flex">
          <Button variant="outline" type="button" onClick={() => router.push('/admin/tickets')}>Cancel</Button>
          <Button type="submit">Save Ticket</Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-[1fr_250px] lg:grid-cols-3 lg:gap-8">
        <div className="grid auto-rows-max items-start gap-4 lg:col-span-2 lg:gap-8">
          <Card>
            <CardHeader>
              <CardTitle>Ticket Details</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-6">
                <div className="grid gap-3">
                  <Label htmlFor="subject">Subject</Label>
                  <Input id="subject" type="text" className="w-full" value={subject} onChange={(e) => setSubject(e.target.value)} required />
                </div>

                <div className="grid gap-3">
                  <Label htmlFor="orderId">Order ID (Optional)</Label>
                  <Input id="orderId" type="text" className="w-full" value={orderId} onChange={(e) => setOrderId(e.target.value)} placeholder="e.g. 1234" />
                </div>
                
                <div className="grid gap-3">
                  <Label htmlFor="description">Description</Label>
                  <Textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)} required rows={5} />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
        <div className="grid auto-rows-max items-start gap-4 lg:gap-8">
            <Card>
                <CardHeader>
                    <CardTitle>Customer</CardTitle>
                    <CardDescription>Select the customer who raised this ticket.</CardDescription>
                </CardHeader>
                <CardContent>
                    <CustomerSelectorDialog
                        allCustomers={allCustomers}
                        selectedCustomer={customer}
                        onSelectCustomer={setCustomer}
                    />
                     {customer && (
                        <div className="mt-4 text-sm p-4 border rounded-md bg-muted/50">
                            <p className="font-semibold">{customer.name}</p>
                            <p className="text-muted-foreground">{customer.email}</p>
                        </div>
                    )}
                </CardContent>
            </Card>
            <Card>
                <CardHeader>
                    <CardTitle>Properties</CardTitle>
                </CardHeader>
                <CardContent className="grid gap-6">
                    <div className="grid gap-3">
                        <Label>Status</Label>
                         <Select value={status} onValueChange={(v) => setStatus(v as any)}>
                            <SelectTrigger><SelectValue /></SelectTrigger>
                            <SelectContent>
                                {ticketStatuses.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="grid gap-3">
                        <Label>Priority</Label>
                         <Select value={priority} onValueChange={(v) => setPriority(v as any)}>
                            <SelectTrigger><SelectValue /></SelectTrigger>
                            <SelectContent>
                                {ticketPriorities.map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}
                            </SelectContent>
                        </Select>
                    </div>
                     <div className="grid gap-3">
                        <Label>Assign to Agent</Label>
                         <Select value={agentId} onValueChange={setAgentId}>
                            <SelectTrigger><SelectValue placeholder="Unassigned" /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="agent-1">Alex Green</SelectItem>
                                <SelectItem value="agent-2">Samantha Blue</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </CardContent>
            </Card>
        </div>
      </div>
       <div className="mt-4 flex items-center justify-center gap-2 md:hidden">
          <Button variant="outline" type="button" onClick={() => router.back()}>Cancel</Button>
          <Button type="submit">Save Ticket</Button>
        </div>
    </form>
  );
}


function CustomerSelectorDialog({ allCustomers, selectedCustomer, onSelectCustomer }: { allCustomers: Customer[], selectedCustomer: Customer | null, onSelectCustomer: (customer: Customer) => void }) {
    const [open, setOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');

    const filteredCustomers = allCustomers.filter(c => c.name.toLowerCase().includes(searchTerm.toLowerCase()) || c.email.toLowerCase().includes(searchTerm.toLowerCase()));

    const handleSelect = (customer: Customer) => {
        onSelectCustomer(customer);
        setOpen(false);
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button type="button" variant="outline" className="w-full">
                    {selectedCustomer ? 'Change Customer' : 'Select a Customer'}
                </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
                <DialogHeader>
                    <DialogTitle>Select a Customer</DialogTitle>
                </DialogHeader>
                <div className="grid gap-4">
                    <div className="relative">
                        <SearchIcon className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input placeholder="Search by name or email..." className="pl-8" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
                    </div>
                    <ScrollArea className="h-72 border rounded-md">
                        <Table>
                            <TableBody>
                                {filteredCustomers.length > 0 ? filteredCustomers.map(customer => (
                                    <TableRow key={customer.id} onClick={() => handleSelect(customer)} className="cursor-pointer">
                                        <TableCell>
                                            <p className="font-medium">{customer.name}</p>
                                            <p className="text-sm text-muted-foreground">{customer.email}</p>
                                        </TableCell>
                                        <TableCell>{customer.isGuest ? 'Guest' : 'Registered'}</TableCell>
                                    </TableRow>
                                )) : (
                                    <TableRow>
                                        <TableCell colSpan={2} className="text-center h-24">No customers found.</TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </ScrollArea>
                </div>
                <DialogFooter>
                    <DialogClose asChild>
                        <Button type="button" variant="secondary">Cancel</Button>
                    </DialogClose>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}

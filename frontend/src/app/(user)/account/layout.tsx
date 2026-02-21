import { AccountSidebar } from '@/components/user/AccountSidebar';

export default function AccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="py-12 px-4 sm:px-6 lg:px-8">
       <header className="mb-8">
        <h1 className="text-3xl font-extrabold tracking-tight">My Account</h1>
        <p className="text-muted-foreground mt-1">Manage your account details, orders, and addresses.</p>
      </header>
      <div className="grid md:grid-cols-4 gap-8">
        <aside className="md:col-span-1">
            <AccountSidebar />
        </aside>
        <main className="md:col-span-3">
            {children}
        </main>
      </div>
    </div>
  );
}

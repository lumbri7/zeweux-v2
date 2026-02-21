'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import {
  SidebarProvider,
  Sidebar,
  SidebarInset,
  SidebarTrigger,
} from '@/components/ui/sidebar';
import { AdminSidebar } from '@/components/admin/AdminSidebar';
import { Button } from '@/components/ui/button';
import { LogOut, User, Key } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [verified, setVerified] = useState<boolean | null>(null);
  const [showPasswordDialog, setShowPasswordDialog] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordData, setPasswordData] = useState({
    oldPassword: '',
    newPassword: '',
    confirmPassword: '',
    otp: ''
  });
  const [otpSent, setOtpSent] = useState(false);

  const handleLogout = () => {
    // Remove auth token from localStorage
    if (typeof window !== 'undefined') {
      localStorage.removeItem('authToken');
    }
    // Redirect to login page
    router.push('/admin/login');
  };

  const handlePasswordChange = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setPasswordError(null);

    const { oldPassword, newPassword, confirmPassword, otp } = passwordData;

    // Validate passwords match before doing anything
    if (newPassword !== confirmPassword) {
      setPasswordError('New passwords do not match');
      return;
    }

    // Validate all fields are filled
    if (!oldPassword || !newPassword || !confirmPassword) {
      setPasswordError('All fields are required');
      return;
    }

    setPasswordLoading(true);

    try {
      const BASE = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api').replace(/\/$/, '');
      const token = typeof window !== 'undefined' ? localStorage.getItem('authToken') : null;
      
      // If OTP not sent yet, send OTP first
      if (!otpSent) {
        const otpRes = await fetch(`${BASE}/admin/send-password-change-otp`, {
          method: 'POST',
          headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({ oldPassword }),
        });

        const otpData = await otpRes.json();
        if (otpRes.ok && otpData.success) {
          setOtpSent(true);
          setPasswordError('Verification code sent to your email. Please check your inbox.');
        } else {
          setPasswordError(otpData.message || 'Failed to send OTP');
        }
      } else {
        // OTP sent, now verify and change password
        if (!otp) {
          setPasswordError('Verification code is required');
          setPasswordLoading(false);
          return;
        }

        const changeRes = await fetch(`${BASE}/admin/change-password`, {
          method: 'POST',
          headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({ oldPassword, newPassword, otp }),
        });

        const changeData = await changeRes.json();
        if (changeRes.ok && changeData.success) {
          setShowPasswordDialog(false);
          setPasswordData({ oldPassword: '', newPassword: '', confirmPassword: '', otp: '' });
          setOtpSent(false);
          alert('Password changed successfully!');
        } else {
          setPasswordError(changeData.message || 'Failed to change password');
        }
      }
    } catch (err) {
      setPasswordError('Network error');
    } finally {
      setPasswordLoading(false);
    }
  };

  const handlePasswordDialogClose = (open: boolean) => {
    if (!open) {
      setShowPasswordDialog(false);
      setPasswordData({ oldPassword: '', newPassword: '', confirmPassword: '', otp: '' });
      setOtpSent(false);
      setPasswordError(null);
    }
  };

  useEffect(() => {
    // If we're on the login page, skip auth check so login can render
    if (pathname === '/admin/login') {
      setVerified(true);
      return;
    }
    // Run only on client
    const token = typeof window !== 'undefined' ? localStorage.getItem('authToken') : null;

    if (!token) {
      // No token - redirect to login
      router.push('/admin/login');
      return;
    }

    // Verify token by hitting a protected endpoint on the backend
    const BASE = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api').replace(/\/$/, '');
    fetch(`${BASE}/admin/dashboard`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then((res) => {
        if (res.status === 200) {
          setVerified(true);
        } else {
          // invalid/expired token
          try {
            localStorage.removeItem('authToken');
          } catch (e) {}
          router.push('/admin/login');
        }
      })
      .catch(() => {
        try {
          localStorage.removeItem('authToken');
        } catch (e) {}
        router.push('/admin/login');
      });
  }, [router, pathname]);

  if (verified === null) {
    return (
      <div className="min-h-screen flex items-center justify-center">Loading...</div>
    );
  }

  // Don't apply admin layout to login page
  if (pathname === '/admin/login') {
    return <>{children}</>;
  }

  return (
    <SidebarProvider>
      <Sidebar>
        <AdminSidebar />
      </Sidebar>
      <SidebarInset>
        {/* Header with profile dropdown */}
        <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
          <SidebarTrigger className="-ml-1" />
          <div className="flex-1" />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="gap-2">
                <User className="h-4 w-4" />
                Profile
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => setShowPasswordDialog(true)}>
                <Key className="mr-2 h-4 w-4" />
                Change Password
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleLogout}>
                <LogOut className="mr-2 h-4 w-4" />
                Logout
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </header>
        
        {/* Password Change Dialog - Separate from dropdown */}
        <Dialog open={showPasswordDialog} onOpenChange={handlePasswordDialogClose}>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Change Password</DialogTitle>
              <DialogDescription>
                {otpSent 
                  ? 'Enter the verification code sent to your email to complete password change.'
                  : 'Enter your old password to receive a verification code.'
                }
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handlePasswordChange}>
              <div className="grid gap-4 py-4">
                {!otpSent && (
                  <div className="grid gap-2">
                    <Label htmlFor="oldPassword">Old Password</Label>
                    <Input
                      id="oldPassword"
                      type="password"
                      value={passwordData.oldPassword}
                      onChange={(e) => setPasswordData(prev => ({ ...prev, oldPassword: e.target.value }))}
                      required
                    />
                  </div>
                )}
                <div className="grid gap-2">
                  <Label htmlFor="newPassword">New Password</Label>
                  <Input
                    id="newPassword"
                    type="password"
                    value={passwordData.newPassword}
                    onChange={(e) => setPasswordData(prev => ({ ...prev, newPassword: e.target.value }))}
                    required
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="confirmPassword">Confirm New Password</Label>
                  <Input
                    id="confirmPassword"
                    type="password"
                    value={passwordData.confirmPassword}
                    onChange={(e) => setPasswordData(prev => ({ ...prev, confirmPassword: e.target.value }))}
                    required
                  />
                </div>
                {otpSent && (
                  <div className="grid gap-2">
                    <Label htmlFor="otp">Verification Code</Label>
                    <Input
                      id="otp"
                      type="text"
                      placeholder="Enter 6-digit code"
                      value={passwordData.otp}
                      onChange={(e) => setPasswordData(prev => ({ ...prev, otp: e.target.value }))}
                      maxLength={6}
                      required
                    />
                  </div>
                )}
                {passwordError && (
                  <div className="text-sm text-red-600">{passwordError}</div>
                )}
              </div>
              <div className="flex justify-end">
                <Button 
                  type="submit" 
                  disabled={passwordLoading || (!otpSent && (!passwordData.oldPassword || !passwordData.newPassword || !passwordData.confirmPassword)) || (otpSent && !passwordData.otp)}
                >
                  {passwordLoading ? 'Processing...' : (otpSent ? 'Change Password' : 'Send Verification Code')}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
        <main className="flex-1 p-6">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  );
}

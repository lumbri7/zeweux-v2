"use client"

import React, { useState } from 'react'
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Logo } from "@/components/shared/Logo"

export default function AdminLoginPage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [step, setStep] = useState<'credentials' | 'otp'>('credentials');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');

  async function handleSendOtp(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const BASE = typeof window !== 'undefined' && !process.env.NEXT_PUBLIC_API_URL ? '' : (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api').replace(/\/$/, '');
      const url = BASE ? `${BASE}/admin/send-login-otp` : '/api/admin/send-login-otp';
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (res.ok && data && data.success) {
        setStep('otp');
      } else {
        setError(data.message || 'Failed to send OTP');
      }
    } catch (err) {
      setError('Network error');
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyOtp(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const BASE = typeof window !== 'undefined' && !process.env.NEXT_PUBLIC_API_URL ? '' : (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api').replace(/\/$/, '');
      const url = BASE ? `${BASE}/admin/verify-login-otp` : '/api/admin/verify-login-otp';
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp, password }),
      });
      const data = await res.json();
      if (res.ok && data && data.success && data.token) {
        try {
          localStorage.setItem('authToken', data.token);
        } catch (e) {}
        // redirect to admin root
        window.location.href = '/admin';
        return;
      }

      setError(data.message || 'Login failed');
    } catch (err) {
      setError('Network error');
    } finally {
      setLoading(false);
    }
  }

  const handleBackToCredentials = () => {
    setStep('credentials');
    setOtp('');
    setError(null);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/40">
      <Card className="mx-auto max-w-sm">
        <CardHeader className="text-center">
            <div className="flex justify-center mb-4"><Logo /></div>
          <CardTitle className="text-2xl">Admin Login</CardTitle>
          <CardDescription>
            {step === 'credentials' 
              ? 'Enter your email and password to receive verification code'
              : 'Enter the verification code sent to your email'
            }
          </CardDescription>
        </CardHeader>
        
        {step === 'credentials' ? (
          <form onSubmit={handleSendOtp}>
            <CardContent>
              <div className="grid gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="admin@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="password">Password</Label>
                  <Input 
                    id="password" 
                    name="password" 
                    type="password" 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required 
                  />
                </div>
                {error && <div className="text-sm text-red-600">{error}</div>}
                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? 'Sending Verification Code...' : 'Send Verification Code'}
                </Button>
              </div>
            </CardContent>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp}>
            <CardContent>
              <div className="grid gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="otp">Verification Code</Label>
                  <Input
                    id="otp"
                    name="otp"
                    type="text"
                    placeholder="Enter 6-digit code"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    maxLength={6}
                    required
                  />
                </div>
                {error && <div className="text-sm text-red-600">{error}</div>}
                <div className="flex gap-2">
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={handleBackToCredentials}
                    className="flex-1"
                  >
                    Back
                  </Button>
                  <Button type="submit" className="flex-1" disabled={loading}>
                    {loading ? 'Verifying...' : 'Verify & Login'}
                  </Button>
                </div>
              </div>
            </CardContent>
          </form>
        )}
      </Card>
    </div>
  )
}

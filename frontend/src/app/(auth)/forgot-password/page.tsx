"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { Loader2, Mail, CheckCircle, KeyRound } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"

import { Button } from "@/components/ui/button"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { useToast } from "@/hooks/use-toast"
import Link from "next/link"
import { useRouter } from "next/navigation"

const emailSchema = z.object({
  email: z.string().email({ message: "Please enter a valid email address." }),
})

const otpSchema = z.object({
  verificationCode: z.string().length(6, { message: "Your code must be 6 digits." }),
})

const resetPasswordSchema = z.object({
  password: z.string()
    .min(8, { message: "Password must be at least 8 characters." })
    .regex(/[A-Z]/, { message: "Password must contain at least one uppercase letter." })
    .regex(/[0-9]/, { message: "Password must contain at least one number." })
    .regex(/[^A-Za-z0-9]/, { message: "Password must contain at least one special character." }),
  confirmPassword: z.string()
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
})

type EmailFormValues = z.infer<typeof emailSchema>
type OtpFormValues = z.infer<typeof otpSchema>
type ResetPasswordFormValues = z.infer<typeof resetPasswordSchema>

export default function ForgotPasswordPage() {
  const router = useRouter()
  const { toast } = useToast()
  const [isLoading, setIsLoading] = useState(false)
  const [step, setStep] = useState<"email" | "otp" | "reset" | "success">("email")
  const [email, setEmail] = useState("")

  const emailForm = useForm<EmailFormValues>({
    resolver: zodResolver(emailSchema),
    defaultValues: { email: "" },
  })

  const otpForm = useForm<OtpFormValues>({
    resolver: zodResolver(otpSchema),
    defaultValues: { verificationCode: "" },
  })

  const resetForm = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: "", confirmPassword: "" },
  })

  async function onEmailSubmit(values: EmailFormValues) {
    setIsLoading(true)
    setEmail(values.email)
    
    try {
      // TODO: Call backend endpoint to send password reset OTP
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: values.email })
      })
      const data = await response.json()
      
      if (data.success) {
        setStep("otp")
        toast({ title: "OTP Sent", description: "A verification code has been sent to your email." })
      } else {
        toast({ variant: "destructive", title: "Error", description: data.message })
      }
    } catch (error) {
      toast({ variant: "destructive", title: "Error", description: "Failed to send OTP" })
    } finally {
      setIsLoading(false)
    }
  }

  async function onOtpSubmit(values: OtpFormValues) {
    setIsLoading(true)
    
    try {
      // TODO: Call backend endpoint to verify password reset OTP
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/verify-reset-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp: values.verificationCode })
      })
      const data = await response.json()
      
      if (data.success) {
        setStep("reset")
        toast({ title: "Verified", description: "OTP verified successfully. Now set your new password." })
      } else {
        otpForm.setError("verificationCode", { type: "manual", message: data.message || "Invalid OTP" })
        toast({ variant: "destructive", title: "Error", description: data.message })
      }
    } catch (error) {
      toast({ variant: "destructive", title: "Error", description: "Failed to verify OTP" })
    } finally {
      setIsLoading(false)
    }
  }

  async function onResetSubmit(values: ResetPasswordFormValues) {
    setIsLoading(true)
    
    try {
      // TODO: Call backend endpoint to reset password
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password: values.password })
      })
      const data = await response.json()
      
      if (data.success) {
        setStep("success")
        toast({ title: "Success", description: "Your password has been reset successfully." })
      } else {
        toast({ variant: "destructive", title: "Error", description: data.message })
      }
    } catch (error) {
      toast({ variant: "destructive", title: "Error", description: "Failed to reset password" })
    } finally {
      setIsLoading(false)
    }
  }

  const motionVariants = {
    hidden: { opacity: 0, x: 50 },
    visible: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -50 },
  }

  return (
    <div className="w-full max-w-sm mx-auto">
      <AnimatePresence mode="wait">
        {step === "email" && (
          <motion.div
            key="email"
            variants={motionVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            transition={{ duration: 0.3 }}
          >
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center h-20 w-20 rounded-full bg-primary/[.08] mb-4">
                <Mail className="h-10 w-10 text-primary" />
              </div>
              <h1 className="text-3xl font-bold">Forgot Password?</h1>
              <p className="mt-1 text-muted-foreground">
                Enter your email and we'll send you a code to reset your password.
              </p>
            </div>
            
            <Form {...emailForm}>
              <form onSubmit={emailForm.handleSubmit(onEmailSubmit)} className="space-y-6">
                <FormField
                  control={emailForm.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                          <Input placeholder="m@example.com" {...field} className="pl-10" />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" className="w-full font-bold" disabled={isLoading}>
                  {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Send OTP
                </Button>
              </form>
            </Form>
            
            <div className="mt-6 text-center text-sm">
              <Link href="/login" className="font-semibold text-primary hover:underline">
                ← Back to login
              </Link>
            </div>
          </motion.div>
        )}

        {step === "otp" && (
          <motion.div
            key="otp"
            variants={motionVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            transition={{ duration: 0.3 }}
          >
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center h-20 w-20 rounded-full bg-primary/[.08] mb-4">
                <CheckCircle className="h-10 w-10 text-primary" />
              </div>
              <h1 className="text-3xl font-bold">Verify Your Code</h1>
              <p className="mt-1 text-muted-foreground">
                Enter the 6-digit code sent to <br/><span className="font-semibold text-foreground">{email}</span>
              </p>
            </div>
            
            <Form {...otpForm}>
              <form onSubmit={otpForm.handleSubmit(onOtpSubmit)} className="space-y-6">
                <FormField
                  control={otpForm.control}
                  name="verificationCode"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="sr-only">Verification Code</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Input
                            {...field}
                            placeholder="_ _ _ _ _ _"
                            className="text-center text-2xl tracking-[1.5rem] font-mono h-16"
                            maxLength={6}
                          />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" className="w-full font-bold" disabled={isLoading}>
                  {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Verify Code
                </Button>
              </form>
            </Form>
            
            <div className="mt-6 text-center text-sm">
              Didn't receive a code?{" "}
              <button 
                type="button"
                className="font-semibold text-primary hover:underline"
                onClick={() => onEmailSubmit({ email })}
                disabled={isLoading}
              >
                Resend
              </button>
            </div>
          </motion.div>
        )}

        {step === "reset" && (
          <motion.div
            key="reset"
            variants={motionVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            transition={{ duration: 0.3 }}
          >
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center h-20 w-20 rounded-full bg-primary/[.08] mb-4">
                <KeyRound className="h-10 w-10 text-primary" />
              </div>
              <h1 className="text-3xl font-bold">Set New Password</h1>
              <p className="mt-1 text-muted-foreground">
                Create a strong password for your account.
              </p>
            </div>
            
            <Form {...resetForm}>
              <form onSubmit={resetForm.handleSubmit(onResetSubmit)} className="space-y-4">
                <FormField
                  control={resetForm.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>New Password</FormLabel>
                      <FormControl>
                        <Input type="password" placeholder="••••••••" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={resetForm.control}
                  name="confirmPassword"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Confirm Password</FormLabel>
                      <FormControl>
                        <Input type="password" placeholder="••••••••" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" className="w-full font-bold" disabled={isLoading}>
                  {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Reset Password
                </Button>
              </form>
            </Form>
          </motion.div>
        )}

        {step === "success" && (
          <motion.div
            key="success"
            variants={motionVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            transition={{ duration: 0.3 }}
            className="text-center"
          >
            <div className="inline-flex items-center justify-center h-20 w-20 rounded-full bg-green-100 mb-4">
              <CheckCircle className="h-10 w-10 text-green-600" />
            </div>
            <h1 className="text-3xl font-bold">Password Reset!</h1>
            <p className="mt-2 text-muted-foreground">
              Your password has been successfully reset. You can now login with your new password.
            </p>
            <Button asChild className="w-full font-bold mt-8">
              <Link href="/login">Go to Login</Link>
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

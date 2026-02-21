"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { useRouter } from "next/navigation"
import { Loader2, Mail, KeyRound, User, CheckCircle } from "lucide-react"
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
import { signup, verifySignupOtp } from "@/lib/api"
import { useAuth } from "@/hooks/useAuth"
import Link from "next/link"

const signupSchema = z.object({
  fullName: z.string().min(2, { message: "Name must be at least 2 characters." }),
  email: z.string().email({ message: "Please enter a valid email address." }),
  password: z.string()
    .min(8, { message: "Password must be at least 8 characters." })
    .regex(/[A-Z]/, { message: "Password must contain at least one uppercase letter." })
    .regex(/[0-9]/, { message: "Password must contain at least one number." })
    .regex(/[^A-Za-z0-9]/, { message: "Password must contain at least one special character." }),
  confirmPassword: z.string()
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

const otpSchema = z.object({
  verificationCode: z.string().length(6, { message: "Your code must be 6 digits." }),
})

type SignupFormValues = z.infer<typeof signupSchema>
type OtpFormValues = z.infer<typeof otpSchema>

const GoogleIcon = () => (
    <svg role="img" viewBox="0 0 24 24" className="mr-2 h-4 w-4">
        <path
        fill="currentColor"
        d="M12.48 10.92v3.28h7.84c-.24 1.84-.85 3.18-1.73 4.1-1.05 1.05-2.86 2.25-5.08 2.25-4.49 0-8.16-3.66-8.16-8.16s3.67-8.16 8.16-8.16c2.53 0 4.21.99 5.16 1.89l2.76-2.76C19.01 1.99 16.13 0 12.48 0 5.88 0 0 5.88 0 12.48s5.88 12.48 12.48 12.48c6.99 0 12.02-4.82 12.02-12.02 0-.82-.07-1.62-.2-2.38H12.48z"
        />
    </svg>
);

export default function SignupPage() {
  const router = useRouter()
  const { toast } = useToast()
  const { login } = useAuth();

  const [email, setEmail] = useState("")
  const [step, setStep] = useState<"signup" | "otp">("signup")
  const [isLoading, setIsLoading] = useState(false)
  const [signupData, setSignupData] = useState<SignupFormValues | null>(null);

  const signupForm = useForm<SignupFormValues>({
    resolver: zodResolver(signupSchema),
    defaultValues: { fullName: "", email: "", password: "", confirmPassword: "" },
  })

  const otpForm = useForm<OtpFormValues>({
    resolver: zodResolver(otpSchema),
    defaultValues: { verificationCode: "" },
  })

  async function onSignupSubmit(values: SignupFormValues) {
    setIsLoading(true)
    setSignupData(values);
    setEmail(values.email)
    const response = await signup(values)
    setIsLoading(false)

    if (response.success) {
      setStep("otp")
      toast({ title: "Verification Code Sent", description: response.message })
    } else {
      toast({
        variant: "destructive",
        title: "Error",
        description: response.message,
      })
    }
  }

  async function onVerifyOtp(values: OtpFormValues) {
    if (!signupData) return;

    setIsLoading(true)
    const response = await verifySignupOtp(signupData.email, values.verificationCode)
    setIsLoading(false)

    if (response.success && response.token && response.user) {
      login(response.token, response.user);
      toast({
        title: "Account Created!",
        description: "You have been successfully logged in.",
      })
      router.push("/account")
    } else {
      otpForm.setError("verificationCode", { type: "manual", message: response.message || "Verification failed." })
    }
  }

  const motionVariants = {
    hidden: { opacity: 0, x: 50 },
    visible: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -50 },
  };

  return (
    <div className="w-full max-w-sm mx-auto">
        <AnimatePresence mode="wait">
            {step === "signup" && (
                <motion.div
                    key="signup"
                    variants={motionVariants}
                    initial="hidden"
                    animate="visible"
                    exit="exit"
                    transition={{ duration: 0.3 }}
                >
                    <div className="text-center mb-8">
                        <div className="inline-flex items-center justify-center h-20 w-20 rounded-full bg-primary/[.08] mb-4">
                            <User className="h-10 w-10 text-primary" />
                        </div>
                        <h1 className="text-3xl font-bold">Create an Account</h1>
                        <p className="text-muted-foreground mt-1">Join our community to get started.</p>
                    </div>

                    <Form {...signupForm}>
                        <form onSubmit={signupForm.handleSubmit(onSignupSubmit)} className="space-y-4">
                        <FormField
                            control={signupForm.control}
                            name="fullName"
                            render={({ field }) => (
                            <FormItem>
                                <FormLabel>Full Name</FormLabel>
                                <FormControl>
                                <div className="relative">
                                    <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                    <Input placeholder="John Doe" {...field} className="pl-10" />
                                </div>
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                            )}
                        />
                        <FormField
                            control={signupForm.control}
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
                        <FormField
                            control={signupForm.control}
                            name="password"
                            render={({ field }) => (
                            <FormItem>
                                <FormLabel>Password</FormLabel>
                                <FormControl>
                                <div className="relative">
                                    <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                    <Input type="password" placeholder="••••••••" {...field} className="pl-10" />
                                </div>
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                            )}
                        />
                        <FormField
                            control={signupForm.control}
                            name="confirmPassword"
                            render={({ field }) => (
                            <FormItem>
                                <FormLabel>Confirm Password</FormLabel>
                                <FormControl>
                                <div className="relative">
                                    <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                    <Input type="password" placeholder="••••••••" {...field} className="pl-10" />
                                </div>
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                            )}
                        />
                        <Button type="submit" className="w-full font-bold" disabled={isLoading}>
                            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Create Account
                        </Button>
                        </form>
                    </Form>
                     <div className="relative my-6">
                        <div className="absolute inset-0 flex items-center">
                            <span className="w-full border-t" />
                        </div>
                        <div className="relative flex justify-center text-xs uppercase">
                            <span className="bg-card px-2 text-muted-foreground">
                            Or
                            </span>
                        </div>
                    </div>
                    <Button variant="outline" className="w-full">
                        <GoogleIcon />
                        Continue with Google
                    </Button>
                    <div className="mt-6 text-center text-sm">
                        Already have an account?{" "}
                        <Link href="/login" className="font-semibold text-primary hover:underline">
                            Log in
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
                        <h1 className="text-3xl font-bold">Verify Your Email</h1>
                        <p className="text-muted-foreground mt-1">Enter the 6-digit code sent to <br/><span className="font-semibold text-foreground">{email}</span></p>
                    </div>
                    
                    <Form {...otpForm}>
                        <form onSubmit={otpForm.handleSubmit(onVerifyOtp)} className="space-y-6">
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
                            Verify & Create Account
                        </Button>
                        </form>
                    </Form>

                    <div className="mt-6 text-center text-sm">
                        Didn't receive a code?{" "}
                        <button type="button" className="font-semibold text-primary hover:underline" onClick={() => onSignupSubmit(signupData!)} disabled={isLoading}>
                            Resend
                        </button>
                    </div>
                 </motion.div>
            )}
        </AnimatePresence>
    </div>
  )
}

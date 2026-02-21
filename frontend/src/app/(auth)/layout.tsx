import { Logo } from "@/components/shared/Logo"
import { Button } from "@/components/ui/button"
import Link from "next/link"

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/40 p-4 sm:p-6 lg:p-8">
      <div className="w-full max-w-5xl bg-card shadow-2xl rounded-2xl grid grid-cols-1 md:grid-cols-[45%_55%] overflow-hidden">
        
        {/* Left side: Form */}
        <div className="flex flex-col p-8 md:p-12">
            <div className="mb-8">
                <Logo />
            </div>
            <div className="flex-grow flex items-center">
                <div className="w-full">
                 {children}
                </div>
            </div>
        </div>
        
        {/* Right side: Welcome panel */}
        <div className="relative hidden md:flex flex-col items-start justify-between p-12 bg-gradient-to-br from-yellow-200 via-rose-300 to-teal-200 text-white">
          <div className="absolute inset-0 bg-primary/70 mix-blend-multiply" />
          
          <div className="relative z-10 w-full">
            <nav className="flex items-center justify-end gap-6 text-sm">
                <Link href="#" className="hover:underline">About</Link>
                <Link href="#" className="hover:underline">Pricing</Link>
                <Link href="#" className="hover:underline">Contact</Link>
            </nav>
          </div>

          <div className="relative z-10">
              <h1 className="text-5xl font-black">Welcome.</h1>
              <p className="mt-4 max-w-xs text-white/90">
                  Join our community. Discover unique styles and express yourself.
              </p>
          </div>
          
          <div className="relative z-10 text-sm">
            Not a member? <Link href="/signup" className="font-bold hover:underline">Sign up now</Link>
          </div>
        </div>
      </div>
    </div>
  )
}

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useEffect, useState } from "react"
import { useNavigate } from "react-router"
import { loginDev, loginWithGoogle } from "@/api/auth"
import { useAuth } from "@/contexts/AuthContext"
import { GoogleOAuthProvider, GoogleLogin, type CredentialResponse } from "@react-oauth/google"
import { toast } from "sonner"

export function LoginForm({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const [email, setEmail] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const navigate = useNavigate()
  const { refreshAuth, isAuthenticated } = useAuth()

  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID

  useEffect(() => {
    if (isAuthenticated) {
      navigate("/dashboard")
    }
  }, [isAuthenticated, navigate])

  const handleDevLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email) return

    setIsLoading(true)
    try {
      await loginDev(email)
      await refreshAuth()
      navigate("/dashboard")
    } catch (error) {
      console.error("Login failed", error)
      toast.error("Login failed. Check console.")
    } finally {
      setIsLoading(false)
    }
  }

  const handleGoogleSuccess = async (credentialResponse: CredentialResponse) => {
    if (!credentialResponse.credential) return
    try {
      await loginWithGoogle(credentialResponse.credential)
      await refreshAuth()
      navigate("/dashboard")
    } catch (error) {
      console.error("Google login failed", error)
      toast.error("Google Login failed.")
    }
  }

  return (
    <div className="flex min-h-svh flex-col items-center justify-center bg-background p-6 md:p-10">
      <div className={cn("w-full max-w-sm border border-border bg-card rounded-md", className)} {...props}>
        <div className="border-b border-border px-6 py-5 flex items-center justify-between">
          <img src="/images/gameleet.png" alt="GamLeet" className="h-8 w-auto" />
          <span className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
            15:30 IST
          </span>
        </div>

        <div className="p-6 flex flex-col gap-6">
          <div className="space-y-1.5">
            <h1 className="text-lg font-semibold tracking-tight text-foreground">
              Sign in to GamLeet
            </h1>
            <p className="text-sm text-muted-foreground">
              Daily LeetCode accountability backed by live Zerodha stakes.
            </p>
          </div>

          {googleClientId ? (
            <div className="flex flex-col gap-4">
              <GoogleOAuthProvider clientId={googleClientId}>
                <div className="flex justify-center">
                  <GoogleLogin
                    onSuccess={handleGoogleSuccess}
                    onError={() => toast.error("Google Login Failed")}
                    theme="filled_black"
                    shape="rectangular"
                    width="320"
                  />
                </div>
              </GoogleOAuthProvider>
              <div className="relative text-center text-[11px] font-mono uppercase tracking-wider after:absolute after:inset-0 after:top-1/2 after:z-0 after:flex after:items-center after:border-t after:border-border">
                <span className="relative z-10 bg-card px-2 text-muted-foreground">
                  SaaS Mode
                </span>
              </div>
            </div>
          ) : (
            <form onSubmit={handleDevLogin} className="flex flex-col gap-4">
              <div className="grid gap-1.5">
                <Label htmlFor="email" className="text-xs font-medium text-muted-foreground">
                  Developer Email
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="dev@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="font-mono text-sm h-9 bg-background"
                  required
                />
              </div>
              <Button type="submit" className="w-full h-9 font-medium" disabled={isLoading}>
                {isLoading ? "Signing in..." : "Continue with Email"}
              </Button>
              <div className="relative text-center text-[11px] font-mono uppercase tracking-wider after:absolute after:inset-0 after:top-1/2 after:z-0 after:flex after:items-center after:border-t after:border-border pt-1">
                <span className="relative z-10 bg-card px-2 text-muted-foreground">
                  Self-Hosted
                </span>
              </div>
            </form>
          )}

          <p className="text-muted-foreground text-xs leading-relaxed border-t border-border pt-4">
            By signing in, you agree that you are solely responsible for any losses incurred.
          </p>
        </div>
      </div>
    </div>
  )
}

import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export default function SignUpSuccessPage() {
  return (
    <div className="min-h-screen flex items-center justify-center p-6" style={{ background: "var(--grey-10)" }}>
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-2xl text-center" style={{ color: "var(--orange)" }}>
            Check your email
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4 text-center">
          <p>We&apos;ve sent you a confirmation email. Click the link in the email to confirm your account.</p>
          <Link href="/auth/login" style={{ color: "var(--orange)" }}>
            Back to login
          </Link>
        </CardContent>
      </Card>
    </div>
  )
}

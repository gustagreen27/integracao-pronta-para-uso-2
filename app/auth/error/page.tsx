import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export default function AuthErrorPage() {
  return (
    <div className="min-h-screen flex items-center justify-center p-6" style={{ background: "var(--grey-10)" }}>
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-2xl text-center" style={{ color: "var(--danger)" }}>
            Authentication error
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4 text-center">
          <p>Something went wrong during authentication.</p>
          <Link href="/auth/login" style={{ color: "var(--orange)" }}>
            Back to login
          </Link>
        </CardContent>
      </Card>
    </div>
  )
}

import { NextRequest, NextResponse } from "next/server"

export const dynamic = "force-dynamic"

// NOWPayments webhook proxy: delegates HMAC-SHA512 verification and processing
// to the Fastify backend which has direct access to PostgreSQL 17 and the IPN secret.
// The frontend route exists only to maintain backward-compatible callback URLs.
export async function POST(request: NextRequest) {
 const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'https://api.veriftools.info'

 try {
 const rawBody = await request.text()
 const signature = request.headers.get("x-nowpayments-sig") || ""

 // Forward the raw body and signature to the backend webhook endpoint
 const response = await fetch(`${apiUrl}/api/webhook/nowpayments`, {
 method: 'POST',
 headers: {
 'Content-Type': 'application/json',
 'x-nowpayments-sig': signature,
 },
 body: rawBody,
 cache: 'no-store',
 })

 const result = await response.json().catch(() => ({ error: 'Invalid response' }))
 return NextResponse.json(result, { status: response.status })
 } catch (error) {
 console.error("[nowpayments-proxy] webhook proxy error:", (error as Error).message)
 return NextResponse.json({ error: "Internal server error" }, { status: 500 })
 }
}

export async function GET() {
 return NextResponse.json({ status: "ok" })
}
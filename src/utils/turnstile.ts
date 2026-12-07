const SITEVERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify'

export type TurnstileVerification = {
  configured: boolean
  valid: boolean
}

export function isTurnstileConfigured(): boolean {
  return Boolean(process.env.TURNSTILE_SECRET_KEY?.trim() && process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim())
}

export async function verifyTurnstileToken(token: unknown, expectedAction: string): Promise<TurnstileVerification> {
  const secret = process.env.TURNSTILE_SECRET_KEY?.trim()
  if (!secret || !process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim()) {
    return { configured: false, valid: false }
  }

  if (typeof token !== 'string' || token.length < 1 || token.length > 2048) {
    return { configured: true, valid: false }
  }

  try {
    const response = await fetch(SITEVERIFY_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ secret, response: token }),
      signal: AbortSignal.timeout(10_000),
      cache: 'no-store',
    })
    if (!response.ok) return { configured: true, valid: false }

    const result = await response.json()
    return {
      configured: true,
      valid: result.success === true && result.action === expectedAction,
    }
  } catch {
    return { configured: true, valid: false }
  }
}

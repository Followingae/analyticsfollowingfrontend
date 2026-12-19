'use client'

/**
 * Sign up, one question at a time: the brand's Instagram, what they need, email (or Google), name, password.
 * The answers print on the pass beside it and ride along to /start, so nothing is asked twice.
 */

import { Suspense, useMemo, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Check, Eye, EyeOff, Loader2, Smartphone } from 'lucide-react'
import { GoogleSignInButton, AuthDivider } from '@/components/google-sign-in-button'
import { isGoogleSignInConfigured } from '@/lib/supabaseBrowserClient'
import { Need, NeedPanel } from '@/components/join/Need'
import { Line, Next, Shell, Title } from '@/components/join/Shell'
import type { StartNeed } from '@/services/ssApi'
import { cn } from '@/lib/utils'
import { ENDPOINTS, API_CONFIG } from '@/config/api'

// ---------------------------------------------------------------------------
// Password
// ---------------------------------------------------------------------------
// Mirrors app/utils/password_validator.py. Checked here so the person is told
// before the round trip, never instead of it: the server is still the authority.

const PASSWORD_RULES = [
  { id: 'length', label: 'At least 8 characters', test: (p: string) => p.length >= 8 },
  { id: 'upper', label: 'One capital letter', test: (p: string) => /[A-Z]/.test(p) },
  { id: 'lower', label: 'One lowercase letter', test: (p: string) => /[a-z]/.test(p) },
  { id: 'number', label: 'One number', test: (p: string) => /\d/.test(p) },
  {
    id: 'special',
    label: 'One symbol, like ! or @',
    test: (p: string) => /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(p),
  },
] as const

function failedPasswordRules(password: string) {
  return PASSWORD_RULES.filter((rule) => !rule.test(password))
}

// ---------------------------------------------------------------------------
// Errors
// ---------------------------------------------------------------------------
// Three states, three treatments: idle, submitting, failed. A failure says what
// went wrong and what to do about it. Never a status code, never "error 400".

interface AuthError {
  message: string
  /** An in-app route that resolves the problem, when one exists. */
  actionHref?: string
  actionLabel?: string
}

function readableSignupError(raw: unknown): AuthError {
  const text = String((raw as Error)?.message ?? raw ?? '').trim()
  const lower = text.toLowerCase()

  if (!text || lower.includes('failed to fetch') || lower.includes('networkerror')) {
    return { message: 'We could not reach our servers. Check your connection and try again.' }
  }
  if (lower.includes('already exists') || lower.includes('already registered')) {
    return {
      message: 'There is already an account with that email address.',
      actionHref: '/auth/login',
      actionLabel: 'Sign in instead',
    }
  }
  if (lower.includes('password')) {
    // The server prefixes its own sentence. Keep its reason, drop its scaffolding.
    const reason = text.replace(/^password validation failed:\s*/i, '')
    return { message: reason.charAt(0).toUpperCase() + reason.slice(1) }
  }
  if (lower.includes('email')) {
    return { message: 'That email address was not accepted. Please check it and try again.' }
  }
  return {
    message: 'We could not create your account just now. Please try again, or email support@following.ae and we will set it up for you.',
  }
}

// ---------------------------------------------------------------------------
// Where the person goes next
// ---------------------------------------------------------------------------

/** Only ever follow a same-site path: an open redirect here is a phishing hop. */
function safeNext(raw: string | null): string | null {
  if (!raw) return null
  if (!raw.startsWith('/') || raw.startsWith('//')) return null
  return raw
}

const APPS = [['App Store', 'https://apps.apple.com/app/id6784258123'], ['Google Play', 'https://play.google.com/store/apps/details?id=ae.following.creators']] as const
const cleanHandle = (v: string) => v.trim().toLowerCase().replace(/^https?:\/\/(www\.)?instagram\.com\//, '').replace(/^@/, '').split(/[/?]/)[0]

type Step = 'brand' | 'need' | 'email' | 'name' | 'password' | 'creator'

function SignupForm() {
  const params = useSearchParams()
  const nextPath = safeNext(params.get('next'))
  const asked = params.get('plan') ? 'self' : params.get('need') === 'campaign' ? 'campaign' : null
  // An invite or a deep link already knows where it is going, so it only needs the account.
  const steps = useMemo<Step[]>(() => nextPath ? ['email', 'name', 'password'] : asked ? ['brand', 'email', 'name', 'password'] : ['brand', 'need', 'email', 'name', 'password'], [nextPath, asked])

  const [step, setStep] = useState<Step>(steps[0])
  const [handle, setHandle] = useState('')
  const [open, setOpen] = useState<StartNeed>('self')
  const [need, setNeed] = useState<StartNeed | null>(asked)
  const [email, setEmail] = useState('')
  const [name, setName] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [problem, setProblem] = useState<AuthError | null>(null)
  const [busy, setBusy] = useState(false)

  const at = Math.max(0, steps.indexOf(step))
  const go = (s: Step) => { setProblem(null); setStep(s) }
  const forward = () => go(steps[at + 1])

  const destination = useMemo(() => {
    if (nextPath) return nextPath
    const keep = new URLSearchParams()
    for (const k of ['plan', 'interval']) { const v = params.get(k); if (v) keep.set(k, v) }
    if (need) keep.set('need', need)
    if (handle) keep.set('ig', cleanHandle(handle))
    const q = keep.toString()
    return q ? `/start?${q}` : '/start'
  }, [nextPath, params, need, handle])

  const submit = (check: () => string | null, then: () => void) => (e: React.FormEvent) => {
    e.preventDefault()
    const bad = check()
    if (bad) setProblem({ message: bad }); else then()
  }

  const create = async () => {
    setProblem(null); setBusy(true)
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}${ENDPOINTS.billing.freeTierRegistration}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password, full_name: name.trim(), timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC', language: 'en' }),
      })
      const data = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(data?.detail || data?.message || '')

      // Sign in through the normal login path rather than hand-writing tokens: the registration
      // response does not always carry a usable one, and a half-written session bounces people out.
      const { authService } = await import('@/services/authService')
      const signedIn = await authService.login({ email: email.trim(), password })
      if (!signedIn.success) {
        setProblem({ message: 'We could not sign you in. If you already have an account with that email, sign in with the password you set then.', actionHref: '/auth/login', actionLabel: 'Go to sign in' })
        setBusy(false)
        return
      }
      // A hard navigation: the auth contexts read the stored session on mount.
      window.location.assign(destination)
    } catch (err) { setProblem(readableSignupError(err)); setBusy(false) }
  }

  const clear = () => setProblem(null)
  const missing = failedPasswordRules(password)
  const link = problem?.actionHref && <Link href={problem.actionHref} className="mt-2 inline-block text-[15px] font-semibold underline underline-offset-4">{problem.actionLabel}</Link>

  return (
    <Shell panel={step === 'need' ? <NeedPanel open={open} /> : undefined} view={step} pass={{ name, brand: cleanHandle(handle) }} step={at + 1} of={steps.length}
      aside={<Link href="/auth/login" className="hover:text-[var(--ink)]">Sign in</Link>}
      onBack={step === 'creator' ? () => go('need') : at > 0 ? () => go(steps[at - 1]) : undefined}>
      {step === 'brand' && (
        <form method="post" noValidate onSubmit={submit(() => /^[a-z0-9._]{1,30}$/.test(cleanHandle(handle)) ? null : 'Use the name in your Instagram link, like yourbrand', () => { setHandle(cleanHandle(handle)); forward() })}>
          <Title>What&apos;s your brand on Instagram?</Title>
          <Line id="ig" label="Your brand's Instagram" prefix="@" autoFocus value={handle} onChange={(e) => { setHandle(e.target.value.replace(/^@/, '')); clear() }}
            placeholder="yourbrand" autoCapitalize="off" autoCorrect="off" spellCheck={false} error={problem?.message} />
          <Next />
        </form>)}

      {step === 'need' && <>
        <Title>What do you need?</Title>
        <Need open={open} onOpen={setOpen} onPick={(n) => { setNeed(n); if (n === 'creator') go('creator'); else forward() }} />
      </>}

      {step === 'email' && (
        <form method="post" noValidate onSubmit={submit(() => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ? null : 'Check the email address', forward)}>
          <Title>Where do we reach you?</Title>
          <Line id="email" type="email" label="Work email" autoFocus value={email} onChange={(e) => { setEmail(e.target.value); clear() }} placeholder="you@company.com" autoComplete="email" error={problem?.message} />
          <Next />
          {isGoogleSignInConfigured() && <AuthDivider label="or" className="my-8 max-w-[360px]" />}
          <GoogleSignInButton label="Continue with Google" next={destination} onError={(message) => setProblem({ message })} className="!h-14 max-w-[360px] !rounded-full !text-[15px]" />
        </form>)}

      {step === 'name' && (
        <form method="post" noValidate onSubmit={submit(() => name.trim() ? null : 'Tell us your name', forward)}>
          <Title>And your name?</Title>
          <Line id="fullName" label="Your name" autoFocus value={name} onChange={(e) => { setName(e.target.value); clear() }} placeholder="Jamie Rivera" autoComplete="name" error={problem?.message} />
          <Next />
        </form>)}

      {step === 'password' && (
        <form method="post" noValidate onSubmit={submit(() => missing.length ? `Add ${missing[0].label.charAt(0).toLowerCase()}${missing[0].label.slice(1)}` : null, () => void create())}>
          <Title>Choose a password</Title>
          <input type="email" name="username" autoComplete="username" value={email} readOnly hidden />
          <Line id="password" label="Password" type={show ? 'text' : 'password'} autoFocus value={password} onChange={(e) => { setPassword(e.target.value); clear() }} placeholder="Password" autoComplete="new-password" disabled={busy} error={problem?.message}
            end={<button type="button" onClick={() => setShow((v) => !v)} aria-label={show ? 'Hide password' : 'Show password'} className="grid size-11 shrink-0 place-items-center rounded-full text-[var(--mute)] hover:text-[var(--ink)]">{show ? <EyeOff className="size-5" /> : <Eye className="size-5" />}</button>} />
          {link}
          <ul className="m-0 mt-6 flex list-none flex-wrap gap-2 p-0">
            {PASSWORD_RULES.map((r) => { const met = r.test(password); return (
              <li key={r.id} className={cn('inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-[13px] font-semibold transition-colors duration-200', met ? 'border-[#d7f25c] bg-[#d7f25c] text-[#111]' : 'border-[var(--line)] text-[var(--mute)]')}>{met && <Check className="size-3.5" strokeWidth={3} />}{r.label}</li>) })}
          </ul>
          <Next busy={busy}>{busy ? 'Creating your account' : 'Create account'}</Next>
          <p className="m-0 mt-6 text-[13px] text-[var(--mute)]">By continuing you agree to our terms and privacy policy.</p>
        </form>)}

      {step === 'creator' && <>
        <span className="mb-7 grid size-16 place-items-center rounded-full bg-[#d7f25c] text-[#111]"><Smartphone className="size-7" strokeWidth={1.8} /></span>
        <Title>Your work is in the creator app</Title>
        <div className="mt-9 flex flex-wrap gap-3">{APPS.map(([l, u]) => <a key={l} href={u} target="_blank" rel="noopener noreferrer" className="inline-flex h-14 items-center rounded-full bg-[var(--ink)] px-7 text-[16px] font-semibold text-[var(--bg)]">{l}</a>)}</div>
      </>}
    </Shell>
  )
}

export function CleanOnboardingSignup() {
  // useSearchParams needs a boundary above it or the route cannot be prerendered.
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[100dvh] items-center justify-center bg-background">
          <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
        </div>
      }
    >
      <SignupForm />
    </Suspense>
  )
}

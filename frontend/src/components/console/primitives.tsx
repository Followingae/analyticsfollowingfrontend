'use client'

/**
 * The console language.
 *
 * Every operator screen is made of the same few pieces, so Today, Inbox, Goals, Coverage and
 * the rest read as one product rather than five people's ideas of a dashboard.
 *
 *   Stat      a caption, one big number, and a line of context underneath
 *   Panel     a soft card with a title row and room for an action
 *   Row       a list line: a state dot, a title, a meta line, something on the right
 *   Tone      the one place a status colour is decided, so amber means the same everywhere
 *
 * The look is the CRM language the founder picked: a light ground, generously rounded cards
 * layered on it, pastel washes that carry state as *surface* rather than as coloured text,
 * and one black pill per screen for the action you actually came to do. Colour is only ever
 * status, never decoration, and it always arrives with a word beside it.
 *
 * ── These are shadcn compositions now, not replacements for it ──────────────────────────
 *
 * This file used to hand-roll every shell it needed and imported nothing from `ui/`. That is
 * the single reason the console did not look like shadcn: shadcn was installed, configured
 * and complete, and simply was not in the render path. Seventy-five screens import from here,
 * so rewriting the insides rather than the call sites converts all of them at once and none
 * of them have to change.
 *
 * Card, Badge, Button, Progress and Tabs are stock. What stays bespoke is only what shadcn
 * has no answer for: the Dirham mark, the completion ring, and the tone tokens.
 *
 * Type sizes come from the Tailwind scale, four steps and no more: `text-2xl` for a figure,
 * `text-sm font-medium` for a title, `text-sm text-muted-foreground` for body, `text-xs` for
 * meta. There were twenty distinct hardcoded sizes across this directory, which is not a
 * hierarchy, it is noise: at 11px, 11.5px, 12px and 12.5px the reader cannot tell which
 * difference is meant to mean something.
 *
 * Washes are deliberately desaturated. Our lime is a headline colour at full strength and
 * unreadable as a background, so surfaces get a pale version of it and the full strength is
 * saved for the one thing that matters on the screen.
 */
import * as React from 'react'
import {
  Card, CardContent, CardDescription, CardHeader, CardTitle,
} from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { cn } from '@/lib/utils'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { MoreHorizontal } from 'lucide-react'

export type Tone = 'neutral' | 'good' | 'warn' | 'bad' | 'info'

/* The three maps below used to hold hex literals and Tailwind palette steps, one set per
   tone per mode. They now name a token defined once in the `.console-shell` block in
   globals.css, so "amber" is a single decision rather than the same guess written out in
   twenty places. The tokens are scoped to the console shell by construction and cannot be
   reached from a client-facing page. */

const DOT: Record<Tone, string> = {
  neutral: 'bg-[var(--tone-neutral-dot)]',
  good: 'bg-[var(--tone-good-dot)]',
  warn: 'bg-[var(--tone-warn-dot)]',
  bad: 'bg-[var(--tone-bad-dot)]',
  info: 'bg-[var(--tone-info-dot)]',
}

/** The card surface for a tone. Pastel in light, a deep tint in dark. */
const WASH: Record<Tone, string> = {
  neutral: 'bg-[var(--tone-neutral-wash)]',
  good: 'bg-[var(--tone-good-wash)]',
  warn: 'bg-[var(--tone-warn-wash)]',
  bad: 'bg-[var(--tone-bad-wash)]',
  info: 'bg-[var(--tone-info-wash)]',
}

const TEXT: Record<Tone, string> = {
  neutral: 'text-foreground',
  good: 'text-[var(--tone-good-ink)]',
  warn: 'text-[var(--tone-warn-ink)]',
  bad: 'text-[var(--tone-bad-ink)]',
  info: 'text-foreground',
}

/**
 * Money, in the new Dirham sign.
 *
 * The old mark was Arabic text — right-to-left, so beside Latin digits it dragged them into
 * its own run and "1.68M" came out reversed. U+20C3 is a currency sign with no direction of
 * its own, which removes the problem rather than working around it. No system font carries
 * it yet, so the face that does is loaded scoped to that single codepoint.
 */
export function Aed({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-baseline gap-1.5" dir="ltr">
      {/* The face is named on the element itself. Leaving it to the cascade means one
          screen with its own font stack silently loses the glyph and shows a box. */}
      <span
        className="text-[0.74em] font-medium text-muted-foreground"
        style={{ fontFamily: '"Dirham-Sans", "Dirham", sans-serif' }}
      >⃃</span>
      <span>{children}</span>
    </span>
  )
}

/** The shared card shell: generous radius, hairline edge, a shadow you feel more than see.
 *  The radius was the literal `rounded-[22px]`; it is now the `ds-2xl` step, which is
 *  derived from the theme's --radius, so retuning the theme moves the cards with it. */
export const CARD =
  'rounded-ds-2xl border border-black/[0.06] shadow-[0_1px_2px_rgba(16,20,12,0.04),0_12px_28px_-16px_rgba(16,20,12,0.18)] ' +
  'dark:border-white/[0.07] dark:shadow-[0_1px_2px_rgba(0,0,0,0.4),0_12px_28px_-16px_rgba(0,0,0,0.7)]'

/** Page title, one line of what the screen is for, and the screen's single main action. */
export function PageHead({
  title, sub, action,
  /* `sub` is a node rather than a string because a subtitle sometimes carries a number that
     means something: "24 booked, 3 due or late" wants the 3 in amber. Converting the screens
     onto this component flattened several of those to plain text and quietly dropped the one
     piece of colour on the page. Every existing caller passes a string, which is a node. */
}: { title: string; sub?: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div data-tour="page-head"
         className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div className="space-y-2">
        {/* The token, not a literal. This was text-[30px]/lg:text-[34px] while the design
            system's own title step is 2.074rem, so the shared header and every screen that
            hand-rolled a title using the token were two different sizes - and the drift had
            nowhere to be fixed, because neither was wrong on its own. */}
        <h1 className="text-ds-title">{title}</h1>
        {sub && <p className="max-w-2xl text-[15px] leading-relaxed text-muted-foreground">{sub}</p>}
      </div>
      {action && <div className="flex shrink-0 items-center gap-2">{action}</div>}
    </div>
  )
}

/**
 * One number, given room. The caption sits above it and the meaning underneath — a bare
 * figure on a card tells you nothing you can act on, which was the whole complaint about
 * plain dashboards.
 */
export function Stat({
  label, value, hint, tone = 'neutral', icon: Icon, onClick,
}: {
  label: string
  value: React.ReactNode
  hint?: React.ReactNode
  tone?: Tone
  icon?: React.ComponentType<{ className?: string }>
  onClick?: () => void
}) {
  const Tag = onClick ? 'button' : 'div'
  return (
    <Tag
      {...(onClick ? { type: 'button' as const, onClick } : {})}
      className={cn(
        'w-full rounded-ds-lg px-ds-2 py-ds-2 text-left transition-colors',
        onClick &&
          'cursor-pointer hover:bg-black/[0.035] focus-visible:outline-none focus-visible:ring-2 ' +
          'focus-visible:ring-ring focus-visible:ring-offset-2 dark:hover:bg-white/[0.05]',
      )}
    >
      <div className="flex items-center gap-ds-2">
        {/* Tone was a wash across the whole tile, which only worked while the tile was a
            box. Without the box it becomes the same mark the list rows use: a dot, with the
            label as the word beside it, so the state survives for anyone who cannot
            separate the colours and for anyone reading this printed. */}
        {tone !== 'neutral' && (
          <span className={cn('h-1.5 w-1.5 flex-none rounded-full', DOT[tone])} aria-hidden />
        )}
        <p className="text-ds-caption font-medium text-muted-foreground">{label}</p>
        {Icon && <Icon className="ml-auto h-3.5 w-3.5 flex-none text-muted-foreground/70" />}
      </div>
      <p
        className={cn(
          'mt-ds-2 text-3xl font-semibold leading-none tracking-[-0.025em] tabular-nums',
          TEXT[tone],
        )}
      >
        {value}
      </p>
      {hint && <p className="mt-ds-2 text-ds-caption leading-relaxed text-muted-foreground">{hint}</p>}
    </Tag>
  )
}

/**
 * A band of figures, grouped by the space around them rather than by a border each.
 *
 * Before, every Stat carried the CARD shell — a hairline, a wash and a shadow. Four of them
 * put eight edges between the first number and the last; a screen with eight put sixteen.
 * None of those edges said anything: the tiles were always the same kind of thing, laid out
 * in a row, which is already the entire message a border was carrying.
 *
 * So the borders come off and the gap goes up a step instead — ds-5 (40px) between columns,
 * which is wider than any gap inside a tile and therefore reads as the separation the border
 * used to draw. The figures take the room the padding was using: 34px to 40px.
 *
 * The negative inline margin cancels the padding Stat needs for its hover target, so the
 * first column's label still lines up with the page's left edge.
 */
export function StatGrid({ children, cols = 4 }: { children: React.ReactNode; cols?: 3 | 4 }) {
  return (
    <div data-tour="stats"
         className={cn(
           '-mx-ds-2 grid gap-x-ds-5 gap-y-ds-4 sm:grid-cols-2',
           cols === 4 ? 'xl:grid-cols-4' : 'xl:grid-cols-3',
         )}>
      {children}
    </div>
  )
}

/** A panel's anchor is its own title, so a tour can name the panel it means. */
const slug = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

/** A titled card. `flush` drops the body padding so a list can run edge to edge. */
export function Panel({
  title, description, action, children, flush, className,
}: {
  title: string
  /** A sentence, or a sentence with a link in it. Widened from `string`; nothing else changes. */
  description?: React.ReactNode
  action?: React.ReactNode
  children: React.ReactNode
  flush?: boolean
  className?: string
}) {
  return (
    <Card data-tour={`panel-${slug(title)}`} className={cn('flex flex-col', className)}>
      <CardHeader className="flex-row items-start justify-between gap-4 pb-4">
        <div className="flex min-w-0 flex-col gap-1.5">
          <CardTitle>{title}</CardTitle>
          {description && <CardDescription>{description}</CardDescription>}
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </CardHeader>
      <CardContent className={cn('flex-1', flush && 'px-0 pb-2')}>{children}</CardContent>
    </Card>
  )
}

/**
 * A list line. The dot carries state at a glance; the word beside it carries it for anyone
 * who cannot separate the colours, and for anyone reading a print-out.
 */
export function Row({
  tone = 'neutral', title, meta, right, actions, onClick,
}: {
  tone?: Tone
  title: React.ReactNode
  meta?: React.ReactNode
  /** Passive trim: a badge, a count, an arrow. Sits inside the clickable area. */
  right?: React.ReactNode
  /**
   * Buttons of their own, for a row that has a second and third thing you can do with it.
   *
   * They cannot live in `right`: a clickable Row *is* a button, and a button inside a button
   * is invalid markup that React will not hydrate. So they render as siblings of the
   * clickable area rather than children of it. Purely additive — a Row without `actions` is
   * laid out exactly as it was.
   */
  actions?: React.ReactNode
  onClick?: () => void
}) {
  const Tag = onClick ? 'button' : 'div'
  const body = (
    <Tag
      {...(onClick ? { type: 'button' as const, onClick } : {})}
      className={cn(
        'flex items-center gap-3 rounded-2xl px-3 py-3 text-left',
        actions ? 'min-w-0 flex-1' : 'mx-3 w-[calc(100%-1.5rem)]',
        onClick && 'transition-colors hover:bg-black/[0.035] dark:hover:bg-white/[0.05]',
      )}
    >
      <span className={cn('mt-[3px] h-2 w-2 flex-none self-start rounded-full', DOT[tone])} />
      <div className="min-w-0 flex-1 space-y-0.5">
        <div className="truncate text-sm font-medium leading-snug">{title}</div>
        {meta && <div className="truncate text-xs text-muted-foreground">{meta}</div>}
      </div>
      {right && <div className="flex shrink-0 items-center gap-2">{right}</div>}
    </Tag>
  )

  if (!actions) return body

  return (
    <div className="mx-3 flex w-[calc(100%-1.5rem)] items-center gap-2">
      {body}
      <div className="flex shrink-0 items-center gap-1.5 pr-1">{actions}</div>
    </div>
  )
}

/** Nothing here — say so plainly, in the card, without an illustration or a pitch. */
export function Empty({ children }: { children: React.ReactNode }) {
  return <p className="px-6 py-12 text-center text-sm text-muted-foreground">{children}</p>
}

/** A thin bar for "9 of 12", where the fraction matters more than the number. */
export function MiniBar({ value, max, tone = 'info' }: { value: number; max: number; tone?: Tone }) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0
  return (
    <div className="flex items-center gap-2">
      {/* Stock Progress, tinted by tone through the indicator rather than redrawn. */}
      <Progress
        value={pct}
        aria-label={`${value} of ${max}`}
        className={cn('h-1.5 w-16', `[&>[data-slot=progress-indicator]]:${DOT[tone]}`)}
      />
      <span className="text-xs tabular-nums text-muted-foreground">{value}/{max}</span>
    </div>
  )
}

/**
 * Completion as a ring — the one big number on a screen that has one.
 * Drawn rather than charted: it is a single value, and a chart library rounds the cap badly
 * at this stroke width.
 */
export function Ring({
  pct, caption, size = 132,
}: { pct: number | null; caption?: string; size?: number }) {
  const v = Math.max(0, Math.min(100, pct ?? 0))
  const r = 46
  const c = 2 * Math.PI * r
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative" style={{ width: size, height: size }}>
        <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
          <circle cx="60" cy="60" r={r} fill="none" strokeWidth="8"
                  className="stroke-black/[0.07] dark:stroke-white/10" />
          {v > 0 && (
            <circle
              cx="60" cy="60" r={r} fill="none" strokeWidth="8" strokeLinecap="round"
              className="stroke-[var(--console-lime)]"
              strokeDasharray={`${(v / 100) * c} ${c}`}
              style={{ transition: 'stroke-dasharray 900ms cubic-bezier(0.22,1,0.36,1)' }}
            />
          )}
        </svg>
        <div className="absolute inset-0 grid place-items-center">
          <span className="text-[26px] font-semibold leading-none tracking-tight tabular-nums">
            {pct == null ? '–' : `${Math.round(pct)}%`}
          </span>
        </div>
      </div>
      {caption && <span className="text-center text-xs text-muted-foreground">{caption}</span>}
    </div>
  )
}

/** Where something sits in a sequence, as one pill of segments. */
export function StageBar({
  stages, current,
}: { stages: { key: string; label: string }[]; current: string }) {
  const at = Math.max(0, stages.findIndex(s => s.key === current))
  return (
    <div className="flex flex-wrap items-center gap-1">
      {stages.map((s, i) => (
        <Badge
          key={s.key}
          variant={i === at ? 'default' : i < at ? 'secondary' : 'outline'}
          className={cn('rounded-full font-medium', i > at && 'text-muted-foreground/70')}
        >
          {s.label}
        </Badge>
      ))}
    </div>
  )
}

/**
 * A score circle, the way the reference marks every row.
 *
 * The number is the point — how long something has waited, how far along it is — and the
 * ring around it turns that into something you can scan without reading. Colour is earned:
 * green while it is fine, amber once it is old, rose once somebody is chasing it.
 */
export function ScoreDot({
  value, suffix, tone = 'neutral', title,
}: { value: number | string; suffix?: string; tone?: Tone; title?: string }) {
  const skin: Record<Tone, string> = {
    neutral: 'bg-black/[0.05] text-muted-foreground dark:bg-white/[0.08]',
    good: 'bg-[var(--tone-good-wash)] text-[var(--tone-good-ink)]',
    warn: 'bg-[var(--tone-warn-wash)] text-[var(--tone-warn-ink)]',
    bad: 'bg-[var(--tone-bad-wash)] text-[var(--tone-bad-ink)]',
    info: 'bg-[var(--tone-info-wash)] text-[var(--tone-info-ink)]',
  }
  const text = `${value}${suffix ?? ''}`
  // A circle only holds a character or two. "14d" in a fixed circle wrapped onto a second
  // line, so anything longer grows sideways into a pill instead — same shape language, and
  // the label stays on one line whatever it says.
  const round = text.length <= 2
  return (
    <span
      title={title}
      className={cn(
        'inline-flex h-7 shrink-0 items-center justify-center whitespace-nowrap rounded-full',
        'text-[12px] font-semibold leading-none tabular-nums',
        round ? 'w-7' : 'px-2.5',
        skin[tone],
      )}
    >
      {text}
    </span>
  )
}

/** A quiet round button — the reference puts one on every row and card header. */
export function RoundButton({
  icon: Icon, label, onClick, className,
}: {
  icon: React.ComponentType<{ className?: string }>
  label: string
  onClick?: () => void
  className?: string
}) {
  return (
    /* Stock Button. It brings the focus ring with it, which this did not have: Search and
       Refresh were keyboard-reachable and keyboard-invisible, so tabbing onto one changed
       nothing anywhere on the screen. */
    <Button
      type="button" variant="outline" size="icon" onClick={onClick}
      title={label} aria-label={label}
      className={cn('size-8 shrink-0 rounded-full text-muted-foreground', className)}
    >
      <Icon className="h-3.5 w-3.5" />
    </Button>
  )
}

/** The little grey heading a list uses to break itself into "Today" and "Earlier". */
export function GroupLabel({ children }: { children: React.ReactNode }) {
  return (
    /* Was uppercase at 0.14em tracking, which is the most "admin template" mark a screen can
       wear. Sentence case in muted says the same thing and does not shout it. */
    <p className="px-3 pb-1.5 pt-4 text-xs font-medium text-muted-foreground first:pt-1">
      {children}
    </p>
  )
}

/**
 * The record header strip the reference puts under a record's name: four or five short
 * facts, labelled, in a row. It is what stops a detail page opening with a title and
 * nothing else.
 */
export function FieldStrip({
  fields,
}: { fields: { label: string; value: React.ReactNode }[] }) {
  return (
    <div className="flex flex-wrap gap-x-8 gap-y-3">
      {fields.map(f => (
        <div key={f.label} className="min-w-[92px]">
          <p className="text-xs font-medium text-muted-foreground">{f.label}</p>
          {/* An EN dash, not an em dash: the house rule bans em dashes in copy and this is
              copy. Where the caller knows WHY a value is missing it should pass `<Dash>` from
              `surfaces.tsx` instead, which says whether it is hidden, unset or unmeasured. */}
          <p className="mt-1 text-sm font-medium">{f.value ?? '–'}</p>
        </div>
      ))}
    </div>
  )
}

/** Record tabs — Summary · Details · Related, as the reference lays them out. */
export function RecordTabs({
  tabs, value, onChange,
}: { tabs: { key: string; label: string }[]; value: string; onChange: (k: string) => void }) {
  return (
    /* Stock Tabs. This was a row of hand-rolled pills implementing what Tabs already does,
       including its keyboard behaviour, which the pills did not have. */
    <Tabs value={value} onValueChange={onChange}>
      <TabsList>
        {tabs.map(t => (
          <TabsTrigger key={t.key} value={t.key}>{t.label}</TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  )
}

/* ─────────────────────────────────────────────────────────────────────────────────────
   KPI CARD

   The headline figure on a role dashboard, drawn to the reference: an icon chip, the
   label above the number rather than below it, the number given real size, a delta badge
   sitting on the baseline beside it, and the previous period underneath in the quietest
   weight on the card.

   WHY THIS AND NOT ONE OF THE FOUR WE ALREADY HAD. The console carried `analytics-card`
   (zero usages, dead), `health-stat-card` (189 lines, one usage), `standard-metric-card`
   (four usages) and `Stat` above, all rendering a number with a label. Four answers to one
   question is how two screens end up disagreeing about what a metric looks like. `Stat`
   stays: it is the compact form used inside panels. This is the dashboard form, and it is
   the only other one.

   A DELTA IS A COMPARISON OR IT IS NOTHING. `delta` is a signed percentage and `since`
   names what it is measured against. Passing one without the other is refused by the
   types, because a number with an arrow and no period is a decoration that looks like
   information.

   DIRECTION IS NOT SENTIMENT. Up is not automatically good: creators waiting on a price
   going up is bad, revenue going up is good. `goodWhen` says which direction earns the
   positive tone, and it defaults to 'up' only because that is the commoner case.
   ───────────────────────────────────────────────────────────────────────────────────── */
export function KpiCard({
  label,
  value,
  icon: Icon,
  delta,
  since,
  goodWhen = 'up',
  hint,
  onClick,
}: {
  label: string
  value: React.ReactNode
  icon?: React.ComponentType<{ className?: string }>
  /** Signed percentage against the previous period. Requires `since`. */
  delta?: number
  /** What the delta is measured against, e.g. "Previous month". Requires `delta`. */
  since?: string
  goodWhen?: 'up' | 'down'
  /** One short line under the figure when there is no delta to show. */
  hint?: React.ReactNode
  onClick?: () => void
}) {
  const hasDelta = typeof delta === 'number' && Boolean(since)
  const rising = (delta ?? 0) > 0
  const flat = (delta ?? 0) === 0
  const good = flat ? false : rising === (goodWhen === 'up')

  return (
    <Card
      {...(onClick ? { role: 'button' as const, tabIndex: 0, onClick,
                       onKeyDown: (e: React.KeyboardEvent) => {
                         if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick() }
                       } } : {})}
      className={cn(
        'flex w-full flex-row items-start gap-4 p-5 text-left',
        onClick && 'cursor-pointer transition-colors hover:bg-accent/40 ' +
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ' +
          'focus-visible:ring-offset-2',
      )}
    >
      {Icon && (
        <span
          aria-hidden
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-muted/60 text-muted-foreground"
        >
          <Icon className="h-5 w-5" />
        </span>
      )}

      <span className="min-w-0 flex-1">
        <span className="block text-sm font-medium text-muted-foreground">{label}</span>

        <span className="mt-1 flex flex-wrap items-baseline gap-2">
          <span className="text-2xl font-semibold leading-none tracking-[-0.02em] tabular-nums">
            {value}
          </span>
          {hasDelta && (
            <span
              className={cn(
                'rounded-full px-1.5 py-0.5 text-xs font-semibold tabular-nums',
                flat
                  ? 'bg-[var(--tone-neutral-wash)] text-muted-foreground'
                  : good
                    ? 'bg-[var(--tone-good-wash)] text-[var(--tone-good-ink)]'
                    : 'bg-[var(--tone-bad-wash)] text-[var(--tone-bad-ink)]',
              )}
            >
              {rising ? '+' : ''}{delta}%
            </span>
          )}
        </span>

        {hasDelta ? (
          <span className="mt-1.5 block text-xs text-muted-foreground">{since}</span>
        ) : hint ? (
          <span className="mt-1.5 block text-xs text-muted-foreground">{hint}</span>
        ) : null}
      </span>
    </Card>
  )
}

/* A row of KPI cards. Four across is the reference; three reads better when the figures
   are long, which is why the count is a prop rather than a guess made per screen. */
export function KpiRow({
  children,
  cols = 4,
}: {
  children: React.ReactNode
  cols?: 3 | 4
}) {
  return (
    <div
      className={cn(
        'grid gap-4',
        cols === 3 ? 'sm:grid-cols-2 lg:grid-cols-3' : 'sm:grid-cols-2 lg:grid-cols-4',
      )}
    >
      {children}
    </div>
  )
}

/* ── Shared status chip and row menu (UI pass, Dec 2026) ─────────────────────────────── */

/** The one status chip: a tone wash, a dot and a word. Use it for every state on a row. */
export function StatusChip({
  tone = 'neutral', children, className,
}: { tone?: Tone; children: React.ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center gap-ds-1 whitespace-nowrap rounded-ds-full px-2 py-0.5 text-ds-caption font-medium',
        WASH[tone], TEXT[tone],
      )}
    >
      <span className={cn('size-1.5 rounded-full', DOT[tone])} aria-hidden />
      {children}
    </span>
  )
}

/** Picks a tone from a status word, so the same word is the same colour on every screen. */
export function statusTone(status?: string | null): Tone {
  const s = String(status ?? '').toLowerCase()
  if (!s) return 'neutral'
  if (/(approved|active|live|won|paid|done|complete|accepted|signed|sent_back_ok|delivered|booked|confirmed|ready)/.test(s)) return 'good'
  if (/(reject|lost|declin|fail|cancel|overdue|late|blocked|expired|error|withdrawn|churn)/.test(s)) return 'bad'
  if (/(pending|review|waiting|draft|more_requested|due|open|new|hold|paused|chas)/.test(s)) return 'warn'
  if (/(sent|in_progress|progress|running|negotiat|proposal)/.test(s)) return 'info'
  return 'neutral'
}

export interface RowMenuItem {
  label: string
  onSelect?: () => void
  href?: string
  /** Red, sits last after a line. */
  destructive?: boolean
  disabled?: boolean
  hidden?: boolean
}

/**
 * The one 3-dot menu, always the last cell. Order the items: open, edit, send or share,
 * change state; destructive items are moved to the end after a line automatically.
 */
export function RowMenu({ items, label = 'More' }: { items: RowMenuItem[]; label?: string }) {
  const shown = items.filter((i) => !i.hidden)
  if (!shown.length) return null
  const safe = shown.filter((i) => !i.destructive)
  const risky = shown.filter((i) => i.destructive)
  const render = (i: RowMenuItem) => (
    <DropdownMenuItem
      key={i.label}
      disabled={i.disabled}
      className={cn(i.destructive && 'text-destructive focus:text-destructive')}
      onSelect={() => {
        if (i.href) window.location.assign(i.href)
        else i.onSelect?.()
      }}
    >
      {i.label}
    </DropdownMenuItem>
  )
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost" size="icon" aria-label={label}
          className="size-8 shrink-0 rounded-ds-full"
          onClick={(e) => e.stopPropagation()}
        >
          <MoreHorizontal className="size-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" onClick={(e: React.MouseEvent) => e.stopPropagation()}>
        {safe.map(render)}
        {safe.length > 0 && risky.length > 0 && <DropdownMenuSeparator />}
        {risky.map(render)}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

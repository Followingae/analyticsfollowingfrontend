'use client'

/**
 * Logins as buttons: a login onto an existing client, and a teammate's login.
 * Leadership only and switched off on the server unless it is turned on; the buttons hide
 * themselves when it is off. Creating a login sends nothing. The teammate's email is a
 * separate step with its own confirm that shows exactly who gets what.
 */

import { useEffect, useState } from 'react'
import { KeyRound, UserPlus } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useConfirm } from '@/components/console/confirm'
import { consoleToolsApi, makePassword } from '@/services/consoleHomesApi'

let flagsOnce: Promise<boolean> | null = null
export function useLoginsOn(): boolean {
  const [on, setOn] = useState(false)
  useEffect(() => {
    flagsOnce ??= consoleToolsApi.flags().then(f => f.logins).catch(() => false)
    flagsOnce.then(setOn)
  }, [])
  return on
}

const ROLES = [
  { v: 'talent_manager', l: 'Talent' },
  { v: 'account_manager', l: 'Account management' },
  { v: 'business_development', l: 'Business development' },
]

function Credentials({ email, password }: { email: string; password: string }) {
  return (
    <div className="rounded-ds-lg bg-black/[0.03] p-3 text-sm dark:bg-white/[0.05]">
      <div className="text-muted-foreground">Their login, shown once. Copy it before closing.</div>
      <div className="mt-2 font-mono">{email}</div>
      <div className="font-mono">{password}</div>
    </div>
  )
}

/** On a client: a person at that client gets their own login on it. */
export function AddClientLoginButton({ teamId, clientName }: { teamId: string; clientName: string }) {
  const on = useLoginsOn()
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState<{ email: string; password: string } | null>(null)
  if (!on) return null

  const create = async () => {
    const password = makePassword()
    setBusy(true)
    try {
      await consoleToolsApi.brandLogin({ team_id: teamId, email: email.trim(), full_name: name.trim(), password })
      setDone({ email: email.trim().toLowerCase(), password })
      toast.success(`Login created on ${clientName}`)
    } catch (e) { toast.error((e as Error).message) }
    setBusy(false)
  }
  const close = (o: boolean) => { setOpen(o); if (!o) { setDone(null); setName(''); setEmail('') } }

  return (
    <>
      <Button variant="outline" size="sm" className="gap-1.5" onClick={() => setOpen(true)}>
        <KeyRound className="h-4 w-4" />Add a login
      </Button>
      <Dialog open={open} onOpenChange={close}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Add a login on {clientName}</DialogTitle>
            <DialogDescription>
              They join this client, not a new one. Nothing is emailed: send their login from Email them when you are ready.
            </DialogDescription>
          </DialogHeader>
          {done ? <Credentials {...done} /> : (
            <div className="space-y-3">
              <div className="space-y-1.5"><Label>Name</Label><Input value={name} onChange={e => setName(e.target.value)} /></div>
              <div className="space-y-1.5"><Label>Work email</Label><Input type="email" value={email} onChange={e => setEmail(e.target.value)} /></div>
            </div>
          )}
          <DialogFooter>
            {done ? <Button onClick={() => close(false)}>Done</Button> : (
              <Button disabled={busy || !name.trim() || !email.includes('@')} onClick={create}>
                {busy ? 'Creating...' : 'Create the login'}
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}

/** On Team: a teammate's login, then, if you choose, their login and guide email. */
export function AddTeammateButton() {
  const on = useLoginsOn()
  const confirm = useConfirm()
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [role, setRole] = useState('talent_manager')
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState<{ email: string; password: string } | null>(null)
  const [emailed, setEmailed] = useState(false)
  if (!on) return null

  const create = async () => {
    const password = makePassword()
    setBusy(true)
    try {
      await consoleToolsApi.staffLogin({ email: email.trim(), full_name: name.trim(), staff_role: role, password })
      setDone({ email: email.trim().toLowerCase(), password })
      toast.success('Teammate login created')
    } catch (e) { toast.error((e as Error).message) }
    setBusy(false)
  }

  const sendEmail = async () => {
    if (!done) return
    const body = { email: done.email, full_name: name.trim(), password: done.password }
    let p
    try { p = await consoleToolsApi.staffEmailPreview(body) } catch (e) { toast.error((e as Error).message); return }
    const ok = await confirm({
      kind: 'outbound', channel: 'email', title: 'Send their login and guide',
      subtitle: p.subject,
      preview: <iframe title="Email preview" srcDoc={p.html} className="h-[420px] w-full rounded-ds-lg border-0 bg-white" />,
      recipients: [{ name: name.trim(), detail: p.to }, ...p.cc.map(c => ({ name: 'Copy', detail: c }))],
      consequence: 'The email carries their password and a link to the guide.',
      confirmLabel: 'Send the email',
    })
    if (!ok) return
    try { await consoleToolsApi.staffEmailSend(body); setEmailed(true); toast.success(`Emailed ${p.to}`) }
    catch (e) { toast.error((e as Error).message) }
  }

  const close = (o: boolean) => { setOpen(o); if (!o) { setDone(null); setName(''); setEmail(''); setEmailed(false) } }

  return (
    <>
      <Button variant="outline" size="sm" className="gap-1.5" onClick={() => setOpen(true)}>
        <UserPlus className="h-4 w-4" />Add teammate
      </Button>
      <Dialog open={open} onOpenChange={close}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Add a teammate</DialogTitle>
            <DialogDescription>Creates their login with their role. Nothing is emailed until you choose to.</DialogDescription>
          </DialogHeader>
          {done ? <Credentials {...done} /> : (
            <div className="space-y-3">
              <div className="space-y-1.5"><Label>Name</Label><Input value={name} onChange={e => setName(e.target.value)} /></div>
              <div className="space-y-1.5"><Label>Work email</Label><Input type="email" value={email} onChange={e => setEmail(e.target.value)} /></div>
              <div className="space-y-1.5"><Label>Role</Label>
                <Select value={role} onValueChange={setRole}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{ROLES.map(r => <SelectItem key={r.v} value={r.v}>{r.l}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>
          )}
          <DialogFooter>
            {done ? (
              <>
                <Button variant="outline" disabled={emailed} onClick={sendEmail}>{emailed ? 'Emailed' : 'Email their login and guide'}</Button>
                <Button onClick={() => close(false)}>Done</Button>
              </>
            ) : (
              <Button disabled={busy || !name.trim() || !email.includes('@')} onClick={create}>
                {busy ? 'Creating...' : 'Create the login'}
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}

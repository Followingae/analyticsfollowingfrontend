'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { SuperadminLayout } from '@/components/layouts/SuperadminLayout';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { Search, Building2, TrendingUp, AlertCircle, RefreshCw, LayoutGrid, Table2 } from 'lucide-react';
import { clientApi, type AccountType, type Client } from '@/services/clientManagementApi';
import { ClientsHubHeader } from '@/components/console/ClientsHubHeader';
import { Aed, CARD, RowMenu, StatusChip } from '@/components/console/primitives';
import { AccountTypeChip } from '@/components/console/AccountType';

type Filter = 'all' | AccountType;

const FILTERS: Array<{ key: Filter; label: string }> = [
  { key: 'all', label: 'Everyone' },
  { key: 'managed', label: 'Managed' },
  { key: 'partner_trial', label: 'Partner trial' },
  { key: 'self_serve', label: 'Self-serve' },
];

const day = (iso?: string | null) =>
  iso ? new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : null;

/** Signup names a team "Sara's Team" when no company was given. The person reads better. */
const displayName = (c: Client) =>
  c.account_type === 'self_serve' && c.owner_name && c.company_name.endsWith("'s Team") ? c.owner_name : c.company_name;

export default function ClientsPage() {
  const router = useRouter();
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [industry, setIndustry] = useState<string>('all');
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>('all');
  /**
   * A book of twenty clients is a list, not a wall.
   *
   * The grid gave every client a card the size of a small poster with three big figures on
   * it, so finding one name meant scrolling three screens. A table puts the same facts in
   * columns that line up down the page. The cards are kept, because the logos are how some
   * people recognise a client, and they are one click away.
   */
  const [view, setView] = useState<'table' | 'cards'>('table');

  const fetchClients = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await clientApi.list({
        search: search || undefined,
        industry: industry && industry !== 'all' ? industry : undefined,
        scope: 'accounts',
        limit: 200,
      });
      setClients(res.data || []);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClients();
  }, [industry]);

  useEffect(() => {
    const timeout = setTimeout(fetchClients, 300);
    return () => clearTimeout(timeout);
  }, [search]);

  /**
   * A budget we were never told is a dash, not a zero.
   *
   * This read `if (!amount) return 'AED 0'`, which catches null and undefined alongside a
   * genuine zero — so a client whose budget the list endpoint did not carry read as a
   * client who has never spent anything. It also spelled that case "AED 0" in Latin while
   * every real figure used the dirham mark, so the absent case was formatted differently
   * as well as meaning something different. Absent returns null and the caller renders an
   * em dash; a real zero formats like any other number.
   */
  const formatAED = (amount: number | null | undefined) => {
    if (amount == null) return null;
    return Number(amount).toLocaleString('en-AE', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((w) => w[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const shown = filter === 'all' ? clients : clients.filter((c) => c.account_type === filter);
  /* Trials and self-serve accounts raise a different question from a client we run: are they
     using it, have they paid, has anyone reached them. So those two swap the columns. */
  const chasing = filter === 'self_serve' || filter === 'partner_trial';

  return (
    <SuperadminLayout>
    <div className="flex-1 space-y-ds-5">
      {/* Header — shared with Prospects, Proposals and Sourcing */}
      <ClientsHubHeader
        showStats
        action={
          <RowMenu items={[{ label: 'Refresh', onSelect: fetchClients }]} />
        }
      />

      {/* Who opened the account */}
      <div className="overflow-x-auto pb-1">
        <ToggleGroup type="single" size="sm" variant="outline" value={filter} aria-label="Type of account"
                     className="w-max"
                     onValueChange={(v: string) => { if (v) setFilter(v as Filter); }}>
          {FILTERS.map((f) => (
            <ToggleGroupItem key={f.key} value={f.key} className="flex-none gap-2 whitespace-nowrap px-4">
              {f.label}
              {!loading && !error && (
                <span className="tabular-nums text-muted-foreground">
                  {f.key === 'all' ? clients.length : clients.filter((c) => c.account_type === f.key).length}
                </span>
              )}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-ds-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search clients"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={industry} onValueChange={setIndustry}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Any industry" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Any industry</SelectItem>
            <SelectItem value="Food & Beverage">Food & Beverage</SelectItem>
            <SelectItem value="Fashion">Fashion</SelectItem>
            <SelectItem value="Technology">Technology</SelectItem>
            <SelectItem value="Entertainment">Entertainment</SelectItem>
            <SelectItem value="Beauty">Beauty</SelectItem>
            <SelectItem value="Sports">Sports</SelectItem>
            <SelectItem value="Real Estate">Real Estate</SelectItem>
            <SelectItem value="Automotive">Automotive</SelectItem>
            <SelectItem value="Travel">Travel</SelectItem>
            <SelectItem value="Finance">Finance</SelectItem>
          </SelectContent>
        </Select>
        <ToggleGroup type="single" size="sm" variant="outline" value={view}
                     className="ml-auto"
                     onValueChange={(v: string) => { if (v) setView(v as 'table' | 'cards'); }}>
          <ToggleGroupItem value="table" aria-label="As a table"><Table2 className="h-4 w-4" /></ToggleGroupItem>
          <ToggleGroupItem value="cards" aria-label="As cards"><LayoutGrid className="h-4 w-4" /></ToggleGroupItem>
        </ToggleGroup>
      </div>

      {/* A failed read is not an empty agency.
          The banner used to sit ABOVE the grid, and the grid still rendered — with
          `clients` at [] it drew "No clients found. Clients appear here when you create
          brand user accounts", which told an agency with a full book that it had none, and
          then explained how to get started. The error now replaces everything below it, so
          the only claim on screen is the one we can stand behind. */}
      {error ? (
        <div className="space-y-ds-3">
          <div className="flex items-center gap-ds-2 rounded-ds-lg border border-destructive/50 bg-destructive/10 p-ds-4 text-destructive">
            <AlertCircle className="h-4 w-4 flex-none" />
            <span>{error}. Not an empty book.</span>
          </div>
          <Button variant="outline" size="sm" onClick={fetchClients}>Try again</Button>
        </div>
      ) : loading ? (
        <div className="grid grid-cols-1 gap-ds-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className={`${CARD} bg-[var(--tone-neutral-wash)] p-ds-4`}>
              <div className="flex items-center gap-ds-3">
                <Skeleton className="h-14 w-14 rounded-full" />
                <div className="space-y-ds-2">
                  <Skeleton className="h-4 w-[120px] rounded-ds-sm" />
                  <Skeleton className="h-3 w-[80px] rounded-ds-sm" />
                </div>
              </div>
              <div className="mt-ds-4 space-y-ds-2">
                <Skeleton className="h-3 w-full rounded-ds-sm" />
                <Skeleton className="h-3 w-2/3 rounded-ds-sm" />
              </div>
            </div>
          ))}
        </div>
      ) : shown.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-ds-2 py-ds-6 text-center">
          <Building2 className="h-12 w-12 text-muted-foreground/50" />
          <h3 className="text-ds-subheading">
            {search || industry !== 'all' || filter !== 'all' ? 'No client matches that' : 'No clients yet'}
          </h3>
          <p className="text-ds-body-sm text-muted-foreground">Brands we are still talking to are on Brands.</p>
        </div>
      ) : view === 'table' ? (
        /* The same facts the cards carry, in columns that line up down the page. "Total"
           campaigns leaves the primary view: the record itself holds the history, and what
           an account manager is scanning for is who is live, who owes money and who has a
           quote sitting with them. */
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Client</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Last login</TableHead>
                {chasing ? (
                  <>
                    <TableHead>Joined</TableHead>
                    <TableHead className="text-right">Live</TableHead>
                    {filter === 'self_serve' && <TableHead>Paid</TableHead>}
                    <TableHead>Last contact from us</TableHead>
                  </>
                ) : (
                  <>
                    <TableHead className="text-right">Live</TableHead>
                    <TableHead className="text-right">Budget</TableHead>
                    <TableHead>Unpaid</TableHead>
                    <TableHead>Quotes out</TableHead>
                  </>
                )}
              </TableRow>
            </TableHeader>
            <TableBody>
              {shown.map((client) => (
                <TableRow
                  key={client.id}
                  className="cursor-pointer"
                  onClick={() => router.push(`/work/clients/${client.id}`)}
                >
                  <TableCell>
                    <span className="flex items-center gap-ds-3">
                      <Avatar className="h-8 w-8">
                        <AvatarImage src={client.logo_url || undefined} alt={client.company_name} />
                        <AvatarFallback className="bg-primary/10 text-primary text-[11px] font-semibold">
                          {getInitials(displayName(client))}
                        </AvatarFallback>
                      </Avatar>
                      <span className="min-w-0">
                        <span className="block truncate font-medium">{displayName(client)}</span>
                        {(chasing ? client.owner_email : client.owner_name) && (
                          <span className="block truncate text-ds-caption text-muted-foreground">
                            {chasing || displayName(client) === client.owner_name ? client.owner_email : client.owner_name}
                          </span>
                        )}
                      </span>
                    </span>
                  </TableCell>
                  <TableCell><AccountTypeChip type={client.account_type} /></TableCell>
                  <TableCell className="whitespace-nowrap">
                    {day(client.last_login_at) ?? <span className="text-muted-foreground">Never</span>}
                  </TableCell>
                  {chasing && (
                    <TableCell className="whitespace-nowrap text-muted-foreground">{day(client.created_at)}</TableCell>
                  )}
                  <TableCell className="text-right tabular-nums">
                    {client.active_campaigns ?? '—'}
                  </TableCell>
                  {chasing ? (
                    <>
                      {filter === 'self_serve' && (
                        <TableCell>
                          {client.has_paid
                            ? <StatusChip tone="good">Paid</StatusChip>
                            : <span className="text-muted-foreground">Not yet</span>}
                        </TableCell>
                      )}
                      <TableCell className="whitespace-nowrap">
                        {day(client.last_followup_at) ?? <span className="text-muted-foreground">None on record</span>}
                      </TableCell>
                    </>
                  ) : (
                    <>
                  <TableCell className="text-right tabular-nums">
                    {formatAED(client.total_budget) === null
                      ? '—'
                      : <Aed>{formatAED(client.total_budget)}</Aed>}
                  </TableCell>
                  <TableCell>
                    {client.unpaid_campaigns > 0
                      ? <StatusChip tone="bad">{client.unpaid_campaigns} unpaid</StatusChip>
                      : <span className="text-muted-foreground">–</span>}
                  </TableCell>
                  <TableCell>
                    {client.pending_proposals > 0
                      ? <StatusChip tone="warn">{client.pending_proposals} out</StatusChip>
                      : <span className="text-muted-foreground">–</span>}
                  </TableCell>
                    </>
                  )}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-ds-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {shown.map((client) => (
            /* One card per client is the right number of boxes: each is a genuinely
               different subject. What was wrong was the boxes inside it — Active and Total
               each sat in its own tinted, rounded, padded panel, so two small numbers on a
               card that already had an edge were wrapped in two more. They are plain
               figures now, separated by the gap, which is the only thing those panels were
               communicating. The numbers grow into the padding the panels were using. */
            <button
              key={client.id}
              type="button"
              className={`${CARD} group cursor-pointer bg-[var(--tone-neutral-wash)] p-ds-4 text-left transition-shadow
                          hover:shadow-[0_2px_4px_rgba(16,20,12,0.05),0_18px_36px_-18px_rgba(16,20,12,0.24)]
                          focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2`}
              onClick={() => router.push(`/work/clients/${client.id}`)}
            >
              {/* Client Header */}
              <div className="flex items-center gap-ds-3">
                <Avatar className="h-14 w-14 border-2 border-border">
                  <AvatarImage src={client.logo_url || undefined} alt={client.company_name} />
                  <AvatarFallback className="bg-primary/10 text-primary font-semibold">
                    {getInitials(displayName(client))}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <h3 className="truncate font-semibold group-hover:text-primary transition-colors">
                    {displayName(client)}
                  </h3>
                  {client.owner_name && displayName(client) !== client.owner_name && (
                    <p className="text-ds-caption text-muted-foreground truncate">
                      {client.owner_name}
                    </p>
                  )}
                  <p className="text-ds-caption text-muted-foreground/70 truncate">
                    {client.industry || client.subscription_tier}
                  </p>
                </div>
              </div>

              {/* Campaigns and budget: three figures in a row, grouped by space */}
              <div className="mt-ds-4 flex flex-wrap gap-x-ds-5 gap-y-ds-3">
                <div>
                  <p className="text-ds-caption font-medium text-muted-foreground">Live</p>
                  <p className="mt-ds-1 text-[26px] font-semibold leading-none tracking-[-0.02em] tabular-nums">
                    {client.active_campaigns ?? '—'}
                  </p>
                </div>
                <div>
                  <p className="text-ds-caption font-medium text-muted-foreground">Campaigns</p>
                  <p className="mt-ds-1 text-[26px] font-semibold leading-none tracking-[-0.02em] tabular-nums">
                    {client.total_campaigns ?? '—'}
                  </p>
                </div>
                <div>
                  <p className="text-ds-caption font-medium text-muted-foreground">Budget</p>
                  <p className="mt-ds-1 text-[26px] font-semibold leading-none tracking-[-0.02em] tabular-nums">
                    {/* The dirham mark is dropped from an absent figure rather than left
                        sitting beside a dash. */}
                    {formatAED(client.total_budget) === null
                      ? '—'
                      : <Aed>{formatAED(client.total_budget)}</Aed>}
                  </p>
                </div>
              </div>

              {/* Badges */}
              <div className="mt-ds-3 flex flex-wrap gap-ds-1">
                <AccountTypeChip type={client.account_type} />
                {client.pending_proposals > 0 && (
                  <StatusChip tone="warn">{client.pending_proposals} pending</StatusChip>
                )}
                {client.unpaid_campaigns > 0 && (
                  <StatusChip tone="bad">{client.unpaid_campaigns} unpaid</StatusChip>
                )}
                {client.active_campaigns > 0 && client.unpaid_campaigns === 0 && client.pending_proposals === 0 && (
                  <StatusChip tone="good">Active</StatusChip>
                )}
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
    </SuperadminLayout>
  );
}

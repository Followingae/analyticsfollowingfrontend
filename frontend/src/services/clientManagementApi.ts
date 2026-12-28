/**
 * Client Management API Service
 * Team = Client: each team with brand users is a client entity.
 */
import { API_CONFIG } from '@/config/api';
import { fetchWithAuth } from '@/utils/apiInterceptor';

const BASE = `${API_CONFIG.BASE_URL}/api/v1/admin/clients`;

async function authFetch(url: string, options: RequestInit = {}) {
  // Only add Content-Type for requests with a body (POST/PUT/PATCH)
  const method = (options.method || 'GET').toUpperCase();
  const needsContentType = ['POST', 'PUT', 'PATCH'].includes(method);

  const res = await fetchWithAuth(url, {
    ...options,
    headers: {
      ...(needsContentType ? { 'Content-Type': 'application/json' } : {}),
      ...options.headers,
    },
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail || `API error: ${res.status}`);
  }
  return res.json();
}

export type AccountType = 'managed' | 'partner_trial' | 'self_serve' | 'prospect';

export interface Client {
  id: string;
  name: string;
  company_name: string;
  owner_name: string | null;
  owner_email: string | null;
  logo_url: string | null;
  industry: string | null;
  primary_contact_name: string | null;
  primary_contact_email: string | null;
  subscription_tier: string;
  subscription_status: string;
  notes: string | null;
  created_at: string;
  total_campaigns: number;
  active_campaigns: number;
  total_budget: number;
  total_spent: number;
  unpaid_campaigns: number;
  pending_proposals: number;
  /** 'client' once they are paying, invoiced or working with us; 'lead' before that. */
  relationship?: 'client' | 'lead';
  /** Who opened the account: us, a partner programme, or the brand itself. */
  account_type?: AccountType;
  last_login_at?: string | null;
  has_paid?: boolean;
  /** The last time we reached them that is on record: a logged touch, a marketing email, a partner call. */
  last_followup_at?: string | null;
  account_manager_id: string | null;
  account_manager_name: string | null;
}

export interface StaffUser {
  id: string;
  full_name: string | null;
  email: string;
  staff_role: string;
}

export interface ScopeCampaign {
  id: string;
  name: string;
  campaign_type: string;
  status: string;
  budget: number | null;
  spent: number | null;
  payment_status: string;
  closure_date: string | null;
  client_feedback: string | null;
  boosting_rights_notes: string | null;
  report_status: string;
  start_date: string | null;
  end_date: string | null;
  created_at: string;
  brand_name: string;
  total_creators: number;
  carried_forward_count: number;
  total_posts: number;
}

export interface FinanceSummary {
  total_campaigns: number;
  total_budget: number;
  total_spent: number;
  paid_campaigns: number;
  partial_campaigns: number;
  unpaid_campaigns: number;
  outstanding_amount: number;
  carry_forward_value_cents: number;
}

export const clientApi = {
  /**
   * The client book by default. Pass scope 'all' to get the leads as well, each row
   * carrying `relationship`: a brand we are only talking to has no account yet, so it is
   * not a client, but it is exactly the thing you pick when you start sourcing for it or
   * hand a colleague access to it.
   */
  list: (params?: { search?: string; industry?: string; scope?: 'clients' | 'accounts' | 'all';
                    limit?: number; offset?: number }) => {
    const qs = new URLSearchParams();
    if (params?.search) qs.set('search', params.search);
    if (params?.industry) qs.set('industry', params.industry);
    if (params?.scope) qs.set('scope', params.scope);
    if (params?.limit) qs.set('limit', String(params.limit));
    if (params?.offset) qs.set('offset', String(params.offset));
    return authFetch(`${BASE}?${qs.toString()}`);
  },

  getDetail: (teamId: string) => authFetch(`${BASE}/${teamId}`),

  getScope: (teamId: string, year?: number) => {
    const qs = year ? `?year=${year}` : '';
    return authFetch(`${BASE}/${teamId}/scope${qs}`);
  },

  getCampaigns: (teamId: string, params?: { campaign_type?: string; status?: string }) => {
    const qs = new URLSearchParams();
    if (params?.campaign_type) qs.set('campaign_type', params.campaign_type);
    if (params?.status) qs.set('status', params.status);
    return authFetch(`${BASE}/${teamId}/campaigns?${qs.toString()}`);
  },

  getEvents: (teamId: string) => authFetch(`${BASE}/${teamId}/events`),

  getProposals: (teamId: string) => authFetch(`${BASE}/${teamId}/proposals`),

  // Download a per-campaign report (.xlsx) — authed blob download.
  downloadCampaignReport: async (teamId: string, campaignId: string, name?: string) => {
    const res = await fetchWithAuth(`${BASE}/${teamId}/campaigns/${campaignId}/report`);
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: res.statusText }));
      throw new Error(err.detail || 'Report download failed');
    }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(name || 'campaign').replace(/\s+/g, '_')}_report.xlsx`;
    document.body.appendChild(a); a.click(); a.remove();
    URL.revokeObjectURL(url);
  },

  /**
   * The scope, as a spreadsheet.
   *
   * The record used to open this URL in a new tab. It read a token into a variable first and
   * then never used it, so the tab arrived unauthenticated and the download 401'd. Same
   * shape as the campaign report below: fetch it with the session we already have, then hand
   * the browser a blob.
   */
  downloadScope: async (teamId: string, year?: string, name?: string) => {
    const qs = year && year !== 'all' ? `?year=${encodeURIComponent(year)}` : '';
    const res = await fetchWithAuth(`${BASE}/${teamId}/export${qs}`);
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: res.statusText }));
      throw new Error(err.detail || 'The scope could not be downloaded');
    }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(name || 'client').replace(/\s+/g, '_')}_scope${year && year !== 'all' ? `_${year}` : ''}.xlsx`;
    document.body.appendChild(a); a.click(); a.remove();
    URL.revokeObjectURL(url);
  },

  getUgc: (teamId: string) => authFetch(`${BASE}/${teamId}/ugc`),

  getFinance: (teamId: string) => authFetch(`${BASE}/${teamId}/finance`),

  getActivity: (teamId: string, limit?: number) => {
    const qs = limit ? `?limit=${limit}` : '';
    return authFetch(`${BASE}/${teamId}/activity${qs}`);
  },

  update: (teamId: string, data: Partial<{
    logo_url: string;
    industry: string;
    primary_contact_name: string;
    primary_contact_email: string;
    notes: string;
    account_manager_id: string | null;
  }>) => authFetch(`${BASE}/${teamId}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  }),

  // Internal agency staff (users with a staff_role) for assignment dropdowns.
  listStaff: (staffRole?: string) =>
    authFetch(`${BASE}/staff${staffRole ? `?staff_role=${encodeURIComponent(staffRole)}` : ''}`),

  // Multipart logo upload — must NOT set a JSON Content-Type (browser sets the
  // multipart boundary), so this bypasses the authFetch JSON wrapper.
  uploadLogo: async (teamId: string, file: File) => {
    const form = new FormData();
    form.append('logo', file);
    const res = await fetchWithAuth(`${BASE}/${teamId}/logo`, {
      method: 'POST',
      body: form,
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: res.statusText }));
      throw new Error(err.detail || `API error: ${res.status}`);
    }
    return res.json();
  },

  updateScope: (teamId: string, campaignId: string, data: {
    payment_status?: string;
    closure_date?: string;
    client_feedback?: string;
    boosting_rights_notes?: string;
    report_status?: string;
    status?: string;
  }) => authFetch(`${BASE}/${teamId}/scope/${campaignId}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  }),

  getExportUrl: (teamId: string, year?: number) => {
    const base = `${BASE}/${teamId}/export`;
    return year ? `${base}?year=${year}` : base;
  },

  // --- Account access / onboarding email ---
  previewAccountEmail: (teamId: string, overrides: Partial<AccountEmailFields> = {}) =>
    authFetch(`${BASE}/${teamId}/account-email/preview`, {
      method: 'POST',
      body: JSON.stringify(overrides),
    }) as Promise<{ success: boolean; data: { html: string; to: string; default_cc: string[]; fields: AccountEmailFields } }>,

  sendAccountEmail: (teamId: string, payload: Partial<AccountEmailFields> & { cc?: string[]; bcc?: string[] }) =>
    authFetch(`${BASE}/${teamId}/account-email/send`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }) as Promise<{ success: boolean; message: string; data: { to: string; cc: string[] } }>,

  // --- Campaign briefing email (how to run what's live) ---
  briefingCampaigns: (teamId: string) =>
    authFetch(`${BASE}/${teamId}/campaign-briefing/campaigns`) as Promise<{
      success: boolean;
      data: { campaigns: Array<{ id: string; name: string; campaign_type: string; fulfilment_mode: string | null; venue_name: string | null; share_url: string }> };
    }>,

  previewCampaignBriefing: (teamId: string, payload: CampaignBriefingPayload) =>
    authFetch(`${BASE}/${teamId}/campaign-briefing/preview`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }) as Promise<{ success: boolean; data: { html: string; to: string; default_cc: string[]; subject: string; campaign_count: number } }>,

  sendCampaignBriefing: (teamId: string, payload: CampaignBriefingPayload & { cc?: string[]; bcc?: string[] }) =>
    authFetch(`${BASE}/${teamId}/campaign-briefing/send`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }) as Promise<{ success: boolean; message: string; data: { to: string; cc: string[]; campaign_count: number } }>,

  // --- Campaign update email ("your campaign has moved") ---
  updatableCampaigns: (teamId: string) =>
    authFetch(`${BASE}/${teamId}/campaign-update/campaigns`) as Promise<{
      success: boolean;
      data: { campaigns: Array<{
        campaign_id: string; campaign_name: string; hero_image_url: string | null;
        headline: string; sub: string; highlights: string[]; has_news: boolean;
        last_update_email_at: string | null; creators: number; live: number;
      }> };
    }>,

  previewCampaignUpdate: (teamId: string, payload: CampaignUpdatePayload) =>
    authFetch(`${BASE}/${teamId}/campaign-update/preview`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }) as Promise<{ success: boolean; data: { html: string; to: string; subject: string; default_cc: string[] } }>,

  sendCampaignUpdate: (teamId: string, payload: CampaignUpdatePayload & { cc?: string[]; bcc?: string[] }) =>
    authFetch(`${BASE}/${teamId}/campaign-update/send`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }) as Promise<{ success: boolean; message: string; data: { to: string; campaign_id: string } }>,

  // --- "Your report is ready" email ---
  // Only campaigns with something RELEASED come back: the backend refuses to send
  // otherwise, so the list and the refusal agree.
  reportableCampaigns: (teamId: string) =>
    authFetch(`${BASE}/${teamId}/report-ready/campaigns`) as Promise<{
      success: boolean;
      data: { campaigns: Array<{
        campaign_id: string; campaign_name: string; hero_image_url: string | null;
        totals: {
          posts: number | null; creators: number | null; plays: number | null;
          engagement: number | null; engagement_rate_by_plays: number | null;
          engagement_rate_by_followers: number | null;
        };
      }> };
    }>,

  previewReportReady: (teamId: string, payload: ReportReadyPayload) =>
    authFetch(`${BASE}/${teamId}/report-ready/preview`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }) as Promise<{ success: boolean; data: {
      html: string; to: string; subject: string; default_cc: string[];
      pending_posting: number;
    } }>,

  sendReportReady: (teamId: string, payload: ReportReadyPayload & { cc?: string[]; bcc?: string[] }) =>
    authFetch(`${BASE}/${teamId}/report-ready/send`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }) as Promise<{ success: boolean; message: string; data: { to: string } }>,

  resetPassword: (teamId: string, password?: string) =>
    authFetch(`${BASE}/${teamId}/reset-password`, {
      method: 'POST',
      body: JSON.stringify(password ? { password } : {}),
    }) as Promise<{ success: boolean; data: { password: string; email: string }; message: string }>,
};

/** The wording is prefilled server-side from the campaign's real state; the caller may
 *  override any of it before sending, and nothing sends by itself. */
export interface ReportReadyPayload {
  campaign_id: string;
  recipient_name?: string;
  subject?: string;
  note?: string;
  to?: string;
}

export interface CampaignUpdatePayload {
  campaign_id: string;
  recipient_name?: string;
  headline?: string;
  sub?: string;
  highlights?: string[];
  subject?: string;
  to?: string;
  view_url?: string;
  cta_label?: string;
}

export interface AccountEmailFields {
  recipient_name: string;
  email: string;
  password: string;
  login_url: string;
  cta_label: string;
  show_security_note: boolean;
  subject: string;
}

/** The briefing body is assembled server-side from the client's live campaigns —
 *  the caller only chooses which of them to include. */
export interface CampaignBriefingPayload {
  recipient_name?: string;
  email?: string;
  subject?: string;
  campaign_ids?: string[];
  cover_url?: string;
}

// Unified campaigns API for brand users
const CAMPAIGNS_BASE = `${API_CONFIG.BASE_URL}/api/v1/campaigns`;

export const unifiedCampaignApi = {
  list: (params?: {
    campaign_type?: string;
    status?: string;
    search?: string;
    year?: number;
    limit?: number;
    offset?: number;
  }) => {
    const qs = new URLSearchParams();
    if (params?.campaign_type) qs.set('campaign_type', params.campaign_type);
    if (params?.status) qs.set('status', params.status);
    if (params?.search) qs.set('search', params.search);
    if (params?.year) qs.set('year', String(params.year));
    if (params?.limit) qs.set('limit', String(params.limit));
    if (params?.offset) qs.set('offset', String(params.offset));
    return authFetch(`${CAMPAIGNS_BASE}/unified?${qs.toString()}`);
  },

  getScope: (year?: number) => {
    const qs = year ? `?year=${year}` : '';
    return authFetch(`${CAMPAIGNS_BASE}/scope${qs}`);
  },

  getUgcBudgetSummary: (campaignId: string) =>
    authFetch(`${CAMPAIGNS_BASE}/${campaignId}/ugc/budget-summary`),
};

// Carry-forward API
export const carryForwardApi = {
  carryForward: (campaignId: string, creatorId: string, data: {
    target_campaign_id: string;
    reason?: string;
    value_aed_cents?: number;
  }) => authFetch(`${CAMPAIGNS_BASE}/${campaignId}/creators/${creatorId}/carry-forward`, {
    method: 'POST',
    body: JSON.stringify(data),
  }),

  getCarryForwards: (campaignId: string) =>
    authFetch(`${CAMPAIGNS_BASE}/${campaignId}/carry-forwards`),
};

import type { Metadata } from "next"
import { API_CONFIG } from "@/config/api"

/**
 * Link preview for a shared report (WhatsApp, iMessage, LinkedIn, Slack).
 * The page itself is a client component, so the tags have to come from here.
 * A report with its own artwork (report_layout.hero.share, 1200x630) shows it.
 */
export async function generateMetadata({ params }: { params: Promise<{ token: string }> }): Promise<Metadata> {
  const { token } = await params
  const fallback: Metadata = { title: "Campaign report | Following", description: "Campaign results by Following." }
  try {
    const res = await fetch(`${API_CONFIG.BASE_URL}/api/v1/public/campaign-reports/${encodeURIComponent(token)}`, {
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(6000),
    })
    if (!res.ok) return fallback
    const body = await res.json()
    const report = body?.data ?? body
    const name: string | undefined = report?.campaign?.name
    if (!name) return fallback

    const year = report.year
    const title = year ? `Following x ${report.campaign.brand_name ?? name}: ${year.year} in review` : `${name} | Following`
    const description = year
      ? `${year.creators} creators. ${year.chapters.length} campaigns. Watch every video and see the results.`
      : "Campaign results by Following."
    const image: string | undefined = year?.hero?.share
    const images = image ? [{ url: image, width: 1200, height: 630, alt: title, type: "image/jpeg" }] : undefined
    return {
      title,
      description,
      openGraph: { title, description, type: "website", siteName: "Following", url: `https://platform.following.ae/r/${token}`, images },
      twitter: { card: image ? "summary_large_image" : "summary", title, description, images: image ? [image] : undefined },
    }
  } catch {
    return fallback
  }
}

export default function ReportLayout({ children }: { children: React.ReactNode }) {
  return children
}

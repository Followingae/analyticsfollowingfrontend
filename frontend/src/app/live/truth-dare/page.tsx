import type { Metadata } from "next"
import { Bricolage_Grotesque, JetBrains_Mono } from "next/font/google"
import LiveBoard from "./LiveBoard"

const display = Bricolage_Grotesque({ subsets: ["latin"], weight: ["600", "800"], variable: "--lv-display" })
const mono = JetBrains_Mono({ subsets: ["latin"], weight: ["500", "600"], variable: "--lv-mono" })

export const metadata: Metadata = {
  title: "Truth & Dare Night · Live casting",
  description: "ScoutAI is casting creators for Truth & Dare Night in Abu Dhabi, live.",
  robots: { index: false, follow: false },
}

export default function Page() {
  return <LiveBoard fontClass={`${display.variable} ${mono.variable}`} />
}

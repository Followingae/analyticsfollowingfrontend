'use client'

/**
 * Client-only entry for the MetalForge pieces (next/dynamic, ssr:false). Import from here,
 * never from ./Ix or ./Shaders directly, so no custom element is rendered on the server.
 */
import type { ComponentProps } from 'react'
import dynamic from 'next/dynamic'
import type * as IxT from './Ix'
import type * as ShT from './Shaders'

const ix = () => import('./Ix')
const sh = () => import('./Shaders')

export const ActionButton = dynamic<ComponentProps<typeof IxT.ActionButton>>(() => ix().then((m) => m.ActionButton), { ssr: false })
export const StatusPill = dynamic<ComponentProps<typeof IxT.StatusPill>>(() => ix().then((m) => m.StatusPill), { ssr: false })
export const Segmented = dynamic<ComponentProps<typeof IxT.Segmented>>(() => ix().then((m) => m.Segmented), { ssr: false })
export const SwitchRow = dynamic<ComponentProps<typeof IxT.SwitchRow>>(() => ix().then((m) => m.SwitchRow), { ssr: false })
export const CopyButton = dynamic<ComponentProps<typeof IxT.CopyButton>>(() => ix().then((m) => m.CopyButton), { ssr: false })
export const ToggleSave = dynamic<ComponentProps<typeof IxT.ToggleSave>>(() => ix().then((m) => m.ToggleSave), { ssr: false })
export const HoldToConfirm = dynamic<ComponentProps<typeof IxT.HoldToConfirm>>(() => ix().then((m) => m.HoldToConfirm), { ssr: false })
export const ProgressButton = dynamic<ComponentProps<typeof IxT.ProgressButton>>(() => ix().then((m) => m.ProgressButton), { ssr: false })
export const SelectMenu = dynamic<ComponentProps<typeof IxT.SelectMenu>>(() => ix().then((m) => m.SelectMenu), { ssr: false })
export const QuantityStepper = dynamic<ComponentProps<typeof IxT.QuantityStepper>>(() => ix().then((m) => m.QuantityStepper), { ssr: false })
export const TabBar = dynamic<ComponentProps<typeof IxT.TabBar>>(() => ix().then((m) => m.TabBar), { ssr: false })
export const PopoverMenu = dynamic<ComponentProps<typeof IxT.PopoverMenu>>(() => ix().then((m) => m.PopoverMenu), { ssr: false })
export const Toast = dynamic<ComponentProps<typeof IxT.Toast>>(() => ix().then((m) => m.Toast), { ssr: false })
export const Accordion = dynamic<ComponentProps<typeof IxT.Accordion>>(() => ix().then((m) => m.Accordion), { ssr: false })

export const AuroraBorder = dynamic<ComponentProps<typeof ShT.AuroraBorder>>(() => sh().then((m) => m.AuroraBorder), { ssr: false })
export const RidgeCard = dynamic<ComponentProps<typeof ShT.RidgeCard>>(() => sh().then((m) => m.RidgeCard), { ssr: false })
export const DarkroomCard = dynamic<ComponentProps<typeof ShT.DarkroomCard>>(() => sh().then((m) => m.DarkroomCard), { ssr: false })
export const CardCarousel = dynamic<ComponentProps<typeof ShT.CardCarousel>>(() => sh().then((m) => m.CardCarousel), { ssr: false })
export const BoosterPack = dynamic<ComponentProps<typeof ShT.BoosterPack>>(() => sh().then((m) => m.BoosterPack), { ssr: false })
export const PaperEnvelope = dynamic<ComponentProps<typeof ShT.PaperEnvelope>>(() => sh().then((m) => m.PaperEnvelope), { ssr: false })
export const StampPage = dynamic<ComponentProps<typeof ShT.StampPage>>(() => sh().then((m) => m.StampPage), { ssr: false })
export const AgentWaypoints = dynamic<ComponentProps<typeof ShT.AgentWaypoints>>(() => sh().then((m) => m.AgentWaypoints), { ssr: false })

export type { PillState } from './Ix'
export type { WaypointsApi } from './Shaders'
export { ssToast } from './toast'
export { AiBadge } from './AiBadge'

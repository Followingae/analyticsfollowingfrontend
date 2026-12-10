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
const off = { ssr: false } as const

export const ActionButton = dynamic<ComponentProps<typeof IxT.ActionButton>>(() => ix().then((m) => m.ActionButton), off)
export const StatusPill = dynamic<ComponentProps<typeof IxT.StatusPill>>(() => ix().then((m) => m.StatusPill), off)
export const Segmented = dynamic<ComponentProps<typeof IxT.Segmented>>(() => ix().then((m) => m.Segmented), off)
export const SwitchRow = dynamic<ComponentProps<typeof IxT.SwitchRow>>(() => ix().then((m) => m.SwitchRow), off)
export const CopyButton = dynamic<ComponentProps<typeof IxT.CopyButton>>(() => ix().then((m) => m.CopyButton), off)
export const ToggleSave = dynamic<ComponentProps<typeof IxT.ToggleSave>>(() => ix().then((m) => m.ToggleSave), off)
export const HoldToConfirm = dynamic<ComponentProps<typeof IxT.HoldToConfirm>>(() => ix().then((m) => m.HoldToConfirm), off)
export const ProgressButton = dynamic<ComponentProps<typeof IxT.ProgressButton>>(() => ix().then((m) => m.ProgressButton), off)
export const SelectMenu = dynamic<ComponentProps<typeof IxT.SelectMenu>>(() => ix().then((m) => m.SelectMenu), off)
export const QuantityStepper = dynamic<ComponentProps<typeof IxT.QuantityStepper>>(() => ix().then((m) => m.QuantityStepper), off)
export const TabBar = dynamic<ComponentProps<typeof IxT.TabBar>>(() => ix().then((m) => m.TabBar), off)
export const Toast = dynamic<ComponentProps<typeof IxT.Toast>>(() => ix().then((m) => m.Toast), off)

export const AuroraBorder = dynamic<ComponentProps<typeof ShT.AuroraBorder>>(() => sh().then((m) => m.AuroraBorder), off)
export const RidgeCard = dynamic<ComponentProps<typeof ShT.RidgeCard>>(() => sh().then((m) => m.RidgeCard), off)
export const DarkroomCard = dynamic<ComponentProps<typeof ShT.DarkroomCard>>(() => sh().then((m) => m.DarkroomCard), off)
export const CardCarousel = dynamic<ComponentProps<typeof ShT.CardCarousel>>(() => sh().then((m) => m.CardCarousel), off)
export const BoosterPack = dynamic<ComponentProps<typeof ShT.BoosterPack>>(() => sh().then((m) => m.BoosterPack), off)
export const PaperEnvelope = dynamic<ComponentProps<typeof ShT.PaperEnvelope>>(() => sh().then((m) => m.PaperEnvelope), off)
export const StampPage = dynamic<ComponentProps<typeof ShT.StampPage>>(() => sh().then((m) => m.StampPage), off)
export const AgentWaypoints = dynamic<ComponentProps<typeof ShT.AgentWaypoints>>(() => sh().then((m) => m.AgentWaypoints), off)

export type { PillState } from './Ix'
export type { WaypointsApi } from './Shaders'
export { ssToast } from './toast'

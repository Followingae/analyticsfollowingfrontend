import {
  AlarmClock, ArrowLeft, ArrowUpRight, BadgeCheck, Bell, Calendar, CalendarCheck, CalendarClock, CalendarPlus, CalendarX, ChartColumn, Check, CheckCheck, ChevronDown, ChevronLeft, ChevronRight, ChevronUp, ChevronsUpDown, CircleAlert,
  CircleCheck, CircleMinus, CirclePause, CircleQuestionMark, CircleX, ClipboardCheck, Clock, Ellipsis, Eye, File as FileIcon, FileCheck, FilePen, Flag, Hand, Image as ImageIcon, ImagePlay, Inbox, Info, Layers, Link as LinkIcon, Link2,
  Lock, MapPin, Maximize2, Megaphone, MessageCircle, MessageSquarePlus, Minus, Paperclip, Pause, PencilLine, Play, Plus, Radio, RotateCw, ScrollText, Search, Send, Settings2, ShieldCheck, Store, Trash2, TriangleAlert, Truck, Undo2, User,
  UserCheck, UserMinus, UserX, Users, Volume2, VolumeX, WifiOff, X,
  type LucideIcon,
} from 'lucide-react'
import type { IconKey } from './map'

/** What core, shared and the slots draw, and every glyph a client's verb or state can have. Loaded with the page that draws it; the rest is a chunk of its own. */
export const CORE = {
  alarmClock: AlarmClock, arrowLeft: ArrowLeft, arrowUpRight: ArrowUpRight, badgeCheck: BadgeCheck, bell: Bell, calendar: Calendar, calendarCheck: CalendarCheck, calendarClock: CalendarClock, calendarPlus: CalendarPlus,
  calendarX: CalendarX, chartColumn: ChartColumn, check: Check, checkCheck: CheckCheck, chevronDown: ChevronDown, chevronLeft: ChevronLeft, chevronRight: ChevronRight, chevronUp: ChevronUp, chevronsUpDown: ChevronsUpDown,
  circleAlert: CircleAlert, circleCheck: CircleCheck, circleMinus: CircleMinus, circlePause: CirclePause, circleQuestionMark: CircleQuestionMark, circleX: CircleX, clipboardCheck: ClipboardCheck, clock: Clock, ellipsis: Ellipsis, eye: Eye,
  file: FileIcon, fileCheck: FileCheck, filePen: FilePen, flag: Flag, hand: Hand, image: ImageIcon, imagePlay: ImagePlay, inbox: Inbox, info: Info, layers: Layers, link: LinkIcon, link2: Link2, lock: Lock, mapPin: MapPin,
  maximize2: Maximize2, megaphone: Megaphone, messageCircle: MessageCircle, messageSquarePlus: MessageSquarePlus, minus: Minus, paperclip: Paperclip, pause: Pause, pencilLine: PencilLine, play: Play, plus: Plus, radio: Radio,
  rotateCw: RotateCw, scrollText: ScrollText, search: Search, send: Send, settings2: Settings2, shieldCheck: ShieldCheck, store: Store, trash2: Trash2, triangleAlert: TriangleAlert, truck: Truck, undo2: Undo2, user: User,
  userCheck: UserCheck, userMinus: UserMinus, userX: UserX, users: Users, volume2: Volume2, volumeX: VolumeX, wifiOff: WifiOff, x: X,
} as const satisfies Readonly<Partial<Record<IconKey, LucideIcon>>>
export type CoreKey = keyof typeof CORE

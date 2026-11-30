import {
  Activity, Archive, Armchair, ArrowDown, ArrowDownLeft, ArrowDownUp, ArrowRight, ArrowUp, AtSign, Ban, Banknote, BellOff, BellRing, Bold, Book, BookOpen, Bookmark, Briefcase, Building2, CalendarCheck2, CalendarDays, Camera, Captions,
  ChartLine, Circle, CircleArrowOutUpRight, CircleDashed, CircleDot, CircleSlash, CircleUserRound, Clapperboard, ClipboardList, ClipboardPaste, Clock3, Coins, Command, Compass, ContactRound, Copy, CornerUpLeft, CreditCard, Database,
  Download, EllipsisVertical, ExternalLink, EyeOff, FileDown, FilePlus2, FilePenLine, FileSpreadsheet, FileText, Film, Flame, FolderInput, Forward, Gauge, Gift, Globe, GripVertical, HandCoins, HandHelping, Handshake, Hash, Headphones,
  Heart, History, Hourglass, House, IdCard, ImagePlus, ImageUp, Images, Keyboard, Languages, LayoutDashboard, LayoutGrid, List, ListChecks, ListFilter, ListPlus, Loader, LogIn, LogOut, Mail, Map as MapIcon, Menu, Merge,
  MessageCircleQuestionMark, MessageSquare, MessageSquareQuote, MessagesSquare, Mic, Minimize2, Monitor, MonitorPlay, Moon, Move, Newspaper, NotebookPen, Package, Palette, PanelLeft, PanelRight, Pen, PenLine, Pencil, Percent, Phone,
  PhoneOutgoing, Pill, Pin, PinOff, Power, Printer, QrCode, Quote, ReceiptText, RefreshCw, Repeat, Reply, Rocket, Ruler, Save, Scale, Scan, ScanEye, ScanSearch, Server, Settings, Share2, Shield, ShieldAlert, ShoppingBag, Signature,
  SkipBack, SkipForward, SlidersHorizontal, Smartphone, Smile, Sparkle, Sparkles, Split, Square, SquareCheck, SquareX, Star, StickyNote, Sun, Table2, Tablet, TabletSmartphone, Tag, Tags, Target, Text as TextIcon, ThumbsUp, Ticket, Timer,
  TrendingDown, TrendingUp, Trophy, Type as TypeIcon, Unlink, LockOpen, Upload, UserPlus, UserRound, UserRoundPlus, UsersRound, Utensils, Video, Wallet, Workflow, Wrench, ZoomIn, ZoomOut,
  type LucideIcon,
} from 'lucide-react'
import type { CoreKey } from './glyphs.core'
import type { IconKey } from './map'

/** Everything beyond the core set. A key without its glyph does not compile. Imported by glyph.tsx only, as a chunk of its own. */
export const REST: Readonly<Record<Exclude<IconKey, CoreKey>, LucideIcon>> = {
  activity: Activity, archive: Archive, armchair: Armchair, arrowDown: ArrowDown, arrowDownLeft: ArrowDownLeft, arrowDownUp: ArrowDownUp, arrowRight: ArrowRight, arrowUp: ArrowUp, atSign: AtSign, ban: Ban, banknote: Banknote,
  bellOff: BellOff, bellRing: BellRing, bold: Bold, book: Book, bookOpen: BookOpen, bookmark: Bookmark, briefcase: Briefcase, building2: Building2, calendarCheck2: CalendarCheck2, calendarDays: CalendarDays, camera: Camera,
  captions: Captions, chartLine: ChartLine, circle: Circle, circleArrowOutUpRight: CircleArrowOutUpRight, circleDashed: CircleDashed, circleDot: CircleDot, circleSlash: CircleSlash, circleUserRound: CircleUserRound,
  clapperboard: Clapperboard, clipboardList: ClipboardList, clipboardPaste: ClipboardPaste, clock3: Clock3, coins: Coins, command: Command, compass: Compass, contactRound: ContactRound, copy: Copy, cornerUpLeft: CornerUpLeft,
  creditCard: CreditCard, database: Database, download: Download, ellipsisVertical: EllipsisVertical, externalLink: ExternalLink, eyeOff: EyeOff, fileDown: FileDown, filePlus2: FilePlus2, fileSignature: FilePenLine,
  fileSpreadsheet: FileSpreadsheet, fileText: FileText, film: Film, flame: Flame, folderInput: FolderInput, forward: Forward, gauge: Gauge, gift: Gift, globe: Globe, gripVertical: GripVertical, handCoins: HandCoins,
  handHelping: HandHelping, handshake: Handshake, hash: Hash, headphones: Headphones, heart: Heart, history: History, hourglass: Hourglass, house: House, idCard: IdCard, imagePlus: ImagePlus, imageUp: ImageUp, images: Images,
  keyboard: Keyboard, languages: Languages, layoutDashboard: LayoutDashboard, layoutGrid: LayoutGrid, list: List, listChecks: ListChecks, listFilter: ListFilter, listPlus: ListPlus, loader: Loader, logIn: LogIn, logOut: LogOut, mail: Mail,
  map: MapIcon, menu: Menu, merge: Merge, messageCircleQuestion: MessageCircleQuestionMark, messageSquare: MessageSquare, messageSquareQuote: MessageSquareQuote, messagesSquare: MessagesSquare, mic: Mic, minimize2: Minimize2,
  monitor: Monitor, monitorPlay: MonitorPlay, moon: Moon, move: Move, newspaper: Newspaper, notebookPen: NotebookPen, package: Package, palette: Palette, panelLeft: PanelLeft, panelRight: PanelRight, pen: Pen, penLine: PenLine,
  pencil: Pencil, percent: Percent, phone: Phone, phoneOutgoing: PhoneOutgoing, pill: Pill, pin: Pin, pinOff: PinOff, power: Power, printer: Printer, qrCode: QrCode, quote: Quote, receiptText: ReceiptText, refreshCw: RefreshCw,
  repeat: Repeat, reply: Reply, rocket: Rocket, ruler: Ruler, save: Save, scale: Scale, scan: Scan, scanEye: ScanEye, scanSearch: ScanSearch, server: Server, settings: Settings, share2: Share2, shield: Shield, shieldAlert: ShieldAlert,
  shoppingBag: ShoppingBag, signature: Signature, skipBack: SkipBack, skipForward: SkipForward, slidersHorizontal: SlidersHorizontal, smartphone: Smartphone, smile: Smile, sparkle: Sparkle, sparkles: Sparkles, split: Split, square: Square,
  squareCheck: SquareCheck, squareX: SquareX, star: Star, stickyNote: StickyNote, sun: Sun, table2: Table2, tablet: Tablet, tabletSmartphone: TabletSmartphone, tag: Tag, tags: Tags, target: Target, text: TextIcon, thumbsUp: ThumbsUp,
  ticket: Ticket, timer: Timer, trendingDown: TrendingDown, trendingUp: TrendingUp, trophy: Trophy, type: TypeIcon, unlink: Unlink, unlock: LockOpen, upload: Upload, userPlus: UserPlus, userRound: UserRound, userRoundPlus: UserRoundPlus,
  usersRound: UsersRound, utensils: Utensils, video: Video, wallet: Wallet, workflow: Workflow, wrench: Wrench, zoomIn: ZoomIn, zoomOut: ZoomOut,
}

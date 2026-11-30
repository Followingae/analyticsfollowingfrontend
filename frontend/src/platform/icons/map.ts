/** Keys only, so a state map can name a glyph without importing React. Nothing else imports lucide. */
export const ICON_KEYS = [
  'activity', 'alarmClock', 'archive', 'armchair', 'arrowDown', 'arrowDownLeft', 'arrowDownUp', 'arrowLeft', 'arrowRight', 'arrowUp', 'arrowUpRight', 'atSign', 'badgeCheck', 'ban',
  'banknote', 'bell', 'bellOff', 'bellRing', 'bold', 'book', 'bookOpen', 'bookmark', 'briefcase', 'building2', 'calendar', 'calendarCheck', 'calendarCheck2', 'calendarClock',
  'calendarDays', 'calendarPlus', 'calendarX', 'camera', 'captions', 'chartColumn', 'chartLine', 'check', 'checkCheck', 'chevronDown', 'chevronLeft', 'chevronRight', 'chevronUp', 'chevronsUpDown',
  'circle', 'circleAlert', 'circleArrowOutUpRight', 'circleCheck', 'circleDashed', 'circleDot', 'circleMinus', 'circlePause', 'circleQuestionMark', 'circleSlash', 'circleUserRound', 'circleX', 'clapperboard', 'clipboardCheck',
  'clipboardList', 'clipboardPaste', 'clock', 'clock3', 'coins', 'command', 'compass', 'contactRound', 'copy', 'cornerUpLeft', 'creditCard', 'database', 'download', 'ellipsis',
  'ellipsisVertical', 'externalLink', 'eye', 'eyeOff', 'file', 'fileCheck', 'fileDown', 'filePen', 'filePlus2', 'fileSignature', 'fileSpreadsheet', 'fileText', 'film', 'flag',
  'flame', 'folderInput', 'forward', 'gauge', 'gift', 'globe', 'gripVertical', 'hand', 'handCoins', 'handHelping', 'handshake', 'hash', 'headphones', 'heart',
  'history', 'hourglass', 'house', 'idCard', 'image', 'imagePlay', 'imagePlus', 'imageUp', 'images', 'inbox', 'info', 'keyboard', 'languages', 'layers',
  'layoutDashboard', 'layoutGrid', 'link', 'link2', 'list', 'listChecks', 'listFilter', 'listPlus', 'loader', 'lock', 'logIn', 'logOut', 'mail', 'map',
  'mapPin', 'maximize2', 'megaphone', 'menu', 'merge', 'messageCircle', 'messageCircleQuestion', 'messageSquare', 'messageSquarePlus', 'messageSquareQuote', 'messagesSquare', 'mic', 'minimize2', 'minus',
  'monitor', 'monitorPlay', 'moon', 'move', 'newspaper', 'notebookPen', 'package', 'palette', 'panelLeft', 'panelRight', 'paperclip', 'pause', 'pen', 'penLine',
  'pencil', 'pencilLine', 'percent', 'phone', 'phoneOutgoing', 'pill', 'pin', 'pinOff', 'play', 'plus', 'power', 'printer', 'qrCode', 'quote',
  'radio', 'receiptText', 'refreshCw', 'repeat', 'reply', 'rocket', 'rotateCw', 'ruler', 'save', 'scale', 'scan', 'scanEye', 'scanSearch', 'scrollText',
  'search', 'send', 'server', 'settings', 'settings2', 'share2', 'shield', 'shieldAlert', 'shieldCheck', 'shoppingBag', 'signature', 'skipBack', 'skipForward', 'slidersHorizontal',
  'smartphone', 'smile', 'sparkle', 'sparkles', 'split', 'square', 'squareCheck', 'squareX', 'star', 'stickyNote', 'store', 'sun', 'table2', 'tablet',
  'tabletSmartphone', 'tag', 'tags', 'target', 'text', 'thumbsUp', 'ticket', 'timer', 'trash2', 'trendingDown', 'trendingUp', 'triangleAlert', 'trophy', 'truck',
  'type', 'undo2', 'unlink', 'unlock', 'upload', 'user', 'userCheck', 'userMinus', 'userPlus', 'userRound', 'userRoundPlus', 'userX', 'users', 'usersRound',
  'utensils', 'video', 'volume2', 'volumeX', 'wallet', 'wifiOff', 'workflow', 'wrench', 'x', 'zoomIn', 'zoomOut',
] as const
export type IconKey = (typeof ICON_KEYS)[number]

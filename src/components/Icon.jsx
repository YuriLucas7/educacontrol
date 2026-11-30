import {
  ArrowRight,
  CircleAlert,
  Bell,
  BookOpen,
  ChartNoAxesColumnIncreasing,
  Check,
  ChevronLeft,
  ChevronRight,
  CircleCheckBig,
  CircleHelp,
  ClipboardList,
  FileText,
  GraduationCap,
  Headphones,
  LayoutDashboard,
  LogOut,
  Moon,
  Pencil,
  Plus,
  School,
  Search,
  Sun,
  Trash2,
  UserRound,
  UsersRound,
  X,
} from 'lucide-react'

const icons = {
  arrow: ArrowRight,
  alert: CircleAlert,
  bell: Bell,
  book: BookOpen,
  chart: ChartNoAxesColumnIncreasing,
  check: CircleCheckBig,
  'check-small': Check,
  'chevron-left': ChevronLeft,
  'chevron-right': ChevronRight,
  classes: School,
  close: X,
  edit: Pencil,
  'file-text': FileText,
  grid: LayoutDashboard,
  graduation: GraduationCap,
  logout: LogOut,
  moon: Moon,
  plus: Plus,
  search: Search,
  support: Headphones,
  tasks: ClipboardList,
  trash: Trash2,
  user: UserRound,
  users: UsersRound,
  sun: Sun,
}

export default function Icon({ name, size = 18 }) {
  const LucideIcon = icons[name] ?? CircleHelp

  return (
    <LucideIcon
      aria-hidden="true"
      focusable="false"
      color="currentColor"
      size={size}
      strokeWidth={1.9}
    />
  )
}

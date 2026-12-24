'use client'

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import logo from '@/assets/logo.png'
import { isValidStrictTime, isDateUnspecified, isDateTbd } from '@/utils/algiersTime'
import { isVideoMedia } from '@/utils/media'
import {
  RegistrationField,
  RegistrationFieldType,
  cloneDefaultRegistrationFields,
} from '@/utils/registrationForm'
import { MemberSocials } from '@/utils/memberSocials'
import { exportMembersToPdf } from '@/utils/exportMembersPdf'
import FacebookIcon from '@/components/icons/FacebookIcon'
import {
  CalendarBlank,
  Users,
  ShieldCheck,
  Plus,
  Trash,
  PencilSimple,
  SignOut,
  LockKey,
  User,
  CheckCircle,
  Clock,
  Sparkle,
  ArrowSquareOut,
  WarningCircle,
  MagnifyingGlass,
  ArrowLeft,
  X,
  Buildings,
  UploadSimple,
  Image as ImageIcon,
  Copy,
  Check,
  Link as LinkIcon,
  GraduationCap,
  EnvelopeSimple,
  UserPlus,
  UsersThree,
  Lightning,
  Trophy,
  ChatText,
  Eye,
  EyeSlash,
  Timer,
  Question,
  Medal,
  Phone,
  ToggleLeft,
  ToggleRight,
  FolderUser,
  QrCode,
  CaretDown,
  CaretUp,
  CaretLeft,
  CaretRight,
  Hourglass,
  ClockCounterClockwise,
  Newspaper,
  Microphone,
  InstagramLogo,
  LinkedinLogo,
  XLogo,
  DownloadSimple,
  StopCircle,
  Sword,
} from '@phosphor-icons/react'
import { QrCodeWithLogo, QrCodeModal } from '@/components/QrCodeWithLogo'

// ─── Quiz & Messaging & Recruitment Types ─────────────────────────
interface QuizOptionInput {
  text: string
  image_url?: string
  image_large?: boolean
  image_scale?: number
  audio_url?: string
  video_url?: string
}

interface QuizQuestion {
  id: string
  question: string
  image_url?: string
  image_large?: boolean
  image_scale?: number
  audio_url?: string
  video_url?: string
  options: (string | QuizOptionInput)[]
  correct_answer: number
  points?: number
}

interface ArticleItem {
  id: string
  title: string
  description?: string
  date?: string
  cover_image?: string
  html_content: string
  css_content?: string
  folder: string
  images?: string[]
  media?: string[]
  is_visible?: boolean
  created_at: string
  updated_at: string
}

interface QuizParticipant {
  id: string
  name: string
  score: number
  correct_count: number
  total_questions: number
  total_time_seconds: number
  completed_at: string
  rank?: number
}

interface QuizItem {
  id: string
  title: string
  description: string
  quiz_mode?: 'live' | 'standard'
  allow_retake?: boolean
  show_answer_immediately?: boolean
  randomize_options?: boolean
  starting_time?: number
  time_per_question: number
  time_between_questions: number
  state: 'closed' | 'waiting' | 'started' | 'finished' | 'winners'
  is_active: boolean
  created_at: string
  quiz_started_at?: string | null
  question_count?: number
  registered_count?: number
  participant_count?: number
  winners_revealed?: boolean
  questions?: QuizQuestion[]
  participants?: QuizParticipant[]
  registered_players?: { id: string; name: string }[]
}

interface ContactMessage {
  id: string
  name: string
  email: string
  message: string
  created_at: string
  read: boolean
}

interface RecruitmentApp {
  id: string
  full_name: string
  degree: string
  email: string
  phone?: string
  bio?: string
  interests?: string
  motivation?: string
  portfolio?: string
  created_at: string
  status?: 'pending' | 'accepted' | 'declined' | 'active' | 'history'
  reviewed_at?: string
  member_id?: number
}

interface EventParticipant {
  id: string
  name: string
  degree: string
  email: string
  caption?: string
  custom_fields?: Record<string, string>
  registered_at: string
}

interface EventItem {
  id: string
  title: string
  date: string
  start_time?: string
  duration_days?: number
  location: string
  description: string
  folder?: string
  status?: 'upcoming' | 'started' | 'completed' | 'unspecified'
  type?: 'workshop' | 'bootcamp' | 'news' | 'unclassified'
  images?: string[]
  registration_enabled?: boolean
  registration_type?: 'onsite' | 'external'
  registration_url?: string
  max_seats?: number
  registration_fields?: RegistrationField[]
  registered_participants?: EventParticipant[]
  registered_participant_count?: number
}

interface MemberPointHistoryEntry {
  id: string
  previous_points: number
  new_points: number
  delta: number
  changed_at: string
}

interface MemberItem {
  id: number
  name: string
  email: string
  position?: string
  postion?: string
  description: string
  image?: string
  board?: 'executive' | 'normal'
  socials?: MemberSocials
  points?: number
  notes?: string
  point_history?: MemberPointHistoryEntry[]
}

const AVAILABLE_EVENT_FOLDERS = [
  { label: 'Welcome Day (2024-11-04)', value: 'welcome_day_2024_11_04' },
  { label: 'Linux Installation (2024-11-07)', value: 'linux_install_2024_11_07' },
  { label: 'Linux Basics (2024-12-05)', value: 'linux_intro_2024_12_05' },
  { label: 'C Language Workshop (2024-12-12)', value: 'c_workshop_2024_12_12' },
  { label: 'Frontend Bootcamp (2025-01-21)', value: 'web_template_2025_01_21' },
  { label: 'Django Bootcamp (2025-04-15)', value: 'django_bootcamp_2025_04_15' },
  { label: 'Git & GitHub / Upcoming (upcomingevent)', value: 'upcomingevent' },
]

export default function AdminPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [loginError, setLoginError] = useState('')
  const [isLoggingIn, setIsLoggingIn] = useState(false)

interface DuelItem {
  id: string
  question: string
  duration_seconds: number
  player1_name: string
  player2_name: string
  player1_remaining_ms: number
  player2_remaining_ms: number
  active_player: 1 | 2
  state: 'lobby' | 'running' | 'paused' | 'finished'
  winner: 1 | 2 | null
  loser: 1 | 2 | null
  created_at: string
}

  const [activeTab, setActiveTab] = useState<'events' | 'articles' | 'members' | 'overview' | 'quizzes' | 'duels' | 'messages' | 'recruitment' | 'antispam' | 'qrcode'>('overview')
  const adminStateRestored = useRef(false)

  // ─── Countdown Duel state ─────────────────────────────────────
  const [duels, setDuels] = useState<DuelItem[]>([])
  const [loadingDuels, setLoadingDuels] = useState(false)
  const [duelQuestionInput, setDuelQuestionInput] = useState('')
  const [duelDurationValue, setDuelDurationValue] = useState(60)
  const [duelDurationUnit, setDuelDurationUnit] = useState<'seconds' | 'minutes'>('seconds')
  const [creatingDuel, setCreatingDuel] = useState(false)
  const [copiedDuelLink, setCopiedDuelLink] = useState<string | null>(null)

  // ─── Articles state ───────────────────────────────────────────
  const [articles, setArticles] = useState<ArticleItem[]>([])
  const [loadingArticles, setLoadingArticles] = useState(false)
  const [showArticleModal, setShowArticleModal] = useState(false)
  const [editingArticle, setEditingArticle] = useState<ArticleItem | null>(null)
  const [articleForm, setArticleForm] = useState({
    id: '',
    title: '',
    description: '',
    date: '',
    cover_image: '',
    folder: '',
    html_content: '',
    css_content: '',
    is_visible: true,
  })
  const [articleImages, setArticleImages] = useState<string[]>([])
  const [uploadingArticlePhoto, setUploadingArticlePhoto] = useState(false)
  const [savingArticle, setSavingArticle] = useState(false)
  const [copiedArticleLink, setCopiedArticleLink] = useState<string | null>(null)

  // ─── Anti-Spam Registration state ─────────────────────────────
  const [antiSpamSettings, setAntiSpamSettings] = useState({
    enabled: true,
    turnstile_enabled: true,
    mode: 'cookie_ip' as 'cookie_ip' | 'university_email_otp',
    otp_domains: ['@stu.univ-saida.dz', '@gmail.com'],
    otp_ip_hourly_limit: 30,
    per_event: {
      cookie_max: 1,
      cookie_duration: '5d',
      ip_max: 10,
      ip_duration: '1d',
    },
    all_events: {
      cookie_enabled: true,
      cookie_max: 5,
      cookie_duration: '7d',
      ip_enabled: true,
      ip_max: 25,
      ip_duration: '1d',
    },
  })
  const [newOtpDomain, setNewOtpDomain] = useState('')
  const [antiSpamStats, setAntiSpamStats] = useState({ cookie_records_count: 0, ip_records_count: 0 })
  const [savingAntiSpam, setSavingAntiSpam] = useState(false)

  // ─── Quiz state ───────────────────────────────────────────────
  const [quizzes, setQuizzes] = useState<QuizItem[]>([])
  const [loadingQuizzes, setLoadingQuizzes] = useState(false)
  const [showQuizModal, setShowQuizModal] = useState(false)
  const [editingQuiz, setEditingQuiz] = useState<QuizItem | null>(null)
  const [quizForm, setQuizForm] = useState({
    title: '',
    description: '',
    quiz_mode: 'live' as 'live' | 'standard',
    allow_retake: false,
    show_answer_immediately: false,
    randomize_options: false,
    starting_time: 20,
    time_per_question: 20,
    time_between_questions: 5,
  })
  const [adminQuizNowMs, setAdminQuizNowMs] = useState<number>(Date.now())
  const [quizQuestions, setQuizQuestions] = useState<
    Array<{
      question: string
      image_url?: string
      image_large?: boolean
      image_scale?: number
      audio_url?: string
      video_url?: string
      options: QuizOptionInput[]
      correct_answer: number
    }>
  >([
    {
      question: '',
      options: [{ text: '' }, { text: '' }, { text: '' }, { text: '' }],
      correct_answer: 0,
    },
  ])
  const [quizUploadFolder, setQuizUploadFolder] = useState('quiz-media')
  const [uploadingQuizMediaKey, setUploadingQuizMediaKey] = useState<string | null>(null)
  const [recordingMediaKey, setRecordingMediaKey] = useState<string | null>(null)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const recordedChunksRef = useRef<Blob[]>([])
  const [savingQuiz, setSavingQuiz] = useState(false)
  const [copiedQuizLink, setCopiedQuizLink] = useState<string | null>(null)
  const [expandedQuizzes, setExpandedQuizzes] = useState<Record<string, boolean>>({})
  const toggleQuizExpanded = (quizId: string) => {
    setExpandedQuizzes((prev) => ({ ...prev, [quizId]: !prev[quizId] }))
  }
  const [showLeaderboard, setShowLeaderboard] = useState<string | null>(null)
  const [leaderboardData, setLeaderboardData] = useState<{
    id: string
    title: string
    state: string
    winners_revealed: boolean
    participants: QuizParticipant[]
  } | null>(null)
  const [loadingLeaderboard, setLoadingLeaderboard] = useState(false)

  // ─── Messages state ───────────────────────────────────────────
  const [messages, setMessages] = useState<ContactMessage[]>([])
  const [loadingMessages, setLoadingMessages] = useState(false)
  const [expandedMessage, setExpandedMessage] = useState<string | null>(null)
  const [unreadCount, setUnreadCount] = useState(0)

  // ─── Recruitment state ─────────────────────────────────────────
  const [recruitmentOpen, setRecruitmentOpen] = useState(true)
  const [applications, setApplications] = useState<RecruitmentApp[]>([])
  const [loadingRecruitment, setLoadingRecruitment] = useState(false)
  const [togglingRecruitment, setTogglingRecruitment] = useState(false)
  const [searchApplication, setSearchApplication] = useState('')
  const recruitmentScrollRef = useRef<HTMLDivElement | null>(null)
  const [selectedApplicant, setSelectedApplicant] = useState<RecruitmentApp | null>(null)
  const [recruitmentApplicantToAccept, setRecruitmentApplicantToAccept] = useState<RecruitmentApp | null>(null)
  const [recruitmentView, setRecruitmentView] = useState<'pending' | 'history'>('pending')
  const [qrGeneratorMode, setQrGeneratorMode] = useState<'link' | 'text'>('link')
  const [qrGeneratorValue, setQrGeneratorValue] = useState('')

  const [events, setEvents] = useState<EventItem[]>([])
  const [members, setMembers] = useState<MemberItem[]>([])
  const [loading, setLoading] = useState(true)
  const [actionMessage, setActionMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null)

  // Modals state
  const [showEventModal, setShowEventModal] = useState(false)
  const [editingEvent, setEditingEvent] = useState<EventItem | null>(null)
  const [eventForm, setEventForm] = useState({
    title: '',
    date_mode: 'date' as 'date' | 'tbd' | 'unspecified',
    date: new Date().toISOString().split('T')[0],
    has_start_time: false,
    start_time: '10:00 AM',
    duration_days: '' as number | string,
    location: 'Faculty of MIT Rooms',
    description: '',
    folder: '',
    status: 'upcoming' as 'upcoming' | 'started' | 'completed' | 'unspecified',
    type: 'workshop' as 'workshop' | 'bootcamp' | 'news' | 'unclassified',
    registration_enabled: false,
    registration_type: 'onsite' as 'onsite' | 'external',
    registration_url: '',
    max_seats: 60 as number | string,
    registration_fields: cloneDefaultRegistrationFields(),
  })
  const [uploadingEventImg, setUploadingEventImg] = useState(false)
  const [currentEventImages, setCurrentEventImages] = useState<string[]>([])
  const [deletingImage, setDeletingImage] = useState<string | null>(null)
  const [draggedEventMediaIdx, setDraggedEventMediaIdx] = useState<number | null>(null)
  const [dragOverEventMediaIdx, setDragOverEventMediaIdx] = useState<number | null>(null)
  const handleReorderEventMediaRef = useRef<(fromIdx: number, toIdx: number) => void>(() => {})

  // Event Inscription / Participants Modal State
  const [selectedEventForParticipants, setSelectedEventForParticipants] = useState<EventItem | null>(null)
  const [showParticipantsModal, setShowParticipantsModal] = useState(false)
  const [participantsList, setParticipantsList] = useState<EventParticipant[]>([])
  const [loadingParticipants, setLoadingParticipants] = useState(false)
  const [copiedLink, setCopiedLink] = useState(false)
  const [searchParticipant, setSearchParticipant] = useState('')
  const [showAddParticipantForm, setShowAddParticipantForm] = useState(false)
  const [newParticipantValues, setNewParticipantValues] = useState<Record<string, string>>({})
  const [newParticipantCaption, setNewParticipantCaption] = useState('')
  const [addingParticipant, setAddingParticipant] = useState(false)
  const [viewingParticipant, setViewingParticipant] = useState<EventParticipant | null>(null)
  const [viewingLongField, setViewingLongField] = useState<{ label: string; value: string } | null>(null)

  const [showMemberModal, setShowMemberModal] = useState(false)
  const [editingMember, setEditingMember] = useState<MemberItem | null>(null)
  const [memberForm, setMemberForm] = useState({
    name: '',
    email: '',
    position: 'CSS Member',
    description: '',
    image: '',
    board: 'normal' as 'executive' | 'normal',
    socials: {
      facebook: '',
      instagram: '',
      twitter: '',
      linkedin: '',
    },
    points: 0,
    notes: '',
  })
  const [showMemberSocials, setShowMemberSocials] = useState(false)
  const [memberPointDrafts, setMemberPointDrafts] = useState<Record<number, string>>({})
  const [memberNoteDrafts, setMemberNoteDrafts] = useState<Record<number, string>>({})
  const [savingMemberQuickId, setSavingMemberQuickId] = useState<number | null>(null)
  const [pointHistoryMember, setPointHistoryMember] = useState<MemberItem | null>(null)
  const [uploadingMemberImg, setUploadingMemberImg] = useState(false)
  const [membersConfirmed, setMembersConfirmed] = useState(true)
  const [togglingMembersConfirmed, setTogglingMembersConfirmed] = useState(false)
  const [qrModal, setQrModal] = useState<{
    open: boolean
    url: string
    title: string
    subtitle: string
  }>({ open: false, url: '', title: '', subtitle: '' })

  const openQrModal = (url: string, title: string, subtitle = 'Scan with any camera to open') => {
    setQrModal({ open: true, url, title, subtitle })
  }

  const [searchEvent, setSearchEvent] = useState('')
  const [searchMember, setSearchMember] = useState('')
  const [eventFilter, setEventFilter] = useState<'all' | 'upcoming' | 'started' | 'completed' | 'unspecified'>('all')
  const [eventTypeFilter, setEventTypeFilter] = useState<'all' | 'workshop' | 'bootcamp' | 'news' | 'unclassified'>('all')

  // Top + Bottom synchronized horizontal scrollbars for Events table
  const eventsTopScrollRef = useRef<HTMLDivElement | null>(null)
  const eventsTableScrollRef = useRef<HTMLDivElement | null>(null)
  const eventsTableRef = useRef<HTMLTableElement | null>(null)
  const eventsTopTrackRef = useRef<HTMLDivElement | null>(null)
  const syncingScrollRef = useRef<'top' | 'bottom' | null>(null)

  const handleEventsScroll = (source: 'top' | 'bottom') => {
    if (syncingScrollRef.current && syncingScrollRef.current !== source) return
    const topEl = eventsTopScrollRef.current
    const bottomEl = eventsTableScrollRef.current
    if (!topEl || !bottomEl) return
    syncingScrollRef.current = source
    if (source === 'top') {
      bottomEl.scrollLeft = topEl.scrollLeft
    } else {
      topEl.scrollLeft = bottomEl.scrollLeft
    }
    requestAnimationFrame(() => {
      syncingScrollRef.current = null
    })
  }

  // Validate the server-side session on mount; the HTTP-only cookie never enters browser storage.
  useEffect(() => {
    let active = true
    fetch('/api/admin/auth', { cache: 'no-store' })
      .then((res) => { if (active) setIsAuthenticated(res.ok) })
      .catch(() => { if (active) setIsAuthenticated(false) })
    return () => { active = false }
  }, [])

  // Keep the selected admin section and page position when the admin refreshes.
  useEffect(() => {
    try {
      const savedTab = sessionStorage.getItem('cssc-admin-active-tab')
      const validTabs = ['overview', 'events', 'members', 'quizzes', 'messages', 'recruitment', 'antispam', 'qrcode']
      if (savedTab && validTabs.includes(savedTab)) {
        setActiveTab(savedTab as typeof activeTab)
      }
      const savedRecruitmentView = sessionStorage.getItem('cssc-admin-recruitment-view')
      if (savedRecruitmentView === 'pending' || savedRecruitmentView === 'history') {
        setRecruitmentView(savedRecruitmentView)
      }
    } catch { /* session storage can be unavailable in private browsing */ }
  }, [])

  useEffect(() => {
    if (
      !isAuthenticated ||
      loading ||
      (activeTab === 'recruitment' && loadingRecruitment) ||
      (activeTab === 'quizzes' && loadingQuizzes) ||
      (activeTab === 'messages' && loadingMessages) ||
      adminStateRestored.current
    ) return
    let firstFrame = 0
    let secondFrame = 0
    firstFrame = window.requestAnimationFrame(() => {
      secondFrame = window.requestAnimationFrame(() => {
        try {
          const savedScrollY = Number(sessionStorage.getItem('cssc-admin-scroll-y') || 0)
          window.scrollTo(0, Number.isFinite(savedScrollY) ? savedScrollY : 0)
        } catch { /* session storage can be unavailable in private browsing */ }
        adminStateRestored.current = true
        try { sessionStorage.setItem('cssc-admin-active-tab', activeTab) } catch { /* ignore */ }
      })
    })
    return () => {
      window.cancelAnimationFrame(firstFrame)
      window.cancelAnimationFrame(secondFrame)
    }
  }, [isAuthenticated, activeTab, loading, loadingRecruitment, loadingQuizzes, loadingMessages])

  useEffect(() => {
    if (!isAuthenticated || !adminStateRestored.current) return
    try { sessionStorage.setItem('cssc-admin-active-tab', activeTab) } catch { /* ignore */ }
  }, [activeTab, isAuthenticated])

  useEffect(() => {
    if (!isAuthenticated || !adminStateRestored.current) return
    try { sessionStorage.setItem('cssc-admin-recruitment-view', recruitmentView) } catch { /* ignore */ }
  }, [recruitmentView, isAuthenticated])

  useEffect(() => {
    let frame = 0
    const saveScrollPosition = () => {
      if (!adminStateRestored.current || frame) return
      frame = window.requestAnimationFrame(() => {
        frame = 0
        try { sessionStorage.setItem('cssc-admin-scroll-y', String(window.scrollY)) } catch { /* ignore */ }
      })
    }
    window.addEventListener('scroll', saveScrollPosition, { passive: true })
    window.addEventListener('pagehide', saveScrollPosition)
    return () => {
      window.removeEventListener('scroll', saveScrollPosition)
      window.removeEventListener('pagehide', saveScrollPosition)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [])

  useEffect(() => {
    if (!isAuthenticated || activeTab !== 'recruitment' || loadingRecruitment) return
    let frame = 0
    frame = window.requestAnimationFrame(() => {
      try {
        const savedTop = Number(sessionStorage.getItem('cssc-admin-recruitment-scroll') || 0)
        if (recruitmentScrollRef.current) recruitmentScrollRef.current.scrollTop = Number.isFinite(savedTop) ? savedTop : 0
      } catch { /* ignore */ }
    })
    return () => window.cancelAnimationFrame(frame)
  }, [isAuthenticated, activeTab, loadingRecruitment])

  // Fetch events and members
  const fetchAntiSpam = async () => {
    try {
      const res = await fetch('/api/anti-spam', { cache: 'no-store' })
      if (res.ok) {
        const data = await res.json()
        if (data.settings) setAntiSpamSettings(data.settings)
        if (data.stats) setAntiSpamStats(data.stats)
      }
    } catch {
      // ignore
    }
  }

  const handleSaveAntiSpam = async (e: React.FormEvent) => {
    e.preventDefault()
    setSavingAntiSpam(true)
    try {
      const res = await fetch('/api/anti-spam', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(antiSpamSettings),
      })
      const data = await res.json()
      if (res.ok && data.success) {
        if (data.settings) setAntiSpamSettings(data.settings)
        if (data.stats) setAntiSpamStats(data.stats)
        showNotification('Anti-spam registration settings saved!')
      } else {
        showNotification(data.error || 'Failed to save anti-spam settings', 'error')
      }
    } catch {
      showNotification('Error saving anti-spam settings', 'error')
    } finally {
      setSavingAntiSpam(false)
    }
  }

  const handleAddOtpDomain = () => {
    const domain = `@${newOtpDomain.trim().toLowerCase().replace(/^@+/, '')}`
    if (!/^@[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)+$/.test(domain)) {
      showNotification('Enter a valid e-mail domain, such as @example.com.', 'error')
      return
    }
    if (antiSpamSettings.otp_domains.includes(domain)) {
      showNotification('That e-mail domain is already allowed.', 'error')
      return
    }
    setAntiSpamSettings((prev) => ({ ...prev, otp_domains: [...prev.otp_domains, domain] }))
    setNewOtpDomain('')
  }

  const handleClearAntiSpamRecords = async () => {
    if (!confirm('Clear all stored cookie & IP registration records from the database?')) return
    try {
      const res = await fetch('/api/anti-spam', { method: 'DELETE' })
      if (res.ok) {
        setAntiSpamStats({ cookie_records_count: 0, ip_records_count: 0 })
        showNotification('Anti-spam tracking records cleared!')
      }
    } catch {
      showNotification('Failed to clear anti-spam records', 'error')
    }
  }

  const fetchData = async () => {
    setLoading(true)
    try {
      const [resEv, resMem, resSettings] = await Promise.all([
        fetch('/api/events'),
        fetch('/api/members'),
        fetch('/api/members/settings'),
      ])
      fetchAntiSpam()
      if (resEv.ok) {
        const evData = await resEv.json()
        if (Array.isArray(evData)) setEvents(evData)
      }
      if (resMem.ok) {
        const memData = await resMem.json()
        if (Array.isArray(memData)) setMembers(memData)
      }
      if (resSettings.ok) {
        const settingsData = await resSettings.json()
        if (typeof settingsData.members_confirmed === 'boolean') {
          setMembersConfirmed(settingsData.members_confirmed)
        }
      }
    } catch (e) {
      console.error('Failed to load admin data:', e)
    } finally {
      setLoading(false)
    }
  }

  const handleSetMembersConfirmed = async (confirmed: boolean) => {
    setTogglingMembersConfirmed(true)
    try {
      const res = await fetch('/api/members/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ members_confirmed: confirmed }),
      })
      const data = await res.json()
      if (res.ok && data.success) {
        setMembersConfirmed(data.members_confirmed)
        showNotification(
          data.members_confirmed
            ? 'Confirmed Members enabled — team roster is now visible publicly.'
            : 'Confirmed Members set to NO — public page now shows unconfirmed notice.'
        )
      } else {
        showNotification('Failed to update confirmed members status', 'error')
      }
    } catch {
      showNotification('Network error updating members settings', 'error')
    } finally {
      setTogglingMembersConfirmed(false)
    }
  }

  useEffect(() => {
    if (isAuthenticated) {
      void fetchData()
      void fetchQuizzes(true)
      void fetchDuels(true)
      void fetchArticles(true)
      void fetchMessages()
      void fetchRecruitment()
    }
  }, [isAuthenticated])

  const fetchDuels = async (silent = false) => {
    if (!silent) setLoadingDuels(true)
    try {
      const res = await fetch('/api/duels', { cache: 'no-store' })
      if (res.ok) {
        const data = await res.json()
        setDuels(Array.isArray(data) ? data : [])
      }
    } finally {
      if (!silent) setLoadingDuels(false)
    }
  }

  const handleCreateDuel = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!duelQuestionInput.trim()) {
      showNotification('Question or category is required', 'error')
      return
    }
    const rawVal = Math.max(1, Math.floor(Number(duelDurationValue) || 60))
    const durationSeconds = duelDurationUnit === 'minutes' ? rawVal * 60 : rawVal
    setCreatingDuel(true)
    try {
      const res = await fetch('/api/duels', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: duelQuestionInput.trim(),
          duration_seconds: Math.min(3600, Math.max(5, durationSeconds)),
        }),
      })
      const data = await res.json()
      if (res.ok) {
        setDuelQuestionInput('')
        showNotification('Countdown Duel lobby created!')
        fetchDuels()
      } else {
        showNotification(data.error || 'Failed to create duel', 'error')
      }
    } catch {
      showNotification('Network error creating duel', 'error')
    } finally {
      setCreatingDuel(false)
    }
  }

  const handleResetDuelAdmin = async (duel: DuelItem) => {
    try {
      const res = await fetch(`/api/duels/${duel.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'reset' }),
      })
      if (res.ok) {
        showNotification('Duel reset to lobby!')
        fetchDuels()
      }
    } catch {
      showNotification('Failed to reset duel', 'error')
    }
  }

  const handleDeleteDuel = async (duel: DuelItem) => {
    if (!confirm('Delete this Countdown Duel lobby?')) return
    try {
      const res = await fetch(`/api/duels/${duel.id}`, { method: 'DELETE' })
      if (res.ok) {
        showNotification('Duel deleted')
        fetchDuels()
      }
    } catch {
      showNotification('Failed to delete duel', 'error')
    }
  }

  const fetchArticles = async (silent = false) => {
    if (!silent) setLoadingArticles(true)
    try {
      const res = await fetch('/api/articles', { cache: 'no-store' })
      if (res.ok) {
        const data = await res.json()
        setArticles(Array.isArray(data) ? data : [])
      }
    } finally {
      if (!silent) setLoadingArticles(false)
    }
  }

  const showNotification = (text: string, type: 'success' | 'error' = 'success') => {
    setActionMessage({ text, type })
    setTimeout(() => setActionMessage(null), 4000)
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoginError('')
    setIsLoggingIn(true)
    try {
      const res = await fetch('/api/admin/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      })
      const data = await res.json()
      if (res.ok && data.success) {
        setIsAuthenticated(true)
      } else {
        setLoginError(data.error || 'Authentication failed. Please verify credentials.')
      }
    } catch (e) {
      setLoginError('Network or server error while authenticating.')
    } finally {
      setIsLoggingIn(false)
    }
  }

  const handleLogout = async () => {
    await fetch('/api/admin/auth', { method: 'DELETE' }).catch(() => undefined)
    setIsAuthenticated(false)
  }

  // ─── Quiz Handlers ───────────────────────────────────────────────
  const fetchQuizzes = async (silent = false) => {
    if (!silent) setLoadingQuizzes(true)
    try {
      const res = await fetch('/api/quizzes')
      if (res.ok) {
        const data = await res.json()
        setQuizzes(Array.isArray(data) ? data : [])
      }
    } catch { /* ignore */ } finally {
      if (!silent) setLoadingQuizzes(false)
    }
  }

  // ─── Messages Handlers ───────────────────────────────────────────
  const fetchMessages = async () => {
    setLoadingMessages(true)
    try {
      const res = await fetch('/api/messages')
      if (res.ok) {
        const data = await res.json()
        setMessages(data.messages || [])
        setUnreadCount(data.unread || 0)
      }
    } catch { /* ignore */ } finally {
      setLoadingMessages(false)
    }
  }

  // ─── Recruitment Handlers ─────────────────────────────────────────
  const fetchRecruitment = async () => {
    setLoadingRecruitment(true)
    try {
      const res = await fetch('/api/recruitment?admin=true')
      if (res.ok) {
        const data = await res.json()
        setRecruitmentOpen(Boolean(data.is_open))
        setApplications(Array.isArray(data.applications) ? data.applications : [])
      }
    } catch { /* ignore */ } finally {
      setLoadingRecruitment(false)
    }
  }

  useEffect(() => {
    if (isAuthenticated && activeTab === 'quizzes') {
      void fetchQuizzes()
      const refreshTimer = window.setInterval(() => {
        void fetchQuizzes(true)
        if (showLeaderboard) {
          void fetch(`/api/quizzes/${showLeaderboard}`, { cache: 'no-store' })
            .then((res) => res.ok ? res.json() : null)
            .then((data) => {
              if (data) setLeaderboardData({
                id: showLeaderboard,
                title: data.title,
                state: data.state,
                winners_revealed: Boolean(data.winners_revealed),
                participants: data.participants || [],
              })
            })
            .catch(() => undefined)
        }
      }, 3000)
      return () => window.clearInterval(refreshTimer)
    }
    if (activeTab === 'duels') fetchDuels()
    if (activeTab === 'articles') fetchArticles()
    if (activeTab === 'messages') fetchMessages()
    if (activeTab === 'recruitment') fetchRecruitment()
  }, [activeTab, isAuthenticated, showLeaderboard]) // eslint-disable-line react-hooks/exhaustive-deps

  const handleToggleRecruitment = async () => {
    setTogglingRecruitment(true)
    try {
      const res = await fetch('/api/recruitment', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_open: !recruitmentOpen }),
      })
      const data = await res.json()
      if (res.ok) {
        setRecruitmentOpen(data.is_open)
        showNotification(`Recruitment registration is now ${data.is_open ? 'OPEN' : 'CLOSED'}`)
      } else {
        showNotification('Failed to update recruitment state', 'error')
      }
    } catch {
      showNotification('Error updating recruitment state', 'error')
    } finally {
      setTogglingRecruitment(false)
    }
  }

  const beginAcceptApplication = (applicant: RecruitmentApp) => {
    const nextId = members.reduce((max, member) => Math.max(max, Number(member.id) || 0), 0) + 1
    const additionalInfo = [
      ['Degree / field', applicant.degree],
      ['Phone', applicant.phone],
      ['Bio', applicant.bio],
      ['Interests', applicant.interests],
      ['Motivation', applicant.motivation],
      ['Portfolio', applicant.portfolio],
    ]
      .filter(([, value]) => Boolean(value?.trim()))
      .map(([label, value]) => `${label}: ${value}`)
      .join('\n')
    const [firstName = '', ...secondNameParts] = applicant.full_name.trim().split(/\s+/).filter(Boolean)
    const acceptedMemberName = secondNameParts.length > 0
      ? `${secondNameParts.join(' ')} ${firstName.toUpperCase()}`
      : firstName.toUpperCase()

    setRecruitmentApplicantToAccept(applicant)
    setEditingMember(null)
    setMemberForm({
      name: acceptedMemberName,
      email: applicant.email,
      position: 'CSS Member',
      description: '',
      image: `/images/members/${nextId}.jpg`,
      board: 'normal',
      socials: { facebook: '', instagram: '', twitter: '', linkedin: '' },
      points: 0,
      notes: `-additional info:\n${additionalInfo}`,
    })
    setShowMemberSocials(false)
    setShowMemberModal(true)
  }

  const handleDeclineApplication = async (id: string) => {
    try {
      const res = await fetch('/api/recruitment', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status: 'declined' }),
      })
      const data = await res.json()
      if (res.ok) {
        setApplications((prev) => prev.map((app) => app.id === id ? data.application : app))
        showNotification('Application declined and saved in the recruitment history.')
      } else {
        showNotification(data.error || 'Failed to decline applicant', 'error')
      }
    } catch {
      showNotification('Error saving recruitment decision', 'error')
    }
  }

  const handleToggleApplicantHistory = async (app: RecruitmentApp) => {
    const nextStatus = app.status === 'history' ? 'active' : 'history'
    try {
      const res = await fetch('/api/recruitment', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: app.id, status: nextStatus }),
      })
      if (res.ok) {
        setApplications((prev) =>
          prev.map((a) => (a.id === app.id ? { ...a, status: nextStatus } : a))
        )
        showNotification(nextStatus === 'history' ? 'Moved to history' : 'Restored to active applicants')
      } else {
        showNotification('Failed to update applicant status', 'error')
      }
    } catch {
      showNotification('Error updating applicant status', 'error')
    }
  }

  const normalizeAdminOption = (o: string | QuizOptionInput): QuizOptionInput =>
    typeof o === 'string'
      ? { text: o }
      : {
          text: o?.text || '',
          image_url: o?.image_url,
          image_large: Boolean(o?.image_large),
          image_scale: o?.image_scale,
          audio_url: o?.audio_url,
          video_url: o?.video_url,
        }

  const openNewQuizModal = () => {
    setEditingQuiz(null)
    setQuizUploadFolder(`quiz-${Date.now()}`)
    setQuizForm({
      title: '',
      description: '',
      quiz_mode: 'live',
      allow_retake: false,
      show_answer_immediately: false,
      randomize_options: false,
      starting_time: 20,
      time_per_question: 20,
      time_between_questions: 5,
    })
    setQuizQuestions([
      {
        question: '',
        options: [{ text: '' }, { text: '' }, { text: '' }, { text: '' }],
        correct_answer: 0,
      },
    ])
    setShowQuizModal(true)
  }

  const openEditQuizModal = async (quiz: QuizItem) => {
    try {
      const res = await fetch(`/api/quizzes/${quiz.id}`)
      if (res.ok) {
        const full = await res.json()
        const mode: 'live' | 'standard' = full.quiz_mode === 'standard' ? 'standard' : 'live'
        setEditingQuiz(full)
        setQuizUploadFolder(full.id || `quiz-${Date.now()}`)
        setQuizForm({
          title: full.title,
          description: full.description,
          quiz_mode: mode,
          allow_retake: Boolean(full.allow_retake),
          show_answer_immediately: Boolean(full.show_answer_immediately),
          randomize_options: Boolean(full.randomize_options),
          starting_time: full.starting_time ?? (mode === 'standard' ? 0 : 20),
          time_per_question: full.time_per_question ?? (mode === 'standard' ? 0 : 20),
          time_between_questions: full.time_between_questions ?? (mode === 'standard' ? 0 : 5),
        })
        setQuizQuestions(
          (full.questions || []).map((q: QuizQuestion) => {
            const normOpts = (q.options || []).map(normalizeAdminOption)
            if (normOpts.length === 0) normOpts.push({ text: '' })
            return {
              question: q.question || '',
              image_url: q.image_url,
              image_large: Boolean(q.image_large),
              image_scale: q.image_scale,
              audio_url: q.audio_url,
              video_url: q.video_url,
              options: normOpts,
              correct_answer: q.correct_answer,
            }
          })
        )
        setShowQuizModal(true)
      }
    } catch {
      showNotification('Error loading quiz for editing', 'error')
    }
  }

  const addQuestion = () => {
    setQuizQuestions((prev) => [
      ...prev,
      {
        question: '',
        options: [{ text: '' }, { text: '' }, { text: '' }, { text: '' }],
        correct_answer: 0,
      },
    ])
  }

  const removeQuestion = (idx: number) => {
    setQuizQuestions((prev) => prev.filter((_, i) => i !== idx))
  }

  const updateQuestion = (idx: number, field: string, value: string | number | boolean | undefined) => {
    setQuizQuestions((prev) => prev.map((q, i) => (i === idx ? { ...q, [field]: value } : q)))
  }

  const addOption = (qIdx: number) => {
    setQuizQuestions((prev) =>
      prev.map((q, i) => (i === qIdx ? { ...q, options: [...q.options, { text: '' }] } : q))
    )
  }

  const removeOption = (qIdx: number, optIdx: number) => {
    setQuizQuestions((prev) =>
      prev.map((q, i) => {
        if (i !== qIdx || q.options.length <= 1) return q
        const newOpts = q.options.filter((_, idx) => idx !== optIdx)
        let nextCorrect = q.correct_answer
        if (nextCorrect === optIdx) nextCorrect = 0
        else if (nextCorrect > optIdx) nextCorrect -= 1
        return { ...q, options: newOpts, correct_answer: nextCorrect }
      })
    )
  }

  const updateOption = (qIdx: number, optIdx: number, patch: Partial<QuizOptionInput>) => {
    setQuizQuestions((prev) =>
      prev.map((q, i) => {
        if (i !== qIdx) return q
        const newOpts = [...q.options]
        newOpts[optIdx] = { ...newOpts[optIdx], ...patch }
        return { ...q, options: newOpts }
      })
    )
  }

  const handleUploadQuizMedia = async (
    targetKey: string,
    file: File,
    field: 'image_url' | 'audio_url' | 'video_url',
    qIdx: number,
    optIdx?: number
  ) => {
    setUploadingQuizMediaKey(targetKey)
    try {
      const fd = new FormData()
      fd.append('file', file)
      fd.append('type', 'quiz')
      fd.append('folder', quizUploadFolder || 'quiz-media')
      const res = await fetch('/api/upload', { method: 'POST', body: fd })
      const data = await res.json()
      if (res.ok && data.url) {
        if (optIdx === undefined) {
          updateQuestion(qIdx, field, data.url)
        } else {
          updateOption(qIdx, optIdx, { [field]: data.url })
        }
        showNotification('Media uploaded!')
      } else {
        showNotification(data.error || 'Failed to upload media', 'error')
      }
    } catch {
      showNotification('Network error uploading media', 'error')
    } finally {
      setUploadingQuizMediaKey(null)
    }
  }

  const toggleRecordQuizAudio = async (targetKey: string, qIdx: number, optIdx?: number) => {
    if (recordingMediaKey === targetKey && mediaRecorderRef.current) {
      mediaRecorderRef.current.stop()
      return
    }
    if (recordingMediaKey) {
      showNotification('Stop the current recording first', 'error')
      return
    }
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      showNotification('Microphone recording requires HTTPS or localhost with mic access', 'error')
      return
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const recorder = new MediaRecorder(stream)
      recordedChunksRef.current = []
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) recordedChunksRef.current.push(ev.data)
      }
      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop())
        setRecordingMediaKey(null)
        const blob = new Blob(recordedChunksRef.current, { type: recorder.mimeType || 'audio/webm' })
        const file = new File([blob], `voice-${Date.now()}.webm`, { type: blob.type })
        await handleUploadQuizMedia(targetKey, file, 'audio_url', qIdx, optIdx)
      }
      mediaRecorderRef.current = recorder
      setRecordingMediaKey(targetKey)
      recorder.start()
    } catch {
      showNotification('Microphone permission denied or unavailable', 'error')
      setRecordingMediaKey(null)
    }
  }

  const handleSaveQuiz = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!quizForm.title.trim()) {
      showNotification('Quiz title is required', 'error')
      return
    }
    const validQs = quizQuestions.filter((q) => {
      const hasQContent = Boolean(q.question.trim() || q.image_url || q.audio_url || q.video_url)
      const validOpts = q.options.filter((o) => Boolean(o.text.trim() || o.image_url || o.audio_url || o.video_url))
      return hasQContent && validOpts.length >= 1
    })
    if (validQs.length === 0) {
      showNotification('At least one question (text/photo/audio/video) with 1+ option is required', 'error')
      return
    }

    setSavingQuiz(true)
    try {
      const payload = {
        ...quizForm,
        questions: validQs.map((q) => ({
          ...q,
          options: q.options
            .filter((o) => Boolean(o.text.trim() || o.image_url || o.audio_url || o.video_url))
            .map((o) => ({
              text: o.text.trim(),
              image_url: o.image_url || undefined,
              image_large: o.image_url && o.image_large ? true : undefined,
              image_scale: o.image_url && o.image_scale && o.image_scale !== 100 ? o.image_scale : undefined,
              audio_url: o.audio_url || undefined,
              video_url: o.video_url || undefined,
            })),
        })),
      }

      let res: Response
      if (editingQuiz) {
        res = await fetch(`/api/quizzes/${editingQuiz.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        })
      } else {
        res = await fetch('/api/quizzes', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        })
      }

      if (res.ok) {
        showNotification(editingQuiz ? 'Quiz updated!' : 'Quiz created successfully!')
        setShowQuizModal(false)
        fetchQuizzes()
      } else {
        const err = await res.json()
        showNotification(err.error || 'Failed to save quiz', 'error')
      }
    } catch {
      showNotification('Error saving quiz', 'error')
    } finally {
      setSavingQuiz(false)
    }
  }

  // ─── Article CRUD & Photo Handlers ────────────────────────────
  const slugifyFolder = (val: string) =>
    val
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9_-]/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '')

  const openNewArticleModal = () => {
    setEditingArticle(null)
    const defaultFolder = `article-${Date.now()}`
    const todayDate = new Date().toISOString().split('T')[0]
    setArticleForm({
      id: '',
      title: '',
      description: '',
      date: todayDate,
      cover_image: '',
      folder: defaultFolder,
      html_content:
        '<article class="article-wrap">\n  <h1>Article Title</h1>\n  <p>Write or paste your HTML article content here...</p>\n</article>',
      css_content:
        '.article-wrap { max-width: 820px; margin: 0 auto; padding: 2rem 1.25rem; color: #e2e8f0; }\n.article-wrap h1 { font-size: 2rem; font-weight: 800; color: #38bdf8; margin-bottom: 1rem; }\n.article-wrap img { border-radius: 14px; max-width: 100%; height: auto; margin: 1rem 0; }',
      is_visible: true,
    })
    setArticleImages([])
    setShowArticleModal(true)
  }

  const openEditArticleModal = (art: ArticleItem) => {
    setEditingArticle(art)
    const fallbackDate = art.created_at ? art.created_at.split('T')[0] : new Date().toISOString().split('T')[0]
    setArticleForm({
      id: art.id,
      title: art.title,
      description: art.description || '',
      date: art.date || fallbackDate,
      cover_image: art.cover_image || '',
      folder: art.folder,
      html_content: art.html_content || '',
      css_content: art.css_content || '',
      is_visible: art.is_visible !== false,
    })
    setArticleImages(art.media || art.images || [])
    setShowArticleModal(true)
  }

  const handleUploadArticleCover = async (file: File | null) => {
    if (!file) return
    const targetFolder = slugifyFolder(articleForm.folder) || `article-${Date.now()}`
    if (!articleForm.folder.trim()) {
      setArticleForm((p) => ({ ...p, folder: targetFolder }))
    }
    setUploadingArticlePhoto(true)
    try {
      const fd = new FormData()
      fd.append('file', file)
      fd.append('type', 'article')
      fd.append('folder', `${targetFolder}-cover`)
      const res = await fetch('/api/upload', { method: 'POST', body: fd })
      const data = await res.json()
      if (res.ok && data.url) {
        setArticleForm((p) => ({ ...p, cover_image: data.url }))
        showNotification('Card cover uploaded!')
      } else {
        showNotification(data.error || 'Failed to upload cover', 'error')
      }
    } catch {
      showNotification('Network error uploading cover', 'error')
    } finally {
      setUploadingArticlePhoto(false)
    }
  }

  const handleToggleArticleVisibility = async (art: ArticleItem) => {
    const nextVisible = art.is_visible === false
    try {
      const res = await fetch(`/api/articles/${art.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_visible: nextVisible }),
      })
      if (res.ok) {
        setArticles((prev) => prev.map((a) => (a.id === art.id ? { ...a, is_visible: nextVisible } : a)))
        showNotification(nextVisible ? 'Article is now visible on website' : 'Article hidden from website')
      }
    } catch {
      showNotification('Failed to update article visibility', 'error')
    }
  }

  const handleUploadArticleCss = async (file: File | null) => {
    if (!file) return
    try {
      const text = await file.text()
      setArticleForm((p) => ({ ...p, css_content: text }))
      showNotification(`Loaded CSS from "${file.name}"`)
    } catch {
      showNotification('Failed to read CSS file', 'error')
    }
  }

  const handleUploadArticlePhotos = async (files: FileList | null) => {
    if (!files || files.length === 0) return
    const targetFolder = slugifyFolder(articleForm.folder) || `article-${Date.now()}`
    if (!articleForm.folder.trim()) {
      setArticleForm((p) => ({ ...p, folder: targetFolder }))
    }
    setUploadingArticlePhoto(true)
    try {
      const uploadedUrls: string[] = []
      for (const file of Array.from(files)) {
        const fd = new FormData()
        fd.append('file', file)
        fd.append('type', 'article')
        fd.append('folder', targetFolder)
        const res = await fetch('/api/upload', { method: 'POST', body: fd })
        const data = await res.json()
        if (res.ok && data.url) {
          uploadedUrls.push(data.url)
        }
      }
      if (uploadedUrls.length > 0) {
        setArticleImages((prev) => Array.from(new Set([...prev, ...uploadedUrls])))
        showNotification(`Uploaded ${uploadedUrls.length} photo(s) to folder "${targetFolder}"`)
      }
    } catch {
      showNotification('Failed to upload article photo(s)', 'error')
    } finally {
      setUploadingArticlePhoto(false)
    }
  }

  const handleDeleteArticlePhoto = async (imageUrl: string) => {
    const filename = imageUrl.split('/').pop()
    if (!filename) return
    try {
      const res = await fetch('/api/articles/images', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ folder: articleForm.folder, filename }),
      })
      if (res.ok) {
        setArticleImages((prev) => prev.filter((u) => u !== imageUrl))
        showNotification('Photo removed from article folder')
      }
    } catch {
      showNotification('Failed to delete photo', 'error')
    }
  }

  const handleSaveArticle = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!articleForm.title.trim()) {
      showNotification('Article title is required', 'error')
      return
    }
    if (editingArticle && !slugifyFolder(articleForm.id)) {
      showNotification('Article URL name cannot be empty', 'error')
      return
    }
    setSavingArticle(true)
    try {
      const url = editingArticle ? `/api/articles/${editingArticle.id}` : '/api/articles'
      const method = editingArticle ? 'PUT' : 'POST'
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(articleForm),
      })
      if (res.ok) {
        showNotification(editingArticle ? 'Article updated!' : 'Article created!')
        setShowArticleModal(false)
        fetchArticles()
      } else {
        const err = await res.json()
        showNotification(err.error || 'Failed to save article', 'error')
      }
    } catch {
      showNotification('Network error saving article', 'error')
    } finally {
      setSavingArticle(false)
    }
  }

  const handleDeleteArticle = async (art: ArticleItem) => {
    if (!confirm(`Delete article "${art.title}"?`)) return
    try {
      const res = await fetch(`/api/articles/${art.id}`, { method: 'DELETE' })
      if (res.ok) {
        showNotification('Article deleted')
        fetchArticles()
      }
    } catch {
      showNotification('Failed to delete article', 'error')
    }
  }

  const handleDeleteQuiz = async (quiz: QuizItem) => {
    if (!confirm(`Delete quiz "${quiz.title}"? This cannot be undone.`)) return
    try {
      const res = await fetch(`/api/quizzes/${quiz.id}`, { method: 'DELETE' })
      if (res.ok) {
        showNotification('Quiz deleted.')
        fetchQuizzes()
      } else {
        showNotification('Failed to delete quiz', 'error')
      }
    } catch {
      showNotification('Error deleting quiz', 'error')
    }
  }

  const handleQuizSessionControl = async (quiz: QuizItem, action: string) => {
    const labels: Record<string, string> = {
      open_registration: 'lobby opened for registrations',
      start: 'quiz started live for all waiting users',
      finish: 'quiz concluded',
      reveal_winners: 'winners and rankings revealed to participants',
      reset: 'lobby reset',
      close: 'quiz closed',
    }
    try {
      const res = await fetch(`/api/quizzes/${quiz.id}/session`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action }),
      })
      if (res.ok) {
        showNotification(`Quiz "${quiz.title}": ${labels[action] || action}!`)
        fetchQuizzes()
        if (showLeaderboard === quiz.id) {
          openLeaderboard(quiz)
        }
      } else {
        const err = await res.json()
        showNotification(err.error || 'Failed to update quiz session', 'error')
      }
    } catch {
      showNotification('Error controlling quiz session', 'error')
    }
  }

  const handleCopyQuizLink = (quizId: string) => {
    const origin = typeof window !== 'undefined' ? window.location.origin : ''
    const url = `${origin}/quiz/${quizId}`
    navigator.clipboard.writeText(url)
    setCopiedQuizLink(quizId)
    showNotification('Quiz invite link copied to clipboard!')
    setTimeout(() => setCopiedQuizLink(null), 2500)
  }

  const openLeaderboard = async (quiz: QuizItem) => {
    setShowLeaderboard(quiz.id)
    setLoadingLeaderboard(true)
    setLeaderboardData(null)
    try {
      const res = await fetch(`/api/quizzes/${quiz.id}`)
      if (res.ok) {
        const data = await res.json()
        setLeaderboardData({
          id: quiz.id,
          title: quiz.title,
          state: data.state,
          winners_revealed: Boolean(data.winners_revealed),
          participants: data.participants || [],
        })
      }
    } catch { /* ignore */ } finally {
      setLoadingLeaderboard(false)
    }
  }

  const handleMarkRead = async (id: string, read: boolean) => {
    try {
      await fetch('/api/messages', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, read }),
      })
      setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, read } : m)))
      setUnreadCount((prev) => (read ? Math.max(0, prev - 1) : prev + 1))
    } catch { /* ignore */ }
  }

  const handleDeleteMessage = async (id: string) => {
    if (!confirm('Delete this message?')) return
    try {
      const res = await fetch(`/api/messages?id=${encodeURIComponent(id)}`, { method: 'DELETE' })
      if (res.ok) {
        setMessages((prev) => {
          const wasUnread = prev.find((m) => m.id === id && !m.read)
          if (wasUnread) setUnreadCount((c) => Math.max(0, c - 1))
          return prev.filter((m) => m.id !== id)
        })
        showNotification('Message deleted.')
      }
    } catch {
      showNotification('Error deleting message', 'error')
    }
  }

  // Event Handlers
  const openNewEventModal = () => {
    setEditingEvent(null)
    setEventForm({
      title: '',
      date_mode: 'date',
      date: new Date().toISOString().split('T')[0],
      has_start_time: false,
      start_time: '10:00 AM',
      duration_days: '',
      location: 'Faculty of MIT Rooms',
      description: '',
      folder: '',
      status: 'upcoming',
      type: 'workshop',
      registration_enabled: false,
      registration_type: 'onsite',
      registration_url: '',
      max_seats: 60,
      registration_fields: cloneDefaultRegistrationFields(),
    })
    setCurrentEventImages([])
    setShowEventModal(true)
  }

  const openEditEventModal = (ev: EventItem) => {
    setEditingEvent(ev)
    const detectedMode: 'date' | 'tbd' | 'unspecified' = isDateUnspecified(ev.date)
      ? 'unspecified'
      : isDateTbd(ev.date)
      ? 'tbd'
      : 'date'
    setEventForm({
      title: ev.title,
      date_mode: detectedMode,
      date: detectedMode === 'date' ? ev.date : new Date().toISOString().split('T')[0],
      has_start_time: Boolean(ev.start_time && ev.start_time.trim()),
      start_time: ev.start_time || '10:00 AM',
      duration_days: ev.duration_days !== undefined && ev.duration_days !== null && ev.duration_days > 0 ? String(ev.duration_days) : (ev.duration_days === 0 ? '0' : ''),
      location: ev.location || 'Faculty of MIT Rooms',
      description: ev.description || '',
      folder: ev.folder || '',
      status: ev.status || 'upcoming',
      type: ev.type || 'unclassified',
      registration_enabled: Boolean(ev.registration_enabled),
      registration_type: ev.registration_type === 'external' ? 'external' : 'onsite',
      registration_url: ev.registration_url || '',
      max_seats: ev.max_seats ?? 60,
      registration_fields:
        ev.registration_fields && ev.registration_fields.length > 0
          ? ev.registration_fields.map((f) => ({ ...f }))
          : cloneDefaultRegistrationFields(),
    })
    setCurrentEventImages(ev.images || [])
    setShowEventModal(true)
  }

  const handleEventImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const input = e.currentTarget
    const selectedFiles = Array.from(input.files || [])
    if (selectedFiles.length === 0) return
    setUploadingEventImg(true)
    try {
      const folderName =
        eventForm.folder ||
        `${(eventForm.title || 'event').toLowerCase().replace(/[^a-z0-9]+/g, '_')}_${eventForm.date || Date.now()}`

      const uploadedUrls: string[] = []
      const failedFiles: Array<{ name: string; reason: string }> = []

      // Upload one at a time in the FileList order returned by the Windows picker.
      for (const file of selectedFiles) {
        if (file.size > 100 * 1024 * 1024) {
          failedFiles.push({ name: file.name, reason: 'Photos and videos must be 100 MB or smaller.' })
          continue
        }
        try {
          const fd = new FormData()
          fd.append('file', file)
          fd.append('type', 'event')
          fd.append('targetId', folderName)

          const res = await fetch('/api/upload', { method: 'POST', body: fd })
          const data = await res.json().catch(() => null)
          if (res.ok && data?.success && data?.url) {
            uploadedUrls.push(data.url)
          } else {
            const reason = typeof data?.error === 'string'
              ? data.error
              : res.status === 413
                ? 'The file is too large for the server upload limit (100 MB).'
                : res.status === 401
                  ? 'Your admin session expired. Sign in again and retry.'
                  : `The server rejected this file (HTTP ${res.status}).`
            failedFiles.push({ name: file.name, reason })
          }
        } catch (error) {
          failedFiles.push({
            name: file.name,
            reason: error instanceof Error ? error.message : 'Network or server upload error.',
          })
        }
      }

      const failureSummary = failedFiles.length > 0
        ? ` ${failedFiles.length} failed: ${failedFiles[0].name} — ${failedFiles[0].reason}`
        : ''
      if (uploadedUrls.length > 0) {
        setEventForm((prev) => ({ ...prev, folder: folderName }))
        setCurrentEventImages((prev) => [...prev, ...uploadedUrls])
        if (editingEvent) {
          setEditingEvent((prev) =>
            prev ? { ...prev, folder: folderName, images: [...(prev.images || []), ...uploadedUrls] } : null
          )
        }
        showNotification(
          `${uploadedUrls.length} of ${selectedFiles.length} media file${selectedFiles.length === 1 ? '' : 's'} uploaded in selection order.${failureSummary}`,
          failedFiles.length ? 'error' : undefined
        )
        fetchData()
      } else {
        showNotification(failedFiles[0] ? `Could not upload ${failedFiles[0].name}: ${failedFiles[0].reason}` : 'No archive media was uploaded. Try MP4, M4V, WebM, MOV, or OGV files up to 100 MB.', 'error')
      }
    } catch {
      showNotification('Error uploading archive media', 'error')
    } finally {
      setUploadingEventImg(false)
      input.value = ''
    }
  }

  const handleDeleteEventImage = async (imagePath: string) => {
    if (!confirm('Are you sure you want to delete this photo from this event?')) return
    setDeletingImage(imagePath)
    try {
      const res = await fetch(`/api/events/images?path=${encodeURIComponent(imagePath)}`, {
        method: 'DELETE',
      })
      const data = await res.json()
      if (res.ok && data.success) {
        setCurrentEventImages((prev) => prev.filter((img) => img !== imagePath))
        if (editingEvent) {
          setEditingEvent((prev) =>
            prev ? { ...prev, images: (prev.images || []).filter((img) => img !== imagePath) } : null
          )
        }
        showNotification('Photo deleted successfully.')
        fetchData()
      } else {
        showNotification(data.error || 'Failed to delete photo', 'error')
      }
    } catch (e) {
      showNotification('Error deleting photo', 'error')
    } finally {
      setDeletingImage(null)
    }
  }

  const handleReorderEventMedia = async (fromIdx: number, toIdx: number) => {
    if (
      fromIdx === toIdx ||
      fromIdx < 0 ||
      toIdx < 0 ||
      fromIdx >= currentEventImages.length ||
      toIdx >= currentEventImages.length
    ) {
      return
    }

    const nextImages = [...currentEventImages]
    const [moved] = nextImages.splice(fromIdx, 1)
    nextImages.splice(toIdx, 0, moved)

    setCurrentEventImages(nextImages)
    if (editingEvent) {
      setEditingEvent((prev) => (prev ? { ...prev, images: nextImages } : null))
      setEvents((prev) =>
        prev.map((ev) => (ev.id === editingEvent.id ? { ...ev, images: nextImages } : ev))
      )
    }

    const activeFolder = eventForm.folder || editingEvent?.folder
    if (activeFolder) {
      try {
        const res = await fetch('/api/events/images', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ folder: activeFolder, order: nextImages }),
        })
        if (!res.ok) {
          showNotification('Failed to save media order', 'error')
        }
      } catch {
        showNotification('Error saving media order', 'error')
      }
    }
  }

  handleReorderEventMediaRef.current = handleReorderEventMedia

  const startEventMediaPointerDrag = (idx: number, e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return
    if ((e.target as HTMLElement).closest('button')) return

    const startX = e.clientX
    const startY = e.clientY
    let hasMoved = false
    let targetIdx: number | null = idx

    const onPointerMove = (moveEvent: PointerEvent) => {
      const dx = moveEvent.clientX - startX
      const dy = moveEvent.clientY - startY
      if (!hasMoved && Math.hypot(dx, dy) < 5) return

      if (!hasMoved) {
        hasMoved = true
        setDraggedEventMediaIdx(idx)
      }

      const el = document
        .elementsFromPoint(moveEvent.clientX, moveEvent.clientY)
        .find((node) => node instanceof HTMLElement && node.dataset.eventMediaIdx !== undefined) as
        | HTMLElement
        | undefined

      if (el && el.dataset.eventMediaIdx !== undefined) {
        const overIdx = Number(el.dataset.eventMediaIdx)
        if (Number.isInteger(overIdx)) {
          targetIdx = overIdx
          setDragOverEventMediaIdx(overIdx)
        }
      }
    }

    const cleanup = () => {
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', onPointerUp)
      window.removeEventListener('pointercancel', cleanup)
      setDraggedEventMediaIdx(null)
      setDragOverEventMediaIdx(null)
    }

    const onPointerUp = () => {
      if (hasMoved && targetIdx !== null && targetIdx !== idx) {
        handleReorderEventMediaRef.current(idx, targetIdx)
      }
      cleanup()
    }

    window.addEventListener('pointermove', onPointerMove)
    window.addEventListener('pointerup', onPointerUp)
    window.addEventListener('pointercancel', cleanup)
  }

  const handleSaveEvent = async (e: React.FormEvent) => {
    e.preventDefault()
    if (eventForm.has_start_time) {
      if (!isValidStrictTime(eventForm.start_time)) {
        showNotification(
          'Starts At must strictly follow hh:mm AM/PM format (e.g. 10:00 AM, 02:30 PM)',
          'error'
        )
        return
      }
    }

    const rawDays = eventForm.duration_days
    const parsedDays =
      rawDays === '' || rawDays === null || rawDays === undefined
        ? 0
        : Math.max(0, parseInt(String(rawDays), 10) || 0)

    const resolvedDate =
      eventForm.date_mode === 'unspecified'
        ? 'unspecified'
        : eventForm.date_mode === 'tbd'
        ? 'TBD'
        : eventForm.date

    if (eventForm.registration_enabled && eventForm.registration_type === 'external') {
      const trimmedUrl = eventForm.registration_url.trim()
      if (!trimmedUrl || !/^https?:\/\/.+/i.test(trimmedUrl)) {
        showNotification('Please enter a valid external registration URL (starting with http:// or https://)', 'error')
        return
      }
    }

    const payload = {
      title: eventForm.title,
      date: resolvedDate,
      duration_days: parsedDays,
      start_time: eventForm.has_start_time ? eventForm.start_time.trim() : '',
      location: eventForm.location,
      description: eventForm.description,
      folder: eventForm.folder,
      status: eventForm.status,
      type: eventForm.type,
      registration_enabled: eventForm.registration_enabled,
      registration_type: eventForm.registration_type,
      registration_url: eventForm.registration_type === 'external' ? eventForm.registration_url.trim() : '',
      max_seats: Math.max(1, Math.floor(Number(eventForm.max_seats)) || 60),
      registration_fields: eventForm.registration_fields,
      media_order: currentEventImages,
    }

    try {
      if (editingEvent) {
        const res = await fetch(`/api/events/${editingEvent.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        })
        if (res.ok) {
          showNotification(`Event "${eventForm.title}" updated successfully!`)
          setShowEventModal(false)
          fetchData()
        } else {
          showNotification('Failed to update event', 'error')
        }
      } else {
        const res = await fetch('/api/events', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        })
        if (res.ok) {
          showNotification(`Event "${eventForm.title}" added to calendar!`)
          setShowEventModal(false)
          fetchData()
        } else {
          showNotification('Failed to create event', 'error')
        }
      }
    } catch (e) {
      showNotification('Error saving event', 'error')
    }
  }

  const handleDeleteEvent = async (ev: EventItem) => {
    if (!confirm(`Are you sure you want to delete event "${ev.title}"?`)) return
    try {
      const res = await fetch(`/api/events/${ev.id}`, {
        method: 'DELETE',
      })
      if (res.ok) {
        showNotification(`Event "${ev.title}" deleted successfully.`)
        fetchData()
      } else {
        showNotification('Failed to delete event', 'error')
      }
    } catch (e) {
      showNotification('Error deleting event', 'error')
    }
  }

  const toggleEventStatus = async (ev: EventItem) => {
    if (ev.status === 'unspecified') {
      showNotification('Status is set to Unspecified. Open Edit Event to change it.', 'error')
      return
    }
    const statusCycle: Record<string, string> = {
      upcoming: 'started',
      started: 'completed',
      completed: 'upcoming',
    }
    const newStatus = statusCycle[ev.status || 'upcoming'] || 'upcoming'
    try {
      const res = await fetch(`/api/events/${ev.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      })
      if (res.ok) {
        showNotification(`Event "${ev.title}" marked as ${newStatus}!`)
        fetchData()
      }
    } catch (e) {
      showNotification('Error updating event status', 'error')
    }
  }

  // Participants & Inscription Management Handlers
  const getEmptyParticipantValues = (fields?: RegistrationField[]) => {
    const resolved = fields && fields.length > 0 ? fields : cloneDefaultRegistrationFields()
    const initial: Record<string, string> = {}
    resolved.forEach((f) => {
      initial[f.id] = ''
    })
    return initial
  }

  const openParticipantsModal = async (ev: EventItem) => {
    setSelectedEventForParticipants(ev)
    setShowParticipantsModal(true)
    setLoadingParticipants(true)
    setShowAddParticipantForm(false)
    setNewParticipantValues(getEmptyParticipantValues(ev.registration_fields))
    setNewParticipantCaption('')
    try {
      const res = await fetch(`/api/events/${ev.id}/participants`)
      if (res.ok) {
        const data = await res.json()
        setParticipantsList(data.participants || [])
        if (Array.isArray(data.registration_fields)) {
          setSelectedEventForParticipants((prev) =>
            prev ? { ...prev, registration_fields: data.registration_fields } : prev
          )
          setNewParticipantValues(getEmptyParticipantValues(data.registration_fields))
        }
      } else {
        setParticipantsList(ev.registered_participants || [])
      }
    } catch {
      setParticipantsList(ev.registered_participants || [])
    } finally {
      setLoadingParticipants(false)
    }
  }

  const getBaseUrl = () => {
    if (process.env.NEXT_PUBLIC_SITE_URL) {
      return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, '')
    }
    if (typeof window !== 'undefined') {
      return window.location.origin
    }
    return ''
  }

  const handleCopyInviteLink = (eventId: string) => {
    const origin = getBaseUrl()
    const url = `${origin}/events/${eventId}/register`
    navigator.clipboard.writeText(url)
    setCopiedLink(true)
    showNotification('Event invitation link copied to clipboard!')
    setTimeout(() => setCopiedLink(false), 2500)
  }

  const handleToggleRegistration = async (ev: EventItem) => {
    const updatedStatus = !ev.registration_enabled
    try {
      const res = await fetch(`/api/events/${ev.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ registration_enabled: updatedStatus }),
      })
      if (res.ok) {
        showNotification(
          `Registration for "${ev.title}" is now ${updatedStatus ? 'enabled' : 'disabled'}.`
        )
        fetchData()
        if (selectedEventForParticipants && selectedEventForParticipants.id === ev.id) {
          setSelectedEventForParticipants({
            ...selectedEventForParticipants,
            registration_enabled: updatedStatus,
          })
        }
      }
    } catch {
      showNotification('Error updating registration status', 'error')
    }
  }

  const handleAddParticipant = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedEventForParticipants) return
    const hasAnyValue =
      Object.values(newParticipantValues).some((v) => v.trim().length > 0) ||
      newParticipantCaption.trim().length > 0
    if (!hasAnyValue) {
      showNotification('Please fill in at least one field before adding an attendee.', 'error')
      return
    }
    setAddingParticipant(true)
    try {
      const res = await fetch(`/api/events/${selectedEventForParticipants.id}/participants`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          values: newParticipantValues,
          caption: newParticipantCaption,
        }),
      })
      const data = await res.json()
      if (res.ok && data.success) {
        setParticipantsList((prev) => [...prev, data.participant])
        setNewParticipantValues(getEmptyParticipantValues(selectedEventForParticipants.registration_fields))
        setNewParticipantCaption('')
        setShowAddParticipantForm(false)
        showNotification(`Attendee "${data.participant.name || 'Entry'}" registered successfully!`)
        fetchData()
      } else {
        showNotification(data.error || 'Failed to add attendee', 'error')
      }
    } catch {
      showNotification('Error registering attendee', 'error')
    } finally {
      setAddingParticipant(false)
    }
  }

  const handleDeleteParticipant = async (participantId: string) => {
    if (!selectedEventForParticipants) return
    if (!confirm('Are you sure you want to remove this participant from this event?')) return
    try {
      const res = await fetch(
        `/api/events/${selectedEventForParticipants.id}/participants?participantId=${participantId}`,
        { method: 'DELETE' }
      )
      const data = await res.json()
      if (res.ok && data.success) {
        setParticipantsList((prev) => prev.filter((p) => p.id !== participantId))
        showNotification('Participant removed from event.')
        fetchData()
      } else {
        showNotification(data.error || 'Failed to remove participant', 'error')
      }
    } catch {
      showNotification('Error removing participant', 'error')
    }
  }

  // Member Handlers
  const openNewMemberModal = () => {
    setRecruitmentApplicantToAccept(null)
    setEditingMember(null)
    const nextId = members.reduce((max, m) => Math.max(max, Number(m.id) || 0), 0) + 1
    setMemberForm({
      name: '',
      email: '',
      position: 'CSS Member',
      description: '',
      image: `/images/members/${nextId}.jpg`,
      board: 'normal',
      socials: { facebook: '', instagram: '', twitter: '', linkedin: '' },
      points: 0,
      notes: '',
    })
    setShowMemberSocials(false)
    setShowMemberModal(true)
  }

  const openEditMemberModal = (mem: MemberItem) => {
    setRecruitmentApplicantToAccept(null)
    setEditingMember(mem)
    const resolvedBoard: 'executive' | 'normal' =
      mem.board === 'executive' || mem.board === 'normal'
        ? mem.board
        : mem.id <= 4
        ? 'executive'
        : 'normal'
    const existingSocials = {
      facebook: mem.socials?.facebook || '',
      instagram: mem.socials?.instagram || '',
      twitter: mem.socials?.twitter || '',
      linkedin: mem.socials?.linkedin || '',
    }
    setMemberForm({
      name: mem.name,
      email: mem.email || '',
      position: mem.position || mem.postion || 'CSS Member',
      description: mem.description || '',
      image: mem.image ?? `/images/members/${mem.id}.jpg`,
      board: resolvedBoard,
      socials: existingSocials,
      points: Number.isFinite(Number(mem.points)) ? Math.round(Number(mem.points)) : 0,
      notes: mem.notes || '',
    })
    setShowMemberSocials(
      Boolean(
        existingSocials.facebook ||
          existingSocials.instagram ||
          existingSocials.twitter ||
          existingSocials.linkedin
      )
    )
    setShowMemberModal(true)
  }

  const handleQuickUpdateMember = async (
    mem: MemberItem,
    patch: { points?: number; notes?: string },
    toastMsg?: string
  ) => {
    setSavingMemberQuickId(mem.id)
    try {
      const res = await fetch(`/api/members/${mem.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch),
      })
      if (res.ok) {
        const data = await res.json()
        const updated = data.member
        setMembers((prev) =>
          prev.map((m) =>
            m.id === mem.id
              ? {
                  ...m,
                  points: updated.points ?? patch.points ?? m.points,
                  notes: updated.notes ?? patch.notes ?? m.notes,
                  point_history: Array.isArray(updated.point_history) ? updated.point_history : m.point_history,
                }
              : m
          )
        )
        if (toastMsg) showNotification(toastMsg)
      } else {
        showNotification('Failed to update member', 'error')
      }
    } catch {
      showNotification('Error updating member', 'error')
    } finally {
      setSavingMemberQuickId(null)
    }
  }

  const handleMemberImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploadingMemberImg(true)
    try {
      const targetId = editingMember
        ? String(editingMember.id)
        : String(members.reduce((max, m) => Math.max(max, Number(m.id) || 0), 0) + 1)

      const fd = new FormData()
      fd.append('file', file)
      fd.append('type', 'member')
      fd.append('targetId', targetId)

      const res = await fetch('/api/upload', { method: 'POST', body: fd })
      const data = await res.json()
      if (res.ok && data.success) {
        setMemberForm((prev) => ({ ...prev, image: data.url }))
        showNotification('Member photo uploaded!')
      } else {
        showNotification(data.error || 'Failed to upload member photo', 'error')
      }
    } catch {
      showNotification('Error uploading member photo', 'error')
    } finally {
      setUploadingMemberImg(false)
    }
  }

  const handleSaveMember = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      if (editingMember) {
        const res = await fetch(`/api/members/${editingMember.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(memberForm),
        })
        if (res.ok) {
          showNotification(`Member "${memberForm.name}" updated successfully!`)
          setShowMemberModal(false)
          fetchData()
        } else {
          showNotification('Failed to update member', 'error')
        }
      } else {
        const res = await fetch('/api/members', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(memberForm),
        })
        if (res.ok) {
          const result = await res.json()
          if (recruitmentApplicantToAccept) {
            try {
              const decisionRes = await fetch('/api/recruitment', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  id: recruitmentApplicantToAccept.id,
                  status: 'accepted',
                  member_id: result.member?.id,
                }),
              })
              const decisionData = await decisionRes.json().catch(() => ({}))
              if (decisionRes.ok) {
                setApplications((prev) => prev.map((app) => app.id === recruitmentApplicantToAccept.id ? decisionData.application : app))
                showNotification(`${memberForm.name} was added to the team and the application was accepted.`)
              } else {
                showNotification(`${memberForm.name} was added, but the application decision could not be saved. Refresh the recruitment tab and check its status before taking another action.`, 'error')
              }
            } catch {
              showNotification(`${memberForm.name} was added, but the application decision could not be confirmed. Refresh the recruitment tab and check its status before taking another action.`, 'error')
            }
            setRecruitmentApplicantToAccept(null)
            void fetchRecruitment()
          } else {
            showNotification(`Member "${memberForm.name}" added to team!`)
          }
          setShowMemberModal(false)
          void fetchData()
        } else {
          const data = await res.json().catch(() => ({}))
          showNotification(data.error || 'Failed to add member', 'error')
        }
      }
    } catch (e) {
      showNotification('Error saving member', 'error')
    }
  }

  const handleDeleteMember = async (mem: MemberItem) => {
    if (!confirm(`Are you sure you want to remove member "${mem.name}" from the club?`)) return
    try {
      const res = await fetch(`/api/members/${mem.id}`, {
        method: 'DELETE',
      })
      if (res.ok) {
        showNotification(`Member "${mem.name}" removed successfully.`)
        fetchData()
      } else {
        showNotification('Failed to remove member', 'error')
      }
    } catch (e) {
      showNotification('Error removing member', 'error')
    }
  }

  // Filter calculations
  const upcomingEvents = events.filter((e) => e.status === 'upcoming')
  const startedEvents = events.filter((e) => e.status === 'started')
  const completedEvents = events.filter((e) => e.status === 'completed')
  const unspecifiedEvents = events.filter((e) => e.status === 'unspecified')

  const filteredEventsList = events
    .filter((e) => {
      const q = searchEvent.trim().toLowerCase()
      if (q) {
        const durDays = e.duration_days ?? 0
        const durationLabel = durDays > 0 ? `${durDays} day ${durDays} days` : 'none 0'
        const dateLabel = isDateTbd(e.date)
          ? 'tbd to be determined'
          : (e.date || '').toLowerCase()
        const matchesSearch =
          (e.title || '').toLowerCase().includes(q) ||
          (e.description || '').toLowerCase().includes(q) ||
          (e.location || '').toLowerCase().includes(q) ||
          dateLabel.includes(q) ||
          durationLabel.includes(q) ||
          (e.status || '').toLowerCase().includes(q) ||
          (e.type || '').toLowerCase().includes(q)
        if (!matchesSearch) return false
      }

      if (eventFilter === 'upcoming' && e.status !== 'upcoming') return false
      if (eventFilter === 'started' && e.status !== 'started') return false
      if (eventFilter === 'completed' && e.status !== 'completed') return false
      if (eventFilter === 'unspecified' && e.status !== 'unspecified') return false

      if (eventTypeFilter !== 'all') {
        const eType = e.type || 'unclassified'
        if (eType !== eventTypeFilter) return false
      }

      return true
    })
    .sort((a, b) => {
      const aTbd = isDateTbd(a.date)
      const bTbd = isDateTbd(b.date)
      if (aTbd && !bTbd) return -1
      if (!aTbd && bTbd) return 1
      if (aTbd && bTbd) return (Number(b.id) || 0) - (Number(a.id) || 0)

      const ta = Date.parse(a.date || '')
      const tb = Date.parse(b.date || '')
      if (!isNaN(ta) && !isNaN(tb) && ta !== tb) return tb - ta
      if (!isNaN(tb) && isNaN(ta)) return 1
      if (!isNaN(ta) && isNaN(tb)) return -1
      return (Number(b.id) || 0) - (Number(a.id) || 0)
    })

  // Keep the top horizontal scrollbar width synced with the actual Events table width
  useEffect(() => {
    if (activeTab !== 'events') return
    const syncWidth = () => {
      if (eventsTableRef.current && eventsTopTrackRef.current) {
        eventsTopTrackRef.current.style.width = `${eventsTableRef.current.scrollWidth}px`
      }
    }
    syncWidth()
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(syncWidth) : null
    if (observer && eventsTableRef.current) {
      observer.observe(eventsTableRef.current)
    }
    window.addEventListener('resize', syncWidth)
    return () => {
      observer?.disconnect()
      window.removeEventListener('resize', syncWidth)
    }
  }, [activeTab, filteredEventsList.length])

  // Live countdown ticker in Admin Quizzes tab when any quiz is running
  useEffect(() => {
    if (activeTab !== 'quizzes') return
    const hasStartedQuiz = quizzes.some((q) => q.state === 'started')
    if (!hasStartedQuiz) return
    setAdminQuizNowMs(Date.now())
    const timer = window.setInterval(() => setAdminQuizNowMs(Date.now()), 250)
    return () => window.clearInterval(timer)
  }, [activeTab, quizzes])

  const filteredMembersList = members.filter((m) => {
    const role = m.position || m.postion || ''
    return (
      (m.name || '').toLowerCase().includes(searchMember.toLowerCase()) ||
      role.toLowerCase().includes(searchMember.toLowerCase()) ||
      (m.email || '').toLowerCase().includes(searchMember.toLowerCase())
    )
  })

  const filteredApplications = applications.filter((application) => {
    const isPending = !application.status || application.status === 'pending'
    const matchesView = recruitmentView === 'pending' ? isPending : !isPending
    const query = searchApplication.trim().toLowerCase()
    return matchesView && (
      !query ||
      application.full_name.toLowerCase().includes(query) ||
      application.degree.toLowerCase().includes(query) ||
      application.email.toLowerCase().includes(query)
    )
  })
  const pendingApplicationCount = applications.filter((application) => !application.status || application.status === 'pending').length
  const historyApplicationCount = applications.length - pendingApplicationCount

  // Login Screen
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col justify-center items-center px-4 sm:px-6 lg:px-8 relative selection:bg-cyan-500 selection:text-slate-900">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-md w-full bg-[#0e1e2e] border border-slate-700/80 rounded-2xl shadow-2xl p-8 relative z-10">
          <div className="text-center mb-6">
            <div className="inline-flex w-16 h-16 items-center justify-center drop-shadow-md mb-4 rounded-2xl overflow-hidden">
              <Image
                src={logo}
                alt="CSSC Emblem"
                width={60}
                height={60}
                className="object-contain rounded-2xl"
              />
            </div>
            <h1 className="text-2xl font-headline font-black text-white tracking-tight">
              CSSC Portal
            </h1>
            <p className="text-xs font-mono text-cyan-400 mt-1 uppercase tracking-wider">
              University of Saida Dr. Moulay Tahar
            </p>
            <p className="text-xs text-slate-400 mt-0.5">
              Faculty of MIT · Scientific Club Management
            </p>
          </div>

          {loginError && (
            <div className="mb-4 p-3 rounded-xl bg-rose-950/50 border border-rose-800 text-rose-200 text-xs flex items-center gap-2">
              <WarningCircle size={18} className="shrink-0 text-rose-400" />
              <span>{loginError}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-mono text-slate-300 uppercase mb-1 font-semibold">
                Username
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                  <User size={18} />
                </span>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter username"
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-900/90 border border-slate-700 rounded-xl text-white text-sm focus:outline-none focus:border-cyan-400 font-mono transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-mono text-slate-300 uppercase mb-1 font-semibold">
                Password
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                  <LockKey size={18} />
                </span>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-900/90 border border-slate-700 rounded-xl text-white text-sm focus:outline-none focus:border-cyan-400 font-mono transition-colors"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoggingIn}
              className="w-full py-3 bg-gradient-to-r from-cyan-500 to-cyan-400 text-slate-950 font-headline font-bold rounded-xl hover:from-cyan-400 hover:to-cyan-300 transition-all shadow-lg active:scale-98 disabled:opacity-50 text-sm tracking-wide uppercase"
            >
              {isLoggingIn ? 'Authenticating...' : 'Sign In to Dashboard'}
            </button>
          </form>

          <div className="mt-6 text-center border-t border-slate-800 pt-4">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-cyan-400 font-mono transition-colors"
            >
              <ArrowLeft size={14} />
              <span>Back to Club Website</span>
            </Link>
          </div>
        </div>
      </div>
    )
  }

  // Authenticated Admin Dashboard
  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-800 flex flex-col font-body">
      {/* Admin Top Header Bar */}
      <header className="bg-[#0e1e2e] text-white border-b border-slate-800 sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="relative w-10 h-10 rounded-xl overflow-hidden bg-[#08121d] border border-cyan-400/40 p-1 flex items-center justify-center shrink-0">
              <Image
                src={logo}
                alt="CSSC Emblem"
                width={34}
                height={34}
                className="object-contain"
              />
            </div>
            <div>
              <h1 className="font-headline font-black text-lg tracking-tight text-white leading-none">
                CSSC Administration
              </h1>
              <p className="text-xs text-slate-400 mt-1">
                Faculty of MIT · University of Saida Dr. Moulay Tahar
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-mono transition-colors"
            >
              <span>Live Site</span>
              <ArrowSquareOut size={14} />
            </Link>

            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-950/80 hover:bg-rose-900 border border-rose-800 text-rose-200 text-xs font-mono transition-colors cursor-pointer"
              title="Sign out of administration"
            >
              <SignOut size={14} />
              <span>Logout</span>
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center gap-2 border-t border-slate-800/80 pt-1 font-mono text-xs overflow-x-auto whitespace-nowrap no-scrollbar">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-4 py-2.5 font-bold border-b-2 transition-colors flex items-center gap-1.5 ${
              activeTab === 'overview'
                ? 'border-cyan-400 text-cyan-400'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <ShieldCheck size={16} />
            <span>Overview & Stats</span>
          </button>
          <button
            onClick={() => setActiveTab('events')}
            className={`px-4 py-2.5 font-bold border-b-2 transition-colors flex items-center gap-1.5 ${
              activeTab === 'events'
                ? 'border-cyan-400 text-cyan-400'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <CalendarBlank size={16} />
            <span>Manage Events ({events.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('articles')}
            className={`px-4 py-2.5 font-bold border-b-2 transition-colors flex items-center gap-1.5 ${
              activeTab === 'articles'
                ? 'border-cyan-400 text-cyan-400'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <Newspaper size={16} />
            <span>Articles ({articles.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('members')}
            className={`px-4 py-2.5 font-bold border-b-2 transition-colors flex items-center gap-1.5 ${
              activeTab === 'members'
                ? 'border-cyan-400 text-cyan-400'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <Users size={16} />
            <span>Manage Members ({members.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('quizzes')}
            className={`px-4 py-2.5 font-bold border-b-2 transition-colors flex items-center gap-1.5 ${
              activeTab === 'quizzes'
                ? 'border-cyan-400 text-cyan-400'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <Lightning size={16} />
            <span>Quizzes ({quizzes.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('duels')}
            className={`px-4 py-2.5 font-bold border-b-2 transition-colors flex items-center gap-1.5 ${
              activeTab === 'duels'
                ? 'border-cyan-400 text-cyan-400'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <Sword size={16} />
            <span>Countdown Duel ({duels.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('messages')}
            className={`px-4 py-2.5 font-bold border-b-2 transition-colors flex items-center gap-1.5 ${
              activeTab === 'messages'
                ? 'border-cyan-400 text-cyan-400'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <ChatText size={16} />
            <span>
              Messages
              {unreadCount > 0 && (
                <span className="ml-1.5 inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-cyan-500 text-slate-900 text-[10px] font-black">
                  {unreadCount}
                </span>
              )}
            </span>
          </button>
          <button
            onClick={() => setActiveTab('recruitment')}
            className={`px-4 py-2.5 font-bold border-b-2 transition-colors flex items-center gap-1.5 ${
              activeTab === 'recruitment'
                ? 'border-cyan-400 text-cyan-400'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <FolderUser size={16} />
            <span>
              Recruitment ({pendingApplicationCount})
              <span className={`ml-1.5 inline-flex items-center px-1.5 py-0.2 rounded-full text-[9px] font-bold uppercase ${
                recruitmentOpen ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'
              }`}>
                {recruitmentOpen ? 'OPEN' : 'CLOSED'}
              </span>
            </span>
          </button>
          <button
            onClick={() => {
              setActiveTab('antispam')
              fetchAntiSpam()
            }}
            className={`px-4 py-2.5 font-bold border-b-2 transition-colors flex items-center gap-1.5 ${
              activeTab === 'antispam'
                ? 'border-cyan-400 text-cyan-400'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <LockKey size={16} />
            <span>
              Anti-Spam
              <span className={`ml-1.5 inline-flex items-center px-1.5 py-0.2 rounded-full text-[9px] font-bold uppercase ${
                antiSpamSettings.enabled ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-600/30 text-slate-400'
              }`}>
                {antiSpamSettings.enabled ? 'ON' : 'OFF'}
              </span>
            </span>
          </button>
          <button
            onClick={() => setActiveTab('qrcode')}
            className={`px-4 py-2.5 font-bold border-b-2 transition-colors flex items-center gap-1.5 ${
              activeTab === 'qrcode'
                ? 'border-cyan-400 text-cyan-400'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <QrCode size={16} />
            <span>QR Generator</span>
          </button>
        </div>
      </header>

      {/* Action Notification Toast */}
      {actionMessage && (
        <div className="fixed bottom-6 right-6 z-50 animate-bounce">
          <div
            className={`px-4 py-3 rounded-xl shadow-xl border text-sm font-medium flex items-center gap-2 ${
              actionMessage.type === 'success'
                ? 'bg-emerald-900 text-emerald-100 border-emerald-700'
                : 'bg-rose-900 text-rose-100 border-rose-700'
            }`}
          >
            <CheckCircle size={18} weight="fill" />
            <span>{actionMessage.text}</span>
          </div>
        </div>
      )}

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-grow w-full">
        {loading ? (
          <div className="py-20 text-center font-mono text-slate-500">
            <div className="w-8 h-8 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            Loading club data...
          </div>
        ) : (
          <>
            {/* TAB: OVERVIEW */}
            {activeTab === 'overview' && (
              <div className="space-y-8">
                {/* Stats Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
                    <div className="flex items-center justify-between text-slate-500 mb-2">
                      <span className="text-xs font-mono uppercase tracking-wider font-semibold">Total Workshops</span>
                      <CalendarBlank size={20} className="text-[#0e7490]" />
                    </div>
                    <div className="text-3xl font-headline font-black text-[#0e1e2e]">{events.length}</div>
                    <p className="text-xs text-slate-500 mt-1">Organized in academic calendar</p>
                  </div>

                  <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
                    <div className="flex items-center justify-between text-slate-500 mb-2">
                      <span className="text-xs font-mono uppercase tracking-wider font-semibold">Upcoming Sessions</span>
                      <Clock size={20} className="text-emerald-600" />
                    </div>
                    <div className="text-3xl font-headline font-black text-emerald-600">{upcomingEvents.length}</div>
                    <p className="text-xs text-slate-500 mt-1">Ready for student registrations</p>
                  </div>

                  <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
                    <div className="flex items-center justify-between text-slate-500 mb-2">
                      <span className="text-xs font-mono uppercase tracking-wider font-semibold">Completed Events</span>
                      <CheckCircle size={20} className="text-cyan-600" />
                    </div>
                    <div className="text-3xl font-headline font-black text-[#0e1e2e]">{completedEvents.length}</div>
                    <p className="text-xs text-slate-500 mt-1">Archived with galleries</p>
                  </div>

                  <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
                    <div className="flex items-center justify-between text-slate-500 mb-2">
                      <span className="text-xs font-mono uppercase tracking-wider font-semibold">Club Members</span>
                      <Users size={20} className="text-[#0e7490]" />
                    </div>
                    <div className="text-3xl font-headline font-black text-[#0e1e2e]">{members.length}</div>
                    <p className="text-xs text-slate-500 mt-1">Enrolled students & board</p>
                  </div>
                </div>

                {/* Quick Actions & University ISO Accreditation Info */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Left: Quick Actions */}
                  <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
                    <h2 className="text-lg font-headline font-bold text-[#0e1e2e] mb-4 flex items-center gap-2">
                      <Sparkle size={20} className="text-cyan-600" />
                      <span>Quick Management Shortcuts</span>
                    </h2>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <button
                        onClick={openNewEventModal}
                        className="p-4 rounded-xl border-2 border-dashed border-cyan-400/80 bg-cyan-50/50 hover:bg-cyan-50 flex items-center gap-3 text-left transition-colors group"
                      >
                        <div className="w-10 h-10 rounded-lg bg-cyan-500 text-slate-950 flex items-center justify-center shrink-0 font-bold group-hover:scale-105 transition-transform">
                          <Plus size={20} weight="bold" />
                        </div>
                        <div>
                          <div className="font-bold text-sm text-[#0e1e2e]">Add New Workshop / Event</div>
                          <div className="text-xs text-slate-500">Create an upcoming session with ISO date</div>
                        </div>
                      </button>

                      <button
                        onClick={openNewMemberModal}
                        className="p-4 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/80 hover:bg-slate-100 flex items-center gap-3 text-left transition-colors group"
                      >
                        <div className="w-10 h-10 rounded-lg bg-slate-800 text-white flex items-center justify-center shrink-0 font-bold group-hover:scale-105 transition-transform">
                          <Plus size={20} weight="bold" />
                        </div>
                        <div>
                          <div className="font-bold text-sm text-[#0e1e2e]">Add Club Member</div>
                          <div className="text-xs text-slate-500">Register student to team roster</div>
                        </div>
                      </button>
                    </div>

                    {/* Next Upcoming Event Spotlight */}
                    <div className="mt-6 pt-6 border-t border-slate-100">
                      <div className="text-xs font-mono font-bold uppercase text-slate-500 mb-2">
                        Next Scheduled Workshop Spotlight
                      </div>
                      {upcomingEvents.length > 0 ? (
                        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-4">
                          <div>
                            <div className="font-bold text-base text-[#0e1e2e]">{upcomingEvents[0].title}</div>
                            <div className="text-xs text-slate-600 flex items-center gap-2 mt-1 font-mono">
                              <span className="text-cyan-700 font-semibold">{upcomingEvents[0].date}</span>
                              <span>·</span>
                              <span>{upcomingEvents[0].location}</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => openEditEventModal(upcomingEvents[0])}
                              className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-mono font-semibold hover:bg-slate-50"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => toggleEventStatus(upcomingEvents[0])}
                              className="px-3 py-1.5 bg-cyan-600 text-white rounded-lg text-xs font-mono font-semibold hover:bg-cyan-700"
                            >
                              Mark Completed
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="text-xs text-slate-500 italic p-4 rounded-xl bg-slate-50">
                          No upcoming events scheduled right now. Click &quot;Add New Workshop&quot; to schedule one!
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Right: Institutional Accreditation details */}
                  <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-2 text-emerald-600 mb-2">
                        <ShieldCheck size={22} weight="fill" />
                        <span className="font-headline font-bold text-sm uppercase tracking-wide">
                          Institutional Accreditation
                        </span>
                      </div>
                      <div className="text-xs text-slate-600 space-y-2 mt-3 font-mono">
                        <div>
                          <strong className="text-slate-900 block">Host Institution:</strong>
                          University of Saida Dr. Moulay Tahar
                        </div>
                        <div>
                          <strong className="text-slate-900 block">Affiliated Faculty:</strong>
                          Faculty of MIT (Mathematics, Computer Science, Telecommunications)
                        </div>
                        <div>
                          <strong className="text-slate-900 block">MESRS Club Reg. ID:</strong>
                          MESRS/UNIV-SAIDA/CS-2024-09
                        </div>
                        <div>
                          <strong className="text-slate-900 block">Quality Standard:</strong>
                          ISO 8601 (Timestamps) & ISO 9001:2015
                        </div>
                      </div>
                    </div>

                    <div className="mt-6 pt-4 border-t border-slate-100">
                      <a
                        href="https://www.univ-saida.dz"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full inline-flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-slate-900 text-white hover:bg-slate-800 text-xs font-mono transition-colors"
                      >
                        <Buildings size={14} />
                        <span>Visit univ-saida.dz</span>
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB: EVENTS MANAGEMENT */}
            {activeTab === 'events' && (
              <div className="space-y-6">
                {/* Header Controls */}
                <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                        <MagnifyingGlass size={16} />
                      </span>
                      <input
                        type="text"
                        value={searchEvent}
                        onChange={(e) => setSearchEvent(e.target.value)}
                        placeholder="Search title, date, duration, location..."
                        className="pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:border-cyan-500 w-72"
                      />
                    </div>

                    <div className="flex flex-wrap items-center bg-slate-100 rounded-xl p-1 text-xs font-mono">
                      <button
                        onClick={() => setEventFilter('all')}
                        className={`px-3 py-1 rounded-lg font-semibold ${
                          eventFilter === 'all' ? 'bg-white shadow-xs text-slate-900' : 'text-slate-600'
                        }`}
                      >
                        All ({events.length})
                      </button>
                      <button
                        onClick={() => setEventFilter('upcoming')}
                        className={`px-3 py-1 rounded-lg font-semibold ${
                          eventFilter === 'upcoming' ? 'bg-white shadow-xs text-emerald-700' : 'text-slate-600'
                        }`}
                      >
                        Upcoming ({upcomingEvents.length})
                      </button>
                      <button
                        onClick={() => setEventFilter('started')}
                        className={`px-3 py-1 rounded-lg font-semibold ${
                          eventFilter === 'started' ? 'bg-white shadow-xs text-amber-700 font-bold' : 'text-slate-600'
                        }`}
                      >
                        Started ({startedEvents.length})
                      </button>
                      <button
                        onClick={() => setEventFilter('completed')}
                        className={`px-3 py-1 rounded-lg font-semibold ${
                          eventFilter === 'completed' ? 'bg-white shadow-xs text-slate-900' : 'text-slate-600'
                        }`}
                      >
                        Completed ({completedEvents.length})
                      </button>
                      <button
                        onClick={() => setEventFilter('unspecified')}
                        className={`px-3 py-1 rounded-lg font-semibold ${
                          eventFilter === 'unspecified' ? 'bg-white shadow-xs text-violet-700 font-bold' : 'text-slate-600'
                        }`}
                      >
                        Unspecified ({unspecifiedEvents.length})
                      </button>
                    </div>

                    {/* Type Filter Pills */}
                    <div className="flex items-center bg-slate-100 rounded-xl p-1 text-xs font-mono">
                      <button
                        onClick={() => setEventTypeFilter('all')}
                        className={`px-3 py-1 rounded-lg font-semibold ${
                          eventTypeFilter === 'all' ? 'bg-white shadow-xs text-slate-900' : 'text-slate-600'
                        }`}
                      >
                        All Types
                      </button>
                      <button
                        onClick={() => setEventTypeFilter('workshop')}
                        className={`px-3 py-1 rounded-lg font-semibold ${
                          eventTypeFilter === 'workshop' ? 'bg-white shadow-xs text-cyan-700' : 'text-slate-600'
                        }`}
                      >
                        Workshops
                      </button>
                      <button
                        onClick={() => setEventTypeFilter('bootcamp')}
                        className={`px-3 py-1 rounded-lg font-semibold ${
                          eventTypeFilter === 'bootcamp' ? 'bg-white shadow-xs text-purple-700' : 'text-slate-600'
                        }`}
                      >
                        Bootcamps
                      </button>
                      <button
                        onClick={() => setEventTypeFilter('news')}
                        className={`px-3 py-1 rounded-lg font-semibold ${
                          eventTypeFilter === 'news' ? 'bg-white shadow-xs text-emerald-700' : 'text-slate-600'
                        }`}
                      >
                        News
                      </button>
                      <button
                        onClick={() => setEventTypeFilter('unclassified')}
                        className={`px-3 py-1 rounded-lg font-semibold ${
                          eventTypeFilter === 'unclassified' ? 'bg-white shadow-xs text-slate-800' : 'text-slate-600'
                        }`}
                      >
                        Unclassified
                      </button>
                    </div>
                  </div>

                  <button
                    onClick={openNewEventModal}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-cyan-600 text-white font-mono text-xs font-bold hover:bg-cyan-700 transition-colors shadow-xs"
                  >
                    <Plus size={16} weight="bold" />
                    <span>Add New Event</span>
                  </button>
                </div>

                {/* Events Table (with Top & Bottom Synchronized Scrollbars) */}
                <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
                  {/* Top Horizontal Scrollbar */}
                  <div
                    ref={eventsTopScrollRef}
                    onScroll={() => handleEventsScroll('top')}
                    className="overflow-x-auto border-b border-slate-200 bg-slate-50/70"
                    title="Scroll table horizontally"
                  >
                    <div ref={eventsTopTrackRef} className="h-3" />
                  </div>

                  {/* Main Table Scroll Container */}
                  <div
                    ref={eventsTableScrollRef}
                    onScroll={() => handleEventsScroll('bottom')}
                    className="overflow-x-auto"
                  >
                    <table ref={eventsTableRef} className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-mono uppercase text-slate-500">
                          <th className="py-2.5 px-3">Actions</th>
                          <th className="py-2.5 px-3">Photo</th>
                          <th className="py-2.5 px-3 max-w-[290px]">Event Title</th>
                          <th className="py-2.5 px-3">Type</th>
                          <th className="py-2.5 px-3">ISO Date</th>
                          <th className="py-2.5 px-3 max-w-[140px]">Location</th>
                          <th className="py-2.5 px-3">Inscription</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-xs">
                        {filteredEventsList.map((ev) => {
                          const thumb = ev.images?.find((media) => !isVideoMedia(media)) || null
                          const participantCount = ev.registered_participant_count ?? (ev.registered_participants || []).length
                          const upcomingSpotlightUrl = `${getBaseUrl()}/?event=${ev.id}#upcoming-event`
                          const archivePopupUrl = `${getBaseUrl()}/?archive=${ev.id}#events`

                          return (
                            <tr key={ev.id} className="hover:bg-slate-50/70 transition-colors">
                              <td className="py-3 px-3 whitespace-nowrap align-top">
                                <div className="grid grid-cols-2 gap-1 w-max">
                                  <button
                                    onClick={() => openParticipantsModal(ev)}
                                    className="p-1.5 rounded-lg text-slate-600 hover:text-cyan-700 hover:bg-slate-100 transition-colors cursor-pointer"
                                    title="Manage Attendees"
                                  >
                                    <UsersThree size={16} />
                                  </button>
                                  <button
                                    onClick={() => openEditEventModal(ev)}
                                    className="p-1.5 rounded-lg text-slate-600 hover:text-cyan-700 hover:bg-slate-100 transition-colors cursor-pointer"
                                    title="Edit Event"
                                  >
                                    <PencilSimple size={16} />
                                  </button>
                                  {ev.status === 'upcoming' ? (
                                    <button
                                      onClick={() =>
                                        openQrModal(
                                          upcomingSpotlightUrl,
                                          `${ev.title} (Upcoming)`,
                                          'Scan QR code to view this upcoming event on the homepage'
                                        )
                                      }
                                      className="p-1.5 rounded-lg text-slate-600 hover:text-cyan-700 hover:bg-slate-100 transition-colors cursor-pointer"
                                      title="Upcoming Event QR Code (CSSC Logo)"
                                    >
                                      <QrCode size={16} />
                                    </button>
                                  ) : (
                                    <button
                                      onClick={() =>
                                        openQrModal(
                                          archivePopupUrl,
                                          `${ev.title} (Archive)`,
                                          'Scan QR code to open this event archive popup on the website'
                                        )
                                      }
                                      className="p-1.5 rounded-lg text-slate-600 hover:text-cyan-700 hover:bg-slate-100 transition-colors cursor-pointer"
                                      title="Archive Popup QR Code (CSSC Logo)"
                                    >
                                      <QrCode size={16} />
                                    </button>
                                  )}
                                  <button
                                    onClick={() => handleDeleteEvent(ev)}
                                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                                    title="Delete Event"
                                  >
                                    <Trash size={16} />
                                  </button>
                                </div>
                              </td>
                              <td className="py-2.5 px-3 align-top">
                                <div className="w-12 h-9 rounded-lg bg-slate-100 border border-slate-200 overflow-hidden flex items-center justify-center shrink-0">
                                  {thumb ? (
                                    <img src={thumb} alt={ev.title} className="w-full h-full object-cover" />
                                  ) : (
                                    <ImageIcon size={16} className="text-slate-400" />
                                  )}
                                </div>
                              </td>
                              <td className="py-3 px-3 align-top max-w-[290px] w-[290px]">
                                <div className="font-bold text-slate-900 truncate" title={ev.title}>
                                  {ev.title}
                                </div>
                                <div className="text-[11px] text-slate-500 truncate" title={ev.description}>
                                  {ev.description}
                                </div>
                              </td>
                              <td className="py-3 px-3 whitespace-nowrap align-top">
                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold border ${
                                  ev.type === 'bootcamp'
                                    ? 'bg-purple-100 text-purple-800 border-purple-300'
                                    : ev.type === 'news'
                                    ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                                    : ev.type === 'workshop'
                                    ? 'bg-cyan-100 text-cyan-800 border-cyan-300'
                                    : 'bg-slate-100 text-slate-700 border-slate-300'
                                }`}>
                                  {ev.type === 'bootcamp'
                                    ? 'Bootcamp'
                                    : ev.type === 'news'
                                    ? 'News'
                                    : ev.type === 'workshop'
                                    ? 'Workshop'
                                    : 'Unclassified'}
                                </span>
                              </td>
                              <td className="py-3 px-3 font-mono whitespace-nowrap align-top space-y-1">
                                <div className="font-semibold text-slate-800">
                                  {isDateUnspecified(ev.date) ? (
                                    <span className="text-slate-400 italic">Unspecified</span>
                                  ) : isDateTbd(ev.date) ? (
                                    <span className="text-amber-700 font-bold">TO BE DETERMINED</span>
                                  ) : (
                                    ev.date
                                  )}
                                </div>
                                {ev.status === 'upcoming' && ev.start_time && (
                                  <div className="text-[11px] font-normal text-cyan-700">
                                    Starts {ev.start_time}
                                  </div>
                                )}
                                <div className="text-[11px] text-slate-500">
                                  {ev.duration_days && ev.duration_days > 0
                                    ? `Duration: ${ev.duration_days} day(s)`
                                    : <span className="text-slate-400 italic">Duration: None</span>}
                                </div>
                                <div className="pt-0.5">
                                  <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-semibold border ${
                                    ev.status === 'started'
                                      ? 'bg-amber-100 text-amber-900 border-amber-300 font-bold'
                                      : ev.status === 'upcoming'
                                      ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                                      : ev.status === 'unspecified'
                                      ? 'bg-violet-50 text-violet-700 border-violet-200'
                                      : 'bg-slate-100 text-slate-700 border-slate-300'
                                  }`}>
                                    {ev.status === 'started' ? (
                                      <>
                                        <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                                        <span>Started</span>
                                      </>
                                    ) : ev.status === 'upcoming' ? (
                                      <>
                                        <Clock size={11} />
                                        <span>Upcoming</span>
                                      </>
                                    ) : ev.status === 'unspecified' ? (
                                      <span>Unspecified</span>
                                    ) : (
                                      <>
                                        <CheckCircle size={11} />
                                        <span>Completed</span>
                                      </>
                                    )}
                                  </span>
                                </div>
                              </td>
                              <td className="py-3 px-3 text-slate-600 font-mono text-[11px] align-top max-w-[140px]">
                                <div className="truncate" title={ev.location}>
                                  {ev.location}
                                </div>
                              </td>
                              <td className="py-3 px-3 whitespace-nowrap align-top">
                                {ev.registration_enabled ? (
                                  <div className="flex items-center gap-1.5">
                                    <button
                                      onClick={() => handleCopyInviteLink(ev.id)}
                                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-cyan-50 hover:bg-cyan-100 text-cyan-800 border border-cyan-200 text-[11px] font-mono font-semibold transition-colors"
                                      title="Copy Invitation Link"
                                    >
                                      <Copy size={12} />
                                      <span>Invite Link</span>
                                    </button>
                                    <button
                                      onClick={() =>
                                        openQrModal(
                                          `${getBaseUrl()}/events/${ev.id}/register`,
                                          ev.title,
                                          'Scan QR code to open the event registration form'
                                        )
                                      }
                                      className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-mono font-semibold transition-colors cursor-pointer"
                                      title="Show QR Code with CSSC Logo"
                                    >
                                      <QrCode size={13} />
                                    </button>
                                    <button
                                      onClick={() => openParticipantsModal(ev)}
                                      className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-[11px] font-mono font-semibold transition-colors"
                                      title="View / Manage Registered Attendees"
                                    >
                                      <Users size={12} />
                                      <span>{participantCount}</span>
                                    </button>
                                  </div>
                                ) : (
                                  <button
                                    onClick={() => handleToggleRegistration(ev)}
                                    className="text-[11px] font-mono text-slate-400 hover:text-cyan-700 transition-colors"
                                    title="Click to enable public inscription"
                                  >
                                    Disabled (Enable)
                                  </button>
                                )}
                              </td>
                            </tr>
                          )
                        })}
                        {filteredEventsList.length === 0 && (
                          <tr>
                            <td colSpan={7} className="py-10 text-center text-slate-500 italic font-mono">
                              No events matched your search or filter.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* TAB: ARTICLES MANAGEMENT */}
            {activeTab === 'articles' && (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
                  <div>
                    <h2 className="text-xl font-headline font-black text-[#0e1e2e] flex items-center gap-2">
                      <Newspaper size={22} className="text-cyan-600" weight="fill" />
                      Articles Manager
                    </h2>
                    <p className="text-xs text-slate-500 font-mono mt-0.5">
                      Create HTML/CSS articles with local photo folders, direct links, and QR codes.
                    </p>
                  </div>
                  <button
                    onClick={openNewArticleModal}
                    className="inline-flex items-center gap-2 px-4 py-2.5 bg-cyan-600 text-white font-black rounded-xl text-sm hover:bg-cyan-500 transition-colors shadow-sm cursor-pointer"
                  >
                    <Plus size={16} weight="bold" /> Create Article
                  </button>
                </div>

                {loadingArticles ? (
                  <div className="py-16 text-center bg-white rounded-2xl border border-slate-200 shadow-xs">
                    <div className="w-8 h-8 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                    <p className="text-slate-500 font-mono text-sm">Loading articles…</p>
                  </div>
                ) : articles.length === 0 ? (
                  <div className="py-16 text-center border border-dashed border-slate-300 rounded-2xl bg-white shadow-xs">
                    <Newspaper size={40} className="text-slate-300 mx-auto mb-3" />
                    <p className="text-slate-600 font-bold">No articles yet</p>
                    <p className="text-slate-400 text-xs mt-1">Click &quot;Create Article&quot; to publish your first HTML/CSS article.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {articles.map((art) => {
                      const artUrl =
                        typeof window !== 'undefined'
                          ? `${window.location.origin}/articles/${art.id}`
                          : `/articles/${art.id}`
                      return (
                        <div
                          key={art.id}
                          className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs hover:shadow-sm transition-shadow flex flex-col justify-between gap-4"
                        >
                          <div>
                            <div className="flex items-start justify-between gap-3">
                              <div className="min-w-0">
                                <div className="flex items-center gap-2 mb-1">
                                  <span
                                    className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold border ${
                                      art.is_visible !== false
                                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                        : 'bg-slate-100 text-slate-500 border-slate-200'
                                    }`}
                                  >
                                    {art.is_visible !== false ? 'VISIBLE' : 'HIDDEN'}
                                  </span>
                                </div>
                                <h3 className="text-base font-headline font-black text-[#0e1e2e] truncate">
                                  {art.title}
                                </h3>
                                {art.description && (
                                  <p className="text-xs text-slate-500 mt-1 line-clamp-2">{art.description}</p>
                                )}
                              </div>
                              <span className="px-2.5 py-1 rounded-full bg-cyan-50 text-cyan-800 border border-cyan-200 font-mono text-[10px] font-bold shrink-0">
                                {(art.media || art.images || []).length} media
                              </span>
                            </div>

                            <div className="mt-3 p-3 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1.5 text-[11px] font-mono text-slate-600">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-slate-400">Folder:</span>
                                <span className="font-bold text-slate-800 truncate">/assets/articles/{art.folder}/</span>
                              </div>
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-slate-400">Public Link:</span>
                                <span className="text-cyan-700 font-bold truncate">/articles/{art.id}</span>
                              </div>
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-slate-400">Date:</span>
                                <span>{art.date || new Date(art.updated_at).toLocaleDateString()}</span>
                              </div>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100">
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  navigator.clipboard.writeText(artUrl)
                                  setCopiedArticleLink(art.id)
                                  setTimeout(() => setCopiedArticleLink(null), 2000)
                                }}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-mono font-bold transition-colors cursor-pointer"
                              >
                                {copiedArticleLink === art.id ? <Check size={14} className="text-emerald-600" /> : <Copy size={14} />}
                                <span>{copiedArticleLink === art.id ? 'Copied' : 'Copy Link'}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  openQrModal(artUrl, art.title, 'Scan QR code to read this CSSC article')
                                }
                                className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer"
                                title="Show QR Code"
                              >
                                <QrCode size={16} />
                              </button>
                              <a
                                href={`/articles/${art.id}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-cyan-700 transition-colors"
                                title="Open Article Page"
                              >
                                <ArrowSquareOut size={16} />
                              </a>
                            </div>

                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleToggleArticleVisibility(art)}
                                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border text-xs font-mono font-bold cursor-pointer ${
                                  art.is_visible !== false
                                    ? 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border-emerald-200'
                                    : 'bg-slate-100 hover:bg-slate-200 text-slate-600 border-slate-200'
                                }`}
                                title={art.is_visible !== false ? 'Hide from website' : 'Show on website'}
                              >
                                {art.is_visible !== false ? <Eye size={14} /> : <EyeSlash size={14} />}
                                <span>{art.is_visible !== false ? 'Show' : 'Hidden'}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => openEditArticleModal(art)}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-cyan-50 hover:bg-cyan-100 text-cyan-800 border border-cyan-200 text-xs font-mono font-bold cursor-pointer"
                              >
                                <PencilSimple size={14} /> Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteArticle(art)}
                                className="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 cursor-pointer"
                                title="Delete Article"
                              >
                                <Trash size={15} />
                              </button>
                            </div>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            )}

            {/* TAB: MEMBERS MANAGEMENT */}
            {activeTab === 'members' && (
              <div className="space-y-6">
                {/* Header Controls */}
                <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                      <MagnifyingGlass size={16} />
                    </span>
                    <input
                      type="text"
                      value={searchMember}
                      onChange={(e) => setSearchMember(e.target.value)}
                      placeholder="Search member by name or role..."
                      className="pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:border-cyan-500 w-64 sm:w-80"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    {/* Confirmed Members (Yes / No) Control */}
                    <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5">
                      <span className="text-xs font-mono font-bold text-slate-700">
                        Confirmed Members:
                      </span>
                      <button
                        type="button"
                        disabled={togglingMembersConfirmed}
                        onClick={() => handleSetMembersConfirmed(true)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold transition-all cursor-pointer ${
                          membersConfirmed
                            ? 'bg-emerald-600 text-white shadow-2xs'
                            : 'bg-white text-slate-500 hover:text-slate-800 border border-slate-200'
                        }`}
                      >
                        Yes
                      </button>
                      <button
                        type="button"
                        disabled={togglingMembersConfirmed}
                        onClick={() => handleSetMembersConfirmed(false)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold transition-all cursor-pointer ${
                          !membersConfirmed
                            ? 'bg-rose-600 text-white shadow-2xs'
                            : 'bg-white text-slate-500 hover:text-slate-800 border border-slate-200'
                        }`}
                      >
                        No
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        if (members.length === 0) {
                          showNotification('No members to export', 'error')
                          return
                        }
                        exportMembersToPdf(members)
                        showNotification('Members exported to PDF!')
                      }}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800 text-white font-mono text-xs font-bold hover:bg-slate-900 transition-colors shadow-xs cursor-pointer"
                    >
                      <DownloadSimple size={16} weight="bold" />
                      <span>Export Data</span>
                    </button>

                    <button
                      onClick={openNewMemberModal}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-cyan-600 text-white font-mono text-xs font-bold hover:bg-cyan-700 transition-colors shadow-xs cursor-pointer"
                    >
                      <Plus size={16} weight="bold" />
                      <span>Add New Member</span>
                    </button>
                  </div>
                </div>

                {/* Confirmed Members Status Banner */}
                <div
                  className={`p-4 rounded-2xl border text-xs font-mono flex items-center justify-between gap-4 ${
                    membersConfirmed
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                      : 'bg-amber-50 border-amber-200 text-amber-900'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    {membersConfirmed ? (
                      <CheckCircle size={18} weight="fill" className="text-emerald-600 shrink-0" />
                    ) : (
                      <WarningCircle size={18} weight="fill" className="text-amber-600 shrink-0" />
                    )}
                    <span>
                      {membersConfirmed
                        ? 'Confirmed Members is set to YES — Executive Board and Normal Board members are visible on the public website.'
                        : 'Confirmed Members is set to NO — The public website shows "Members have not been confirmed yet." under LEADERSHIP & TALENT.'}
                    </span>
                  </div>
                  <span className="shrink-0 font-bold">
                    {members.length} Total Member{members.length === 1 ? '' : 's'}
                  </span>
                </div>

                {/* Member Cards Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredMembersList.map((mem) => {
                    const isBoard = mem.board === 'executive' || (mem.board !== 'normal' && mem.id <= 4)
                    const role = mem.position || mem.postion || 'CSS Member'
                    const photoSrc = mem.image !== undefined ? mem.image : `/images/members/${mem.id}.jpg`
                    return (
                      <div
                        key={mem.id}
                        className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between hover:shadow-md transition-shadow relative"
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2 mb-3">
                            <div className="flex items-center gap-3">
                              <div className="w-12 h-12 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center font-headline font-bold text-lg text-slate-800 overflow-hidden shrink-0">
                                {photoSrc ? (
                                  <img
                                    src={photoSrc}
                                    alt={mem.name}
                                    className="w-full h-full object-cover"
                                    onError={(e) => {
                                      (e.target as HTMLElement).style.display = 'none'
                                    }}
                                  />
                                ) : (
                                  <span>{mem.name.charAt(0)}</span>
                                )}
                              </div>
                              <div>
                                <h3 className="font-bold text-sm text-[#0e1e2e] leading-snug">
                                  {mem.name}
                                </h3>
                                <p className="text-xs text-cyan-700 font-medium">
                                  {role}
                                </p>
                              </div>
                            </div>

                            {isBoard ? (
                              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-50 text-amber-800 border border-amber-200 shrink-0">
                                Executive Board
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-semibold bg-slate-100 text-slate-600 border border-slate-200 shrink-0">
                                Normal Board
                              </span>
                            )}
                          </div>

                          <p className="text-xs text-slate-600 line-clamp-3 mb-3">
                            {mem.description || 'No description provided.'}
                          </p>

                          {/* Admin-Only Points & Multi-Line Notes (No Box Container) */}
                          <div className="mb-3 space-y-2.5">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[11px] font-mono uppercase tracking-wider font-bold text-slate-600">
                                Points
                              </span>
                              <div className="inline-flex items-center gap-1">
                                <button
                                  type="button"
                                  disabled={savingMemberQuickId === mem.id}
                                  onClick={() => {
                                    const currentPts = Number.isFinite(Number(mem.points)) ? Math.round(Number(mem.points)) : 0
                                    const nextPts = currentPts - 1
                                    setMemberPointDrafts((prev) => ({ ...prev, [mem.id]: String(nextPts) }))
                                    handleQuickUpdateMember(mem, { points: nextPts })
                                  }}
                                  className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-rose-50 border border-slate-200 hover:border-rose-300 text-slate-700 hover:text-rose-700 font-mono font-bold text-sm flex items-center justify-center transition-colors cursor-pointer"
                                  title="Decrement points"
                                >
                                  -
                                </button>
                                <input
                                  type="number"
                                  value={
                                    memberPointDrafts[mem.id] !== undefined
                                      ? memberPointDrafts[mem.id]
                                      : String(Number.isFinite(Number(mem.points)) ? Math.round(Number(mem.points)) : 0)
                                  }
                                  onChange={(e) =>
                                    setMemberPointDrafts((prev) => ({ ...prev, [mem.id]: e.target.value }))
                                  }
                                  onBlur={() => {
                                    const raw = memberPointDrafts[mem.id]
                                    if (raw === undefined) return
                                    const parsed = Math.round(Number(raw))
                                    if (Number.isFinite(parsed) && parsed !== (mem.points ?? 0)) {
                                      handleQuickUpdateMember(mem, { points: parsed })
                                    }
                                    setMemberPointDrafts((prev) => {
                                      const next = { ...prev }
                                      delete next[mem.id]
                                      return next
                                    })
                                  }}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                      ;(e.target as HTMLInputElement).blur()
                                    }
                                  }}
                                  className="w-16 h-7 px-1.5 text-center bg-white border border-slate-200 rounded-lg text-xs font-mono font-bold text-[#0e1e2e] focus:outline-none focus:border-cyan-500"
                                  title="Edit points directly and press Enter"
                                />
                                <button
                                  type="button"
                                  disabled={savingMemberQuickId === mem.id}
                                  onClick={() => {
                                    const currentPts = Number.isFinite(Number(mem.points)) ? Math.round(Number(mem.points)) : 0
                                    const nextPts = currentPts + 1
                                    setMemberPointDrafts((prev) => ({ ...prev, [mem.id]: String(nextPts) }))
                                    handleQuickUpdateMember(mem, { points: nextPts })
                                  }}
                                  className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-emerald-50 border border-slate-200 hover:border-emerald-300 text-slate-700 hover:text-emerald-700 font-mono font-bold text-sm flex items-center justify-center transition-colors cursor-pointer"
                                  title="Increment points"
                                >
                                  +
                                </button>
                              </div>
                            </div>

                            <div>
                              <textarea
                                rows={2}
                                value={
                                  memberNoteDrafts[mem.id] !== undefined
                                    ? memberNoteDrafts[mem.id]
                                    : mem.notes || ''
                                }
                                onChange={(e) =>
                                  setMemberNoteDrafts((prev) => ({ ...prev, [mem.id]: e.target.value }))
                                }
                                onBlur={() => {
                                  const draft = memberNoteDrafts[mem.id]
                                  if (draft === undefined) return
                                  if (draft.trim() !== (mem.notes || '').trim()) {
                                    handleQuickUpdateMember(mem, { notes: draft }, `Saved note for ${mem.name}`)
                                  }
                                  setMemberNoteDrafts((prev) => {
                                    const next = { ...prev }
                                    delete next[mem.id]
                                    return next
                                  })
                                }}
                                placeholder="Admin note..."
                                className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-[11px] font-mono text-slate-700 placeholder-slate-400 focus:outline-none focus:border-cyan-500 resize-y"
                              />
                            </div>
                          </div>
                        </div>

                        <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                          <span className="font-mono text-slate-500 text-[11px] truncate max-w-[160px]">
                            {mem.email || `ID #${mem.id}`}
                          </span>

                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => setPointHistoryMember(mem)}
                              className="p-1.5 rounded-lg text-slate-600 hover:text-cyan-700 hover:bg-slate-100 transition-colors cursor-pointer"
                              title="View Points Edit History"
                            >
                              <ClockCounterClockwise size={15} />
                            </button>
                            <button
                              onClick={() => openEditMemberModal(mem)}
                              className="p-1.5 rounded-lg text-slate-600 hover:text-cyan-700 hover:bg-slate-100 transition-colors"
                              title="Edit Member"
                            >
                              <PencilSimple size={15} />
                            </button>
                            <button
                              onClick={() => handleDeleteMember(mem)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                              title="Remove Member"
                            >
                              <Trash size={15} />
                            </button>
                          </div>
                        </div>
                      </div>
                    )
                  })}

                  {filteredMembersList.length === 0 && (
                    <div className="col-span-full py-12 text-center text-slate-500 italic font-mono bg-white rounded-2xl border border-slate-200">
                      No members matched your search.
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ═══════════════════════════════════════════════════════════
                TAB: QUIZZES  ─ Live Synchronized Sessions
            ════════════════════════════════════════════════════════════*/}
            {activeTab === 'quizzes' && (
              <div className="space-y-6">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
                  <div>
                    <h2 className="text-xl font-headline font-black text-[#0e1e2e] flex items-center gap-2">
                      <Lightning size={22} className="text-cyan-600" weight="fill" />
                      Quiz Competition Manager
                    </h2>
                    <p className="text-xs text-slate-500 font-mono mt-0.5">
                      Create live quizzes, control synchronized sessions, and reveal leaderboard rankings.
                    </p>
                  </div>
                  <button
                    onClick={openNewQuizModal}
                    className="inline-flex items-center gap-2 px-4 py-2.5 bg-cyan-600 text-white font-black rounded-xl text-sm hover:bg-cyan-500 transition-colors shadow-sm cursor-pointer"
                  >
                    <Plus size={16} weight="bold" /> Create Quiz
                  </button>
                </div>

                {loadingQuizzes ? (
                  <div className="py-16 text-center bg-white rounded-2xl border border-slate-200 shadow-xs">
                    <div className="w-8 h-8 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                    <p className="text-slate-500 font-mono text-sm">Loading quizzes…</p>
                  </div>
                ) : quizzes.length === 0 ? (
                  <div className="py-16 text-center border border-dashed border-slate-300 rounded-2xl bg-white shadow-xs">
                    <Lightning size={40} className="text-slate-300 mx-auto mb-3" />
                    <p className="text-slate-600 font-bold">No quizzes yet</p>
                    <p className="text-slate-400 text-xs mt-1">Click &quot;Create Quiz&quot; to build your first live challenge.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {quizzes.map((quiz) => {
                      const quizUrl =
                        typeof window !== 'undefined'
                          ? `${window.location.origin}/quiz/${quiz.id}`
                          : `/quiz/${quiz.id}`
                      const state = quiz.state || 'waiting'
                      const waitingPlayers = (quiz.registered_players || []).length
                      const isExpanded = Boolean(expandedQuizzes[quiz.id])

                      return (
                        <div
                          key={quiz.id}
                          className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-xs hover:shadow-sm transition-shadow"
                        >
                          {/* Compact Header Row (always visible) */}
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2 flex-wrap mb-1.5">
                                <span
                                  className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-mono font-bold border ${
                                    quiz.quiz_mode === 'standard'
                                      ? 'bg-violet-50 text-violet-700 border-violet-200'
                                      : 'bg-cyan-50 text-cyan-700 border-cyan-200'
                                  }`}
                                >
                                  {quiz.quiz_mode === 'standard' ? 'STANDARD SOLO' : 'LIVE QUIZ'}
                                </span>
                                {state === 'closed' && (
                                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-slate-100 text-slate-600 border border-slate-200">
                                    <span className="w-1.5 h-1.5 rounded-full bg-slate-400 inline-block" />
                                    CLOSED
                                  </span>
                                )}
                                {state === 'waiting' && (
                                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-blue-50 text-blue-700 border border-blue-200">
                                    <span className="w-1.5 h-1.5 rounded-full bg-blue-500 inline-block animate-ping" />
                                    LOBBY OPEN · {waitingPlayers} waiting
                                  </span>
                                )}
                                {state === 'started' && (() => {
                                  const startMs = quiz.quiz_started_at ? Date.parse(quiz.quiz_started_at) : NaN
                                  const startingMs = Math.max(0, quiz.starting_time ?? 20) * 1000
                                  const elapsed = !isNaN(startMs) ? Math.max(0, adminQuizNowMs - startMs) : 0
                                  let liveLabel = `LIVE NOW · ${waitingPlayers} players competing`
                                  if (!isNaN(startMs) && elapsed < startingMs) {
                                    const rem = Math.ceil((startingMs - elapsed) / 1000)
                                    liveLabel = `STARTING IN ${rem}s · ${waitingPlayers} ready`
                                  } else if (!isNaN(startMs)) {
                                    const activeElapsed = elapsed - startingMs
                                    const qMs = Math.max(5, quiz.time_per_question || 20) * 1000
                                    const bMs = Math.max(2, quiz.time_between_questions ?? 5) * 1000
                                    const totalQs = quiz.question_count ?? 0
                                    const totalDur = totalQs * qMs + Math.max(0, totalQs - 1) * bMs
                                    if (totalQs > 0 && activeElapsed >= totalDur) {
                                      liveLabel = `TIME UP · Ready to conclude`
                                    } else if (totalQs > 0) {
                                      const cycle = qMs + bMs
                                      const qIdx = Math.floor(activeElapsed / cycle)
                                      const off = activeElapsed % cycle
                                      if (off < qMs) {
                                        liveLabel = `Q${qIdx + 1}/${totalQs} · ${Math.ceil((qMs - off) / 1000)}s left`
                                      } else {
                                        liveLabel = `BREAK · Next Q${qIdx + 2} in ${Math.ceil((cycle - off) / 1000)}s`
                                      }
                                    }
                                  }
                                  return (
                                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 animate-pulse">
                                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block" />
                                      {liveLabel}
                                    </span>
                                  )
                                })()}
                                {state === 'finished' && (
                                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-50 text-amber-800 border border-amber-200">
                                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500 inline-block" />
                                    CONCLUDED · Ready to reveal winners
                                  </span>
                                )}
                                {quiz.quiz_mode !== 'standard' && state === 'winners' && (
                                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-yellow-50 text-yellow-800 border border-yellow-200">
                                    <Trophy size={12} weight="fill" className="text-yellow-600" />
                                    WINNERS REVEALED
                                  </span>
                                )}

                                <span className="text-[11px] font-mono text-slate-400">
                                  {quiz.question_count ?? 0} Qs · {quiz.starting_time ?? 20}s start · {quiz.time_per_question}s/Q · {quiz.participant_count ?? waitingPlayers} contenders
                                </span>
                              </div>

                              <h3 className="font-bold text-[#0e1e2e] text-base sm:text-lg leading-snug truncate">
                                {quiz.title}
                              </h3>
                            </div>

                            {/* Compact Right Controls: Quick QR / Expand Button */}
                            <div className="flex items-center gap-2 shrink-0">
                              <button
                                type="button"
                                onClick={() =>
                                  openQrModal(
                                    quizUrl,
                                    quiz.title,
                                    'Scan QR code to join this live quiz session'
                                  )
                                }
                                className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 transition-colors cursor-pointer"
                                title="Show QR Code"
                              >
                                <QrCode size={16} />
                              </button>
                              <button
                                type="button"
                                onClick={() => toggleQuizExpanded(quiz.id)}
                                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-mono font-bold transition-colors cursor-pointer border ${
                                  isExpanded
                                    ? 'bg-slate-900 text-white border-slate-900'
                                    : 'bg-cyan-50 hover:bg-cyan-100 text-cyan-800 border-cyan-200'
                                }`}
                              >
                                <span>{isExpanded ? 'Collapse' : 'Expand'}</span>
                                {isExpanded ? <CaretUp size={14} weight="bold" /> : <CaretDown size={14} weight="bold" />}
                              </button>
                            </div>
                          </div>

                          {/* Expanded Details (only shown when user clicks Expand) */}
                          {isExpanded && (
                            <div className="mt-4 pt-4 border-t border-slate-100 flex flex-col lg:flex-row lg:items-start justify-between gap-5">
                              {/* Left details */}
                              <div className="flex-1 min-w-0">
                                {quiz.description && (
                                  <p className="text-slate-500 text-xs leading-relaxed">
                                    {quiz.description}
                                  </p>
                                )}

                                {/* Stats Row */}
                                <div className="flex flex-wrap items-center gap-4 mt-2 text-xs font-mono text-slate-500">
                                  <span className="flex items-center gap-1.5">
                                    <Question size={14} className="text-cyan-600" />
                                    <strong>{quiz.question_count ?? 0}</strong> questions
                                  </span>
                                  <span className="flex items-center gap-1.5">
                                    <Hourglass size={14} className="text-cyan-600" />
                                    <strong>{quiz.starting_time ?? 20}s</strong> start delay
                                  </span>
                                  <span className="flex items-center gap-1.5">
                                    <Timer size={14} className="text-cyan-600" />
                                    <strong>{quiz.time_per_question}s</strong> / question
                                  </span>
                                  <span className="flex items-center gap-1.5">
                                    <Clock size={14} className="text-cyan-600" />
                                    <strong>{quiz.time_between_questions ?? 5}s</strong> break
                                  </span>
                                  <span className="flex items-center gap-1.5">
                                    <Users size={14} className="text-cyan-600" />
                                    <strong>{quiz.participant_count ?? waitingPlayers}</strong> contenders
                                  </span>
                                </div>

                                {/* Public Invite Link Box + Embedded QR Preview */}
                                <div className="mt-3.5 flex flex-col sm:flex-row sm:items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200">
                                  <div className="flex-1 min-w-0 space-y-2">
                                    <div className="text-[10px] font-mono uppercase tracking-wider text-slate-500 font-bold">
                                      Live Quiz Invite Link &amp; QR Code
                                    </div>
                                    <div className="flex items-center gap-2">
                                      <div className="flex-1 min-w-0 bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-mono text-cyan-700 truncate select-all">
                                        {quizUrl}
                                      </div>
                                      <button
                                        onClick={() => handleCopyQuizLink(quiz.id)}
                                        className="shrink-0 p-2 rounded-xl bg-white hover:bg-slate-100 text-slate-600 transition-colors border border-slate-200 cursor-pointer"
                                        title="Copy invite link"
                                      >
                                        {copiedQuizLink === quiz.id ? (
                                          <Check size={15} className="text-emerald-600" />
                                        ) : (
                                          <Copy size={15} />
                                        )}
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() =>
                                          openQrModal(
                                            quizUrl,
                                            quiz.title,
                                            'Scan QR code to join this live quiz session'
                                          )
                                        }
                                        className="shrink-0 p-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white transition-colors cursor-pointer"
                                        title="Enlarge & Download QR Code"
                                      >
                                        <QrCode size={15} />
                                      </button>
                                      <a
                                        href={quizUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="shrink-0 p-2 rounded-xl bg-white hover:bg-slate-100 text-slate-600 transition-colors border border-slate-200"
                                        title="Open quiz page in new tab"
                                      >
                                        <ArrowSquareOut size={15} />
                                      </a>
                                    </div>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      openQrModal(
                                        quizUrl,
                                        quiz.title,
                                        'Scan QR code to join this live quiz session'
                                      )
                                    }
                                    className="shrink-0 self-start sm:self-center cursor-pointer hover:scale-105 transition-transform"
                                    title="Click to enlarge or download QR Code"
                                  >
                                    <QrCodeWithLogo url={quizUrl} size={84} />
                                  </button>
                                </div>

                                {/* Direct Rankings Section on the Card (Visible to Admin as soon as quiz finishes) */}
                                {(quiz.participants && quiz.participants.length > 0) && (
                                  <div className="mt-4 p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
                                    <div className="flex items-center justify-between">
                                      <div className="flex items-center gap-1.5 text-xs font-headline font-bold text-[#0e1e2e]">
                                        <Trophy size={15} className="text-amber-500" weight="fill" />
                                        <span>Current Standings & Rankings (Admin Direct View)</span>
                                      </div>
                                      <span className="text-[11px] font-mono font-bold text-cyan-800">
                                        {quiz.winners_revealed ? '✓ Revealed to participants' : '🔒 Hidden from participants'}
                                      </span>
                                    </div>

                                    <div className="divide-y divide-slate-200/70 border border-slate-200 rounded-lg overflow-hidden bg-white">
                                      {quiz.participants.slice(0, 3).map((p, pIdx) => (
                                        <div key={p.id} className="px-3 py-2 flex items-center justify-between text-xs font-mono">
                                          <div className="flex items-center gap-2">
                                            <span className="font-bold text-slate-700">
                                              {pIdx === 0 ? '🥇' : pIdx === 1 ? '🥈' : '🥉'} #{p.rank || pIdx + 1}
                                            </span>
                                            <span className="font-bold text-slate-900 font-sans">{p.name}</span>
                                            <span className="text-slate-400 text-[11px]">
                                              ({p.correct_count}/{p.total_questions} correct · {p.total_time_seconds.toFixed(2)}s)
                                            </span>
                                          </div>
                                          <span className="font-black text-cyan-700">{p.score.toFixed(2)} pts</span>
                                        </div>
                                      ))}
                                    </div>

                                    {quiz.participants.length > 3 && (
                                      <button
                                        onClick={() => openLeaderboard(quiz)}
                                        className="text-[11px] font-mono text-cyan-700 hover:text-cyan-800 font-bold block pt-1 cursor-pointer"
                                      >
                                        + View all {quiz.participants.length} contender scores →
                                      </button>
                                    )}
                                  </div>
                                )}
                              </div>

                              {/* Right Action Column */}
                              <div className="flex flex-col gap-2 shrink-0 min-w-[210px]">
                                {/* Session state control buttons */}
                                {quiz.quiz_mode === 'standard' ? (
                                  <>
                                    {state === 'closed' && (
                                      <button
                                        onClick={() => handleQuizSessionControl(quiz, 'open_registration')}
                                        className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold font-mono transition-colors shadow-xs cursor-pointer"
                                      >
                                        <CheckCircle size={15} weight="bold" /> Reopen (Waiting)
                                      </button>
                                    )}
                                    {state === 'waiting' && (
                                      <>
                                        <button
                                          onClick={() => handleQuizSessionControl(quiz, 'start')}
                                          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold font-mono transition-colors shadow-xs cursor-pointer"
                                        >
                                          <Lightning size={15} weight="fill" /> Start Quiz
                                        </button>
                                        <button
                                          onClick={() => handleQuizSessionControl(quiz, 'close')}
                                          className="w-full inline-flex items-center justify-center gap-2 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-mono transition-colors cursor-pointer"
                                        >
                                          Close Quiz
                                        </button>
                                      </>
                                    )}
                                    {state === 'started' && (
                                      <>
                                        <button
                                          onClick={() => handleQuizSessionControl(quiz, 'finish')}
                                          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold font-mono transition-colors shadow-xs cursor-pointer"
                                        >
                                          <X size={15} weight="bold" /> Conclude Quiz
                                        </button>
                                        <button
                                          onClick={() => handleQuizSessionControl(quiz, 'reset')}
                                          className="w-full inline-flex items-center justify-center gap-2 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-mono transition-colors cursor-pointer"
                                        >
                                          Reset Quiz
                                        </button>
                                      </>
                                    )}
                                    {(state === 'finished' || state === 'winners') && (
                                      <>
                                        <button
                                          onClick={() => handleQuizSessionControl(quiz, 'reset')}
                                          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold font-mono transition-colors shadow-xs cursor-pointer"
                                        >
                                          <ClockCounterClockwise size={15} weight="bold" /> Reset Quiz
                                        </button>
                                        <button
                                          onClick={() => handleQuizSessionControl(quiz, 'close')}
                                          className="w-full inline-flex items-center justify-center gap-2 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-mono transition-colors cursor-pointer"
                                        >
                                          Close Quiz
                                        </button>
                                      </>
                                    )}
                                  </>
                                ) : (
                                  <>
                                    {state === 'closed' && (
                                      <button
                                        onClick={() => handleQuizSessionControl(quiz, 'open_registration')}
                                        className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold font-mono transition-colors shadow-xs cursor-pointer"
                                      >
                                        <Users size={15} /> Open Registration
                                      </button>
                                    )}

                                    {state === 'waiting' && (
                                      <>
                                        <button
                                          onClick={() => handleQuizSessionControl(quiz, 'start')}
                                          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold font-mono transition-colors shadow-xs cursor-pointer"
                                        >
                                          <Lightning size={15} weight="fill" /> Start Quiz Live
                                        </button>
                                        <button
                                          onClick={() => handleQuizSessionControl(quiz, 'close')}
                                          className="w-full inline-flex items-center justify-center gap-2 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-mono transition-colors cursor-pointer"
                                        >
                                          Close Quiz
                                        </button>
                                      </>
                                    )}

                                    {state === 'started' && (
                                      <button
                                        onClick={() => handleQuizSessionControl(quiz, 'finish')}
                                        className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold font-mono transition-colors shadow-xs cursor-pointer"
                                      >
                                        <X size={15} weight="bold" /> Conclude Session
                                      </button>
                                    )}

                                    {state === 'finished' && (
                                      <>
                                        <button
                                          onClick={() => handleQuizSessionControl(quiz, 'reveal_winners')}
                                          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-extrabold font-mono transition-colors shadow-xs cursor-pointer"
                                        >
                                          <Trophy size={16} weight="fill" /> Reveal to Contestants
                                        </button>
                                        <button
                                          onClick={() => handleQuizSessionControl(quiz, 'reset')}
                                          className="w-full inline-flex items-center justify-center gap-2 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-mono transition-colors cursor-pointer"
                                        >
                                          Reset Lobby
                                        </button>
                                      </>
                                    )}
                                  </>
                                )}

                                {quiz.quiz_mode !== 'standard' && state === 'winners' && (
                                  <button
                                    onClick={() => handleQuizSessionControl(quiz, 'reset')}
                                    className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-slate-700 hover:bg-slate-600 text-white text-xs font-bold font-mono transition-colors shadow-xs cursor-pointer"
                                  >
                                    Reset Lobby For New Round
                                  </button>
                                )}

                                {/* Secondary action tools */}
                                <div className="flex items-center gap-1.5 pt-1">
                                  <button
                                    onClick={() => openLeaderboard(quiz)}
                                    className="flex-1 p-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-700 hover:bg-amber-100 transition-colors text-xs flex items-center justify-center gap-1 cursor-pointer"
                                    title="View Ranking / Leaderboard"
                                  >
                                    <Trophy size={15} />
                                    <span className="font-mono text-[11px] font-bold">Ranks</span>
                                  </button>
                                  <button
                                    onClick={() => openEditQuizModal(quiz)}
                                    className="p-2 rounded-xl bg-slate-100 border border-slate-200 text-slate-600 hover:bg-slate-200 transition-colors cursor-pointer"
                                    title="Edit Questions & Timer"
                                  >
                                    <PencilSimple size={15} />
                                  </button>
                                  <button
                                    onClick={() => handleDeleteQuiz(quiz)}
                                    className="p-2 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 hover:bg-rose-100 transition-colors cursor-pointer"
                                    title="Delete Quiz"
                                  >
                                    <Trash size={15} />
                                  </button>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            )}

            {/* ═══════════════════════════════════════════════════════════
                TAB: MESSAGES  ─ Get in Touch Contact Submissions
            ════════════════════════════════════════════════════════════*/}
            {activeTab === 'messages' && (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
                  <div>
                    <h2 className="text-xl font-headline font-black text-[#0e1e2e] flex items-center gap-2">
                      <ChatText size={22} className="text-cyan-600" weight="fill" />
                      Contact Form Submissions
                      {unreadCount > 0 && (
                        <span className="inline-flex items-center justify-center min-w-[22px] h-[22px] px-1.5 rounded-full bg-cyan-600 text-white text-[10px] font-black">
                          {unreadCount} NEW
                        </span>
                      )}
                    </h2>
                    <p className="text-xs text-slate-500 font-mono mt-0.5">
                      Messages submitted by students and visitors via the &quot;Get in Touch&quot; form on the website.
                    </p>
                  </div>
                  <button
                    onClick={fetchMessages}
                    className="inline-flex items-center gap-2 px-3 py-2 bg-slate-100 border border-slate-200 text-slate-700 rounded-xl text-xs font-mono hover:bg-slate-200 transition-colors cursor-pointer"
                  >
                    Refresh Inbox
                  </button>
                </div>

                {loadingMessages ? (
                  <div className="py-16 text-center bg-white rounded-2xl border border-slate-200 shadow-xs">
                    <div className="w-8 h-8 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                    <p className="text-slate-500 font-mono text-sm">Loading contact messages…</p>
                  </div>
                ) : messages.length === 0 ? (
                  <div className="py-16 text-center border border-dashed border-slate-300 rounded-2xl bg-white shadow-xs">
                    <ChatText size={40} className="text-slate-300 mx-auto mb-3" />
                    <p className="text-slate-600 font-bold">No messages yet</p>
                    <p className="text-slate-400 text-xs mt-1">
                      Messages sent through the contact section will appear here automatically.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {messages.map((msg) => (
                      <div
                        key={msg.id}
                        className={`bg-white border rounded-2xl shadow-xs transition-all ${
                          !msg.read ? 'border-cyan-400 ring-1 ring-cyan-100' : 'border-slate-200'
                        }`}
                      >
                        <div className="flex items-start gap-4 p-5">
                          {/* Avatar */}
                          <div
                            className={`w-11 h-11 rounded-xl flex items-center justify-center text-white font-black text-base shrink-0 ${
                              !msg.read ? 'bg-cyan-600' : 'bg-slate-700'
                            }`}
                          >
                            {msg.name.charAt(0).toUpperCase()}
                          </div>

                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap mb-0.5">
                              <span className="font-bold text-[#0e1e2e] text-sm">{msg.name}</span>
                              {!msg.read && (
                                <span className="inline-flex items-center px-1.5 py-0.5 rounded-full bg-cyan-600 text-white text-[9px] font-mono font-black uppercase">
                                  NEW
                                </span>
                              )}
                              <span className="text-xs text-slate-400 font-mono ml-auto">
                                {new Date(msg.created_at).toLocaleDateString('en-GB', {
                                  day: 'numeric',
                                  month: 'short',
                                  year: 'numeric',
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })}
                              </span>
                            </div>

                            <a
                              href={`mailto:${msg.email}`}
                              className="text-xs text-cyan-700 font-mono hover:underline font-semibold"
                            >
                              {msg.email}
                            </a>

                            {/* Message body */}
                            <div className="mt-2.5">
                              {expandedMessage === msg.id ? (
                                <p className="text-slate-700 text-sm leading-relaxed whitespace-pre-wrap bg-slate-50 rounded-xl p-3 border border-slate-200">
                                  {msg.message}
                                </p>
                              ) : (
                                <p className="text-slate-500 text-xs line-clamp-2 leading-relaxed">
                                  {msg.message}
                                </p>
                              )}
                              <button
                                onClick={() => {
                                  setExpandedMessage(expandedMessage === msg.id ? null : msg.id)
                                  if (!msg.read) handleMarkRead(msg.id, true)
                                }}
                                className="mt-1.5 text-[11px] font-mono text-cyan-600 hover:text-cyan-500 font-semibold transition-colors cursor-pointer"
                              >
                                {expandedMessage === msg.id ? '▲ Collapse message' : '▼ Read full message'}
                              </button>
                            </div>
                          </div>

                          {/* Actions */}
                          <div className="flex flex-col items-center gap-1.5 shrink-0">
                            <button
                              onClick={() => handleMarkRead(msg.id, !msg.read)}
                              className={`p-2 rounded-xl border transition-colors cursor-pointer ${
                                msg.read
                                  ? 'bg-slate-100 border-slate-200 text-slate-500 hover:bg-slate-200'
                                  : 'bg-cyan-50 border-cyan-200 text-cyan-700 hover:bg-cyan-100'
                              }`}
                              title={msg.read ? 'Mark as unread' : 'Mark as read'}
                            >
                              {msg.read ? <EyeSlash size={15} /> : <Eye size={15} />}
                            </button>
                            <a
                              href={`mailto:${msg.email}?subject=Re: Your message to CSSC`}
                              className="p-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 hover:bg-emerald-100 transition-colors"
                              title="Reply via email"
                            >
                              <EnvelopeSimple size={15} />
                            </a>
                            <button
                              onClick={() => handleDeleteMessage(msg.id)}
                              className="p-2 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 hover:bg-rose-100 transition-colors cursor-pointer"
                              title="Delete message"
                            >
                              <Trash size={15} />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB: COUNTDOWN DUEL */}
            {activeTab === 'duels' && (
              <div className="space-y-6">
                <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-xs">
                  <h2 className="text-xl font-headline font-black text-[#0e1e2e] flex items-center gap-2 mb-1">
                    <Sword size={22} className="text-cyan-600" weight="fill" />
                    Countdown Duel Manager
                  </h2>
                  <p className="text-xs text-slate-500 font-mono mb-5">
                    Create a two-player turn-based duel lobby, share its QR code, and compete on one device.
                  </p>

                  <form onSubmit={handleCreateDuel} className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
                    <div className="md:col-span-6">
                      <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-600 font-bold mb-1">
                        Question or Category *
                      </label>
                      <input
                        type="text"
                        required
                        value={duelQuestionInput}
                        onChange={(e) => setDuelQuestionInput(e.target.value)}
                        placeholder="e.g. Name a programming language"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-cyan-500"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-600 font-bold mb-1">
                        Timer
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={3600}
                        value={duelDurationValue}
                        onChange={(e) => setDuelDurationValue(Math.max(1, Number(e.target.value)))}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-sm font-mono text-slate-900 focus:outline-none focus:border-cyan-500"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-600 font-bold mb-1">
                        Unit
                      </label>
                      <select
                        value={duelDurationUnit}
                        onChange={(e) => setDuelDurationUnit(e.target.value as 'seconds' | 'minutes')}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-sm font-mono text-slate-900 focus:outline-none focus:border-cyan-500"
                      >
                        <option value="seconds">Seconds</option>
                        <option value="minutes">Minutes</option>
                      </select>
                    </div>
                    <div className="md:col-span-2">
                      <button
                        type="submit"
                        disabled={creatingDuel}
                        className="w-full py-2.5 px-4 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-black text-sm transition-colors cursor-pointer disabled:opacity-50 inline-flex items-center justify-center gap-1.5"
                      >
                        <Plus size={16} weight="bold" />
                        <span>{creatingDuel ? 'Creating…' : 'Create'}</span>
                      </button>
                    </div>
                  </form>
                </div>

                {loadingDuels ? (
                  <div className="py-12 text-center bg-white rounded-2xl border border-slate-200 shadow-xs">
                    <div className="w-8 h-8 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                    <p className="text-slate-500 font-mono text-sm">Loading duels…</p>
                  </div>
                ) : duels.length === 0 ? (
                  <div className="py-14 text-center border border-dashed border-slate-300 rounded-2xl bg-white shadow-xs">
                    <Sword size={40} className="text-slate-300 mx-auto mb-3" />
                    <p className="text-slate-600 font-bold">No Countdown Duels yet</p>
                    <p className="text-slate-400 text-xs mt-1">Create a duel lobby above to get its link and QR code.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {duels.map((d) => {
                      const duelUrl =
                        typeof window !== 'undefined'
                          ? `${window.location.origin}/duel/${d.id}`
                          : `/duel/${d.id}`
                      return (
                        <div
                          key={d.id}
                          className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex flex-col justify-between gap-4"
                        >
                          <div className="flex items-start justify-between gap-4">
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                                <span
                                  className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase border ${
                                    d.state === 'lobby'
                                      ? 'bg-blue-50 text-blue-700 border-blue-200'
                                      : d.state === 'running'
                                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                      : d.state === 'paused'
                                      ? 'bg-amber-50 text-amber-700 border-amber-200'
                                      : 'bg-slate-100 text-slate-600 border-slate-200'
                                  }`}
                                >
                                  {d.state}
                                </span>
                                <span className="text-[11px] font-mono text-slate-500">
                                  {d.duration_seconds}s / player
                                </span>
                              </div>
                              <h3 className="text-base font-headline font-black text-[#0e1e2e] break-words">
                                {d.question}
                              </h3>
                              {(d.player1_name || d.player2_name) && (
                                <p className="text-xs font-mono text-slate-500 mt-1">
                                  {d.player1_name || 'P1'} vs {d.player2_name || 'P2'}
                                  {d.state === 'finished' && d.winner && (
                                    <span className="ml-2 text-emerald-700 font-bold">
                                      · Winner: {d.winner === 1 ? d.player1_name : d.player2_name}
                                    </span>
                                  )}
                                </p>
                              )}
                            </div>

                            <button
                              type="button"
                              onClick={() =>
                                openQrModal(duelUrl, d.question, 'Scan QR code to open this Countdown Duel lobby')
                              }
                              className="shrink-0 cursor-pointer hover:scale-105 transition-transform"
                              title="Enlarge QR Code"
                            >
                              <QrCodeWithLogo url={duelUrl} size={76} />
                            </button>
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100">
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  navigator.clipboard.writeText(duelUrl)
                                  setCopiedDuelLink(d.id)
                                  setTimeout(() => setCopiedDuelLink(null), 2000)
                                }}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-mono font-bold cursor-pointer"
                              >
                                {copiedDuelLink === d.id ? <Check size={14} className="text-emerald-600" /> : <Copy size={14} />}
                                <span>{copiedDuelLink === d.id ? 'Copied' : 'Copy Link'}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  openQrModal(duelUrl, d.question, 'Scan QR code to open this Countdown Duel lobby')
                                }
                                className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                                title="Show QR Code"
                              >
                                <QrCode size={15} />
                              </button>
                              <a
                                href={`/duel/${d.id}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-mono font-bold"
                              >
                                <span>Open Duel</span>
                                <ArrowSquareOut size={14} />
                              </a>
                            </div>

                            <div className="flex items-center gap-1.5">
                              {d.state !== 'lobby' && (
                                <button
                                  type="button"
                                  onClick={() => handleResetDuelAdmin(d)}
                                  className="px-2.5 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-mono font-bold cursor-pointer"
                                >
                                  Reset
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => handleDeleteDuel(d)}
                                className="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 cursor-pointer"
                                title="Delete Duel"
                              >
                                <Trash size={15} />
                              </button>
                            </div>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            )}

            {/* ═══════════════════════════════════════════════════════════
                TAB: RECRUITMENT  ─ Join the Team Inscriptions & Status
            ════════════════════════════════════════════════════════════*/}
            {activeTab === 'recruitment' && (
              <div className="space-y-6">
                {/* Header Controls */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
                  <div>
                    <h2 className="text-xl font-headline font-black text-[#0e1e2e] flex items-center gap-2">
                      <FolderUser size={22} className="text-cyan-600" weight="fill" />
                      Recruitment & Member Inscriptions
                    </h2>
                    <p className="text-xs text-slate-500 font-mono mt-0.5">
                      Control registration status for new club members and manage received applications.
                    </p>
                  </div>

                  {/* Toggle Button */}
                  <div className="flex items-center gap-3">
                    <button
                      onClick={handleToggleRecruitment}
                      disabled={togglingRecruitment}
                      className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-mono text-xs font-bold uppercase tracking-wider transition-all shadow-xs cursor-pointer ${
                        recruitmentOpen
                          ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                          : 'bg-rose-600 hover:bg-rose-500 text-white'
                      }`}
                    >
                      {recruitmentOpen ? (
                        <>
                          <ToggleRight size={20} weight="fill" />
                          <span>Registration: OPEN</span>
                        </>
                      ) : (
                        <>
                          <ToggleLeft size={20} weight="fill" />
                          <span>Registration: CLOSED</span>
                        </>
                      )}
                    </button>
                    <button
                      onClick={fetchRecruitment}
                      className="p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors border border-slate-200 cursor-pointer"
                      title="Refresh applicants list"
                    >
                      <Sparkle size={16} />
                    </button>
                  </div>
                </div>

                {/* Status overview alert */}
                <div
                  className={`p-4 rounded-2xl border text-xs font-mono flex items-center justify-between gap-4 ${
                    recruitmentOpen
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                      : 'bg-amber-50 border-amber-200 text-amber-900'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    {recruitmentOpen ? (
                      <CheckCircle size={18} weight="fill" className="text-emerald-600 shrink-0" />
                    ) : (
                      <WarningCircle size={18} weight="fill" className="text-amber-600 shrink-0" />
                    )}
                    <span>
                      {recruitmentOpen
                        ? 'Recruitment form is active. When users click "Join the Team" on the website, they see the inscription form.'
                        : 'Recruitment is currently closed. When users click "Join the Team", they are informed that registration is closed and directed to follow our social media.'}
                    </span>
                  </div>
                  <span className="shrink-0 font-bold">
                    {applications.length} Total Applicant{applications.length === 1 ? '' : 's'}
                  </span>
                </div>

                {/* Public Recruitment Link + QR Code */}
                <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center gap-4">
                  <div className="flex-1 min-w-0 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-mono font-bold text-slate-700 uppercase flex items-center gap-1.5">
                        <LinkIcon size={14} className="text-cyan-700" />
                        <span>Public Recruitment Form Link (/join)</span>
                      </span>
                      <span className="text-[11px] font-mono text-slate-400">
                        Share QR or URL for team applications
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        readOnly
                        value={`${getBaseUrl()}/join`}
                        className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono text-cyan-700 focus:outline-none select-all"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const url = `${getBaseUrl()}/join`
                          navigator.clipboard.writeText(url)
                          showNotification('Recruitment link copied to clipboard!')
                        }}
                        className="px-3 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-mono font-semibold inline-flex items-center gap-1.5 transition-colors shrink-0 cursor-pointer"
                      >
                        <Copy size={14} />
                        <span>Copy</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          openQrModal(
                            `${getBaseUrl()}/join`,
                            'Join CSSC Recruitment Portal',
                            'Scan QR code to open the club membership form'
                          )
                        }
                        className="px-3 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-xl text-xs font-mono font-semibold inline-flex items-center gap-1.5 transition-colors shrink-0 cursor-pointer"
                        title="Enlarge & Download QR Code"
                      >
                        <QrCode size={14} />
                        <span>QR</span>
                      </button>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      openQrModal(
                        `${getBaseUrl()}/join`,
                        'Join CSSC Recruitment Portal',
                        'Scan QR code to open the club membership form'
                      )
                    }
                    className="shrink-0 self-start sm:self-center cursor-pointer hover:scale-105 transition-transform"
                    title="Click to enlarge or download QR Code"
                  >
                    <QrCodeWithLogo url={`${getBaseUrl()}/join`} size={84} />
                  </button>
                </div>

                {/* Pending queue and saved decision log */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setRecruitmentView('pending')}
                      className={`px-3 py-2 rounded-xl border text-xs font-mono font-bold transition-colors ${recruitmentView === 'pending' ? 'bg-cyan-50 border-cyan-300 text-cyan-900' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'}`}
                    >
                      To Review ({pendingApplicationCount})
                    </button>
                    <button
                      type="button"
                      onClick={() => setRecruitmentView('history')}
                      className={`px-3 py-2 rounded-xl border text-xs font-mono font-bold transition-colors ${recruitmentView === 'history' ? 'bg-cyan-50 border-cyan-300 text-cyan-900' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'}`}
                    >
                      Decision History ({historyApplicationCount})
                    </button>
                  </div>

                  {/* Search Bar */}
                  <div className="relative flex-1 max-w-sm">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                      <MagnifyingGlass size={15} />
                    </span>
                    <input
                      type="text"
                      value={searchApplication}
                      onChange={(e) => setSearchApplication(e.target.value)}
                      placeholder="Filter by name, degree, or email..."
                      className="w-full pl-8 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-mono focus:outline-none focus:border-cyan-500 shadow-2xs"
                    />
                  </div>
                </div>

                {/* Applications table with its own vertical scroll area */}
                {loadingRecruitment ? (
                  <div className="py-16 text-center bg-white rounded-2xl border border-slate-200 shadow-xs">
                    <div className="w-8 h-8 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                    <p className="text-slate-500 font-mono text-sm">Loading applications…</p>
                  </div>
                ) : filteredApplications.length === 0 ? (
                  <div className="py-16 text-center border border-dashed border-slate-300 rounded-2xl bg-white shadow-xs">
                    <FolderUser size={40} className="text-slate-300 mx-auto mb-3" />
                    <p className="text-slate-600 font-bold">
                      {applications.length === 0
                        ? 'No applications received yet'
                        : recruitmentView === 'pending'
                          ? 'No applications are waiting for review'
                          : 'No recruitment decisions have been recorded yet'}
                    </p>
                    <p className="text-slate-400 text-xs mt-1">
                      {applications.length === 0
                        ? 'New applications from the Join CSSC form will appear here.'
                        : 'Use the other view to see the saved recruitment decisions.'}
                    </p>
                  </div>
                ) : (
                  <div
                    ref={recruitmentScrollRef}
                    onScroll={(e) => {
                      try { sessionStorage.setItem('cssc-admin-recruitment-scroll', String(e.currentTarget.scrollTop)) } catch { /* ignore */ }
                    }}
                    className="max-h-[62vh] min-h-48 overflow-auto overscroll-contain border border-slate-200 rounded-2xl bg-white shadow-xs"
                  >
                    <table className="min-w-[900px] w-full text-left border-collapse">
                      <thead className="sticky top-0 z-10">
                        <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-mono uppercase text-slate-500">
                          <th className="py-3 px-4">{recruitmentView === 'pending' ? 'Review' : 'Decision'}</th>
                          <th className="py-3 px-4">#</th>
                          <th className="py-3 px-4">Applicant Name</th>
                          <th className="py-3 px-4">Degree / Field</th>
                          <th className="py-3 px-4">Email</th>
                          <th className="py-3 px-4">Phone</th>
                          <th className="py-3 px-4">Applied Date</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-xs font-mono">
                        {filteredApplications.map((a, idx) => (
                            <tr key={a.id} className="hover:bg-slate-50/70 transition-colors">
                              <td className="py-3 px-4">
                                {recruitmentView === 'pending' ? (
                                  <div className="flex items-center gap-1">
                                    <button
                                      type="button"
                                      onClick={() => setSelectedApplicant(a)}
                                      className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 hover:text-cyan-800 transition-colors cursor-pointer"
                                      title="View application"
                                      aria-label={`View ${a.full_name}'s application`}
                                    >
                                      <Eye size={17} weight="bold" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => beginAcceptApplication(a)}
                                      className="p-2 rounded-lg text-emerald-700 hover:bg-emerald-50 transition-colors cursor-pointer"
                                      title="Accept and set up member"
                                      aria-label={`Accept ${a.full_name}`}
                                    >
                                      <UserPlus size={17} weight="bold" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        if (window.confirm(`Decline ${a.full_name}'s application? The decision will be saved in history.`)) {
                                          void handleDeclineApplication(a.id)
                                        }
                                      }}
                                      className="p-2 rounded-lg text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                                      title="Decline application"
                                      aria-label={`Decline ${a.full_name}`}
                                    >
                                      <X size={17} weight="bold" />
                                    </button>
                                  </div>
                                ) : (
                                  <div className="flex items-center gap-2">
                                    <span className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-full text-[10px] font-bold uppercase ${a.status === 'accepted' ? 'bg-emerald-50 text-emerald-800' : 'bg-rose-50 text-rose-700'}`}>
                                      {a.status === 'accepted' ? <CheckCircle size={13} weight="fill" /> : <X size={13} weight="bold" />}
                                      {a.status === 'accepted' ? 'Accepted' : 'Declined'}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => setSelectedApplicant(a)}
                                      className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 hover:text-cyan-800 transition-colors cursor-pointer"
                                      title="View application"
                                      aria-label={`View ${a.full_name}'s application`}
                                    >
                                      <Eye size={16} weight="bold" />
                                    </button>
                                  </div>
                                )}
                              </td>
                              <td className="py-3 px-4 text-slate-400 font-semibold">{idx + 1}</td>
                              <td className="py-3 px-4 font-bold text-slate-900 font-sans">{a.full_name}</td>
                              <td className="py-3 px-4 text-slate-700 font-medium">{a.degree}</td>
                              <td className="py-3 px-4">
                                <a
                                  href={`mailto:${a.email}`}
                                  className="text-cyan-800 font-semibold hover:underline"
                                >
                                  {a.email}
                                </a>
                              </td>
                              <td className="py-3 px-4 text-slate-600">
                                {a.phone ? (
                                  <span className="flex items-center gap-1">
                                    <Phone size={12} className="text-slate-400" />
                                    {a.phone}
                                  </span>
                                ) : (
                                  <span className="text-slate-400 italic">N/A</span>
                                )}
                              </td>
                              <td className="py-3 px-4 text-slate-500 text-[11px]">
                                {a.created_at ? a.created_at.split('T')[0] : 'N/A'}
                                {recruitmentView === 'history' && a.reviewed_at && (
                                  <div className="mt-1 text-[10px] text-slate-400">Reviewed {a.reviewed_at.split('T')[0]}</div>
                                )}
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* ═══════════════════════════════════════════════════════════
                TAB: ANTI-SPAM REGISTRATION SETTINGS
            ════════════════════════════════════════════════════════════*/}
            {activeTab === 'antispam' && (
              <div className="space-y-6 max-w-4xl">
                <form onSubmit={handleSaveAntiSpam} className="space-y-6">
                  {/* Master Toggle Header */}
                  <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <LockKey size={22} className="text-cyan-700" weight="fill" />
                        <h2 className="text-xl font-headline font-black text-[#0e1e2e]">
                          Anti-Spam Registration
                        </h2>
                      </div>
                      <p className="text-xs font-mono text-slate-500 mt-1">
                        Protect public event registration forms using long-lived browser cookies &amp; network IP rate limits. Use <strong>d</strong> for days and <strong>h</strong> for hours (e.g. <code>5d</code>, <code>1d</code>, <code>12h</code>).
                      </p>
                    </div>

                    <label className="relative inline-flex items-center gap-3 cursor-pointer shrink-0">
                      <span className={`text-xs font-mono font-bold ${antiSpamSettings.enabled ? 'text-emerald-700' : 'text-slate-500'}`}>
                        {antiSpamSettings.enabled ? 'ENABLED' : 'DISABLED'}
                      </span>
                      <input
                        type="checkbox"
                        checked={antiSpamSettings.enabled}
                        onChange={(e) =>
                          setAntiSpamSettings((prev) => ({ ...prev, enabled: e.target.checked }))
                        }
                        className="sr-only peer"
                      />
                      <div className="w-12 h-6 bg-slate-200 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:right-[26px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600 relative"></div>
                    </label>
                  </div>

                  <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h3 className="text-sm font-headline font-bold text-[#0e1e2e]">Cloudflare Turnstile CAPTCHA</h3>
                      <p className="text-xs font-mono text-slate-500 mt-1">
                        Require a Cloudflare security check for club applications, event registrations, and e-mail code requests.
                      </p>
                    </div>
                    <label className="relative inline-flex items-center gap-3 cursor-pointer shrink-0">
                      <span className={`text-xs font-mono font-bold ${antiSpamSettings.turnstile_enabled ? 'text-emerald-700' : 'text-slate-500'}`}>
                        {antiSpamSettings.turnstile_enabled ? 'ENABLED' : 'DISABLED'}
                      </span>
                      <input
                        type="checkbox"
                        checked={antiSpamSettings.turnstile_enabled}
                        onChange={(e) =>
                          setAntiSpamSettings((prev) => ({ ...prev, turnstile_enabled: e.target.checked }))
                        }
                        className="sr-only peer"
                      />
                      <div className="w-12 h-6 bg-slate-200 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:right-[26px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-cyan-600 relative"></div>
                    </label>
                  </div>

                  <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
                    <div>
                      <h3 className="text-sm font-headline font-bold text-[#0e1e2e]">Registration verification method</h3>
                      <p className="text-xs font-mono text-slate-500 mt-1">Choose one anti-spam method for public event registrations.</p>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <label className={`flex gap-3 p-4 rounded-xl border cursor-pointer transition-colors ${antiSpamSettings.mode === 'cookie_ip' ? 'border-cyan-500 bg-cyan-50' : 'border-slate-200 bg-white'}`}>
                        <input
                          type="radio"
                          name="antiSpamMode"
                          value="cookie_ip"
                          checked={antiSpamSettings.mode === 'cookie_ip'}
                          onChange={() => setAntiSpamSettings((prev) => ({ ...prev, mode: 'cookie_ip' }))}
                          className="mt-1 accent-cyan-600"
                        />
                        <span>
                          <strong className="block text-sm text-slate-900">IP + browser cookie limits</strong>
                          <span className="block text-xs text-slate-500 mt-1">Use the limits configured below.</span>
                        </span>
                      </label>
                      <label className={`flex gap-3 p-4 rounded-xl border cursor-pointer transition-colors ${antiSpamSettings.mode === 'university_email_otp' ? 'border-cyan-500 bg-cyan-50' : 'border-slate-200 bg-white'}`}>
                        <input
                          type="radio"
                          name="antiSpamMode"
                          value="university_email_otp"
                          checked={antiSpamSettings.mode === 'university_email_otp'}
                          onChange={() => setAntiSpamSettings((prev) => ({ ...prev, mode: 'university_email_otp' }))}
                          className="mt-1 accent-cyan-600"
                        />
                        <span>
                          <strong className="block text-sm text-slate-900">E-mail OTP verification</strong>
                          <span className="block text-xs text-slate-500 mt-1">Send a code to addresses on the allowed e-mail services below. An e-mail field is added to event forms when needed.</span>
                        </span>
                      </label>
                    </div>
                    {antiSpamSettings.mode === 'university_email_otp' && (
                      <div className="space-y-4">
                        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-3">
                          <div>
                            <h3 className="text-sm font-headline font-bold text-[#0e1e2e]">Allowed e-mail services</h3>
                            <p className="text-xs font-mono text-slate-500 mt-1">Only addresses ending in one of these domains can receive a verification code.</p>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {antiSpamSettings.otp_domains.map((domain) => (
                              <span key={domain} className="inline-flex items-center gap-2 rounded-full border border-cyan-200 bg-cyan-50 px-3 py-1.5 text-xs font-mono font-semibold text-cyan-900">
                                {domain}
                                <button
                                  type="button"
                                  disabled={antiSpamSettings.otp_domains.length <= 1}
                                  onClick={() => setAntiSpamSettings((prev) => ({ ...prev, otp_domains: prev.otp_domains.filter((item) => item !== domain) }))}
                                  className="rounded-full text-cyan-800 hover:text-rose-700 disabled:opacity-40"
                                  aria-label={`Remove ${domain}`}
                                >×</button>
                              </span>
                            ))}
                          </div>
                          <div className="flex flex-col sm:flex-row gap-2">
                            <input
                              type="text"
                              value={newOtpDomain}
                              onChange={(e) => setNewOtpDomain(e.target.value)}
                              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleAddOtpDomain() } }}
                              placeholder="@example.com"
                              className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono focus:border-cyan-500 focus:outline-none"
                            />
                            <button type="button" onClick={handleAddOtpDomain} className="rounded-lg bg-cyan-700 px-4 py-2 text-sm font-bold text-white hover:bg-cyan-800">Add service</button>
                          </div>
                        </div>
                        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
                          <label className="block text-sm font-headline font-bold text-[#0e1e2e]" htmlFor="otp-network-hourly-limit">Network request limit per hour</label>
                          <p className="text-xs font-mono text-slate-500 mt-1">Maximum verification requests allowed from one network in an hour.</p>
                          <input
                            id="otp-network-hourly-limit"
                            type="number"
                            min={1}
                            max={500}
                            value={antiSpamSettings.otp_ip_hourly_limit}
                            onChange={(e) => setAntiSpamSettings((prev) => ({ ...prev, otp_ip_hourly_limit: Math.max(1, Math.min(500, Math.floor(Number(e.target.value) || 1))) }))}
                            className="mt-2 w-full max-w-xs rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono focus:border-cyan-500 focus:outline-none"
                          />
                        </div>
                        <p className="text-xs font-mono text-amber-800 bg-amber-50 border border-amber-200 rounded-lg p-3">
                          E-mail delivery uses <code>SMTP_HOST</code>, <code>SMTP_PORT</code>, <code>SMTP_USER</code>, <code>SMTP_PASS</code>, and <code>SMTP_FROM</code> from the server environment. Only the selected verification method is applied.
                        </p>
                      </div>
                    )}
                  </div>

                  {antiSpamSettings.mode === 'cookie_ip' && <>
                  {/* Per-Event Limits */}
                  <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
                    <div>
                      <h3 className="text-sm font-headline font-bold text-[#0e1e2e]">
                        Per-Event Limits
                      </h3>
                      <p className="text-xs font-mono text-slate-500">
                        Applied individually to each event. If Cookie Limit is set to 1, returning browsers automatically see their existing confirmation pass &amp; QR code.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                        <div className="text-xs font-mono font-bold uppercase text-cyan-800">
                          Browser Cookie Limit (Per Event)
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-[11px] font-mono text-slate-600 mb-1">
                              Max Registrations
                            </label>
                            <input
                              type="number"
                              min={1}
                              max={100}
                              value={antiSpamSettings.per_event.cookie_max}
                              onChange={(e) =>
                                setAntiSpamSettings((prev) => ({
                                  ...prev,
                                  per_event: { ...prev.per_event, cookie_max: Number(e.target.value) },
                                }))
                              }
                              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-mono font-bold focus:outline-none focus:border-cyan-500"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-mono text-slate-600 mb-1">
                              Keep in DB (d / h)
                            </label>
                            <input
                              type="text"
                              value={antiSpamSettings.per_event.cookie_duration}
                              onChange={(e) =>
                                setAntiSpamSettings((prev) => ({
                                  ...prev,
                                  per_event: { ...prev.per_event, cookie_duration: e.target.value },
                                }))
                              }
                              placeholder="5d"
                              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-mono font-bold focus:outline-none focus:border-cyan-500"
                            />
                          </div>
                        </div>
                      </div>

                      <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                        <div className="text-xs font-mono font-bold uppercase text-cyan-800">
                          IP Network Limit (Per Event)
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-[11px] font-mono text-slate-600 mb-1">
                              Max Persons / IP
                            </label>
                            <input
                              type="number"
                              min={1}
                              max={500}
                              value={antiSpamSettings.per_event.ip_max}
                              onChange={(e) =>
                                setAntiSpamSettings((prev) => ({
                                  ...prev,
                                  per_event: { ...prev.per_event, ip_max: Number(e.target.value) },
                                }))
                              }
                              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-mono font-bold focus:outline-none focus:border-cyan-500"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-mono text-slate-600 mb-1">
                              Keep in DB (d / h)
                            </label>
                            <input
                              type="text"
                              value={antiSpamSettings.per_event.ip_duration}
                              onChange={(e) =>
                                setAntiSpamSettings((prev) => ({
                                  ...prev,
                                  per_event: { ...prev.per_event, ip_duration: e.target.value },
                                }))
                              }
                              placeholder="1d"
                              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-mono font-bold focus:outline-none focus:border-cyan-500"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* All-Events Global Limits */}
                  <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
                    <div>
                      <h3 className="text-sm font-headline font-bold text-[#0e1e2e]">
                        Global Limits (Across All Events)
                      </h3>
                      <p className="text-xs font-mono text-slate-500">
                        Recommended defaults: max 5 registrations per browser over 7d, and max 25 per IP over 1d across all events combined.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-mono font-bold uppercase text-slate-700">
                            Global Cookie Limit
                          </span>
                          <input
                            type="checkbox"
                            checked={antiSpamSettings.all_events.cookie_enabled}
                            onChange={(e) =>
                              setAntiSpamSettings((prev) => ({
                                ...prev,
                                all_events: { ...prev.all_events, cookie_enabled: e.target.checked },
                              }))
                            }
                            className="accent-cyan-600 w-4 h-4 cursor-pointer"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-[11px] font-mono text-slate-600 mb-1">
                              Max Total Regs
                            </label>
                            <input
                              type="number"
                              min={1}
                              max={500}
                              disabled={!antiSpamSettings.all_events.cookie_enabled}
                              value={antiSpamSettings.all_events.cookie_max}
                              onChange={(e) =>
                                setAntiSpamSettings((prev) => ({
                                  ...prev,
                                  all_events: { ...prev.all_events, cookie_max: Number(e.target.value) },
                                }))
                              }
                              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-mono font-bold disabled:opacity-50 focus:outline-none focus:border-cyan-500"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-mono text-slate-600 mb-1">
                              Keep in DB (d / h)
                            </label>
                            <input
                              type="text"
                              disabled={!antiSpamSettings.all_events.cookie_enabled}
                              value={antiSpamSettings.all_events.cookie_duration}
                              onChange={(e) =>
                                setAntiSpamSettings((prev) => ({
                                  ...prev,
                                  all_events: { ...prev.all_events, cookie_duration: e.target.value },
                                }))
                              }
                              placeholder="7d"
                              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-mono font-bold disabled:opacity-50 focus:outline-none focus:border-cyan-500"
                            />
                          </div>
                        </div>
                      </div>

                      <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-mono font-bold uppercase text-slate-700">
                            Global IP Network Limit
                          </span>
                          <input
                            type="checkbox"
                            checked={antiSpamSettings.all_events.ip_enabled}
                            onChange={(e) =>
                              setAntiSpamSettings((prev) => ({
                                ...prev,
                                all_events: { ...prev.all_events, ip_enabled: e.target.checked },
                              }))
                            }
                            className="accent-cyan-600 w-4 h-4 cursor-pointer"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-[11px] font-mono text-slate-600 mb-1">
                              Max Total / IP
                            </label>
                            <input
                              type="number"
                              min={1}
                              max={2000}
                              disabled={!antiSpamSettings.all_events.ip_enabled}
                              value={antiSpamSettings.all_events.ip_max}
                              onChange={(e) =>
                                setAntiSpamSettings((prev) => ({
                                  ...prev,
                                  all_events: { ...prev.all_events, ip_max: Number(e.target.value) },
                                }))
                              }
                              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-mono font-bold disabled:opacity-50 focus:outline-none focus:border-cyan-500"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-mono text-slate-600 mb-1">
                              Keep in DB (d / h)
                            </label>
                            <input
                              type="text"
                              disabled={!antiSpamSettings.all_events.ip_enabled}
                              value={antiSpamSettings.all_events.ip_duration}
                              onChange={(e) =>
                                setAntiSpamSettings((prev) => ({
                                  ...prev,
                                  all_events: { ...prev.all_events, ip_duration: e.target.value },
                                }))
                              }
                              placeholder="1d"
                              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-mono font-bold disabled:opacity-50 focus:outline-none focus:border-cyan-500"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  </>}

                  {/* Active DB Records + Save Footer */}
                  <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-4">
                    <div className="text-xs font-mono text-slate-600">
                      Active DB Records:{' '}
                      <strong className="text-[#0e1e2e]">{antiSpamStats.cookie_records_count}</strong> cookies ·{' '}
                      <strong className="text-[#0e1e2e]">{antiSpamStats.ip_records_count}</strong> IPs
                    </div>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={handleClearAntiSpamRecords}
                        className="px-4 py-2 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-mono font-bold transition-colors cursor-pointer"
                      >
                        Clear Tracking Logs
                      </button>
                      <button
                        type="submit"
                        disabled={savingAntiSpam}
                        className="px-5 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-mono font-bold transition-colors shadow-xs disabled:opacity-50 cursor-pointer"
                      >
                        {savingAntiSpam ? 'Saving...' : 'Save Anti-Spam Settings'}
                      </button>
                    </div>
                  </div>
                </form>
              </div>
            )}

            {activeTab === 'qrcode' && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-xl font-headline font-black text-[#0e1e2e] flex items-center gap-2">
                    <QrCode size={22} className="text-cyan-700" weight="fill" />
                    QR Code Generator
                  </h2>
                  <p className="mt-1 text-xs font-mono text-slate-500">Create a downloadable CSSC QR code from a web link or plain text.</p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_360px] gap-6 items-start">
                  <section className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setQrGeneratorMode('link')}
                        className={`px-4 py-2 rounded-xl border text-xs font-mono font-bold transition-colors ${qrGeneratorMode === 'link' ? 'bg-cyan-50 border-cyan-300 text-cyan-900' : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}
                      >
                        <LinkIcon size={14} className="inline mr-1.5" />Link
                      </button>
                      <button
                        type="button"
                        onClick={() => setQrGeneratorMode('text')}
                        className={`px-4 py-2 rounded-xl border text-xs font-mono font-bold transition-colors ${qrGeneratorMode === 'text' ? 'bg-cyan-50 border-cyan-300 text-cyan-900' : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}
                      >
                        <ChatText size={14} className="inline mr-1.5" />Text
                      </button>
                    </div>

                    <label className="block text-xs font-mono font-bold uppercase text-slate-700">
                      {qrGeneratorMode === 'link' ? 'Web link' : 'Text to encode'}
                      {qrGeneratorMode === 'link' ? (
                        <input
                          type="text"
                          inputMode="url"
                          value={qrGeneratorValue}
                          maxLength={500}
                          onChange={(e) => setQrGeneratorValue(e.target.value)}
                          placeholder="https://example.com"
                          className="mt-2 w-full px-3.5 py-3 border border-slate-300 rounded-xl text-sm font-sans font-normal focus:outline-none focus:border-cyan-500"
                        />
                      ) : (
                        <textarea
                          value={qrGeneratorValue}
                          maxLength={500}
                          onChange={(e) => setQrGeneratorValue(e.target.value)}
                          rows={7}
                          placeholder="Type the text you want people to scan..."
                          className="mt-2 w-full px-3.5 py-3 border border-slate-300 rounded-xl text-sm font-sans font-normal focus:outline-none focus:border-cyan-500 resize-y"
                        />
                      )}
                    </label>
                    <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                      <span>Up to 500 characters</span>
                      <span>{qrGeneratorValue.length}/500</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setQrGeneratorValue('')}
                      disabled={!qrGeneratorValue}
                      className="px-3 py-2 rounded-lg border border-slate-200 text-slate-600 text-xs font-mono font-bold hover:bg-slate-50 disabled:opacity-40"
                    >
                      Clear
                    </button>
                  </section>

                  <section className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs min-h-80 flex flex-col items-center justify-center text-center">
                    {qrGeneratorValue.trim() ? (
                      <QrCodeWithLogo
                        url={qrGeneratorValue.trim()}
                        size={250}
                        showActions
                        filename="cssc-custom-qr-code.png"
                      />
                    ) : (
                      <div className="text-slate-400">
                        <QrCode size={56} className="mx-auto mb-3 text-slate-300" />
                        <p className="font-semibold text-slate-600">Your QR code will appear here</p>
                        <p className="text-xs mt-1">Enter a link or text to get started.</p>
                      </div>
                    )}
                  </section>
                </div>
              </div>
            )}
          </>
        )}
      </main>

      {/* EVENT MODAL (ADD / EDIT) */}
      {showEventModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-2xl w-full p-6 sm:p-7 shadow-2xl relative my-8 max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setShowEventModal(false)}
              className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
            >
              <X size={20} />
            </button>

            <div className="mb-5 pb-3 border-b border-slate-100">
              <span className="text-[11px] font-mono uppercase tracking-wider text-cyan-600 font-bold">
                {editingEvent ? 'Workshop Management' : 'Academic Calendar'}
              </span>
              <h2 className="text-xl font-headline font-bold text-[#0e1e2e]">
                {editingEvent ? `Edit Event: ${editingEvent.title}` : 'Add New Academic Workshop / Event'}
              </h2>
            </div>

            <form onSubmit={handleSaveEvent} className="space-y-4">
              <div>
                <label className="block text-xs font-mono uppercase text-slate-700 font-semibold mb-1">
                  Event Title *
                </label>
                <input
                  type="text"
                  required
                  value={eventForm.title}
                  onChange={(e) => setEventForm({ ...eventForm, title: e.target.value })}
                  placeholder="e.g. Docker & Containers Masterclass"
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-mono uppercase text-slate-700 font-semibold mb-1">
                    ISO Date Mode *
                  </label>
                  <select
                    value={eventForm.date_mode}
                    onChange={(e) => setEventForm({ ...eventForm, date_mode: e.target.value as any })}
                    className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm font-mono focus:outline-none focus:border-cyan-500 bg-white mb-2"
                  >
                    <option value="date">Specific ISO Date (YYYY-MM-DD)</option>
                    <option value="tbd">TO BE DETERMINED</option>
                    <option value="unspecified">Unspecified (Hide date tag on site)</option>
                  </select>
                  {eventForm.date_mode === 'date' && (
                    <input
                      type="date"
                      required
                      value={eventForm.date}
                      onChange={(e) => setEventForm({ ...eventForm, date: e.target.value })}
                      className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm font-mono focus:outline-none focus:border-cyan-500"
                    />
                  )}
                </div>
                <div>
                  <label className="block text-xs font-mono uppercase text-slate-700 font-semibold mb-1">
                    Duration (Days)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="365"
                    step="1"
                    placeholder="0 (no day session tag)"
                    value={eventForm.duration_days}
                    onChange={(e) => setEventForm({ ...eventForm, duration_days: e.target.value })}
                    className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm font-mono focus:outline-none focus:border-cyan-500 bg-white"
                  />
                  <p className="text-[10px] text-slate-400 font-mono mt-1">
                    Optional: enter 0 or leave empty to omit the day session tag.
                  </p>
                </div>
              </div>

              {/* Starts At Toggle and Strict Input */}
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-2.5">
                <div className="flex items-center justify-between">
                  <div>
                    <label className="text-xs font-mono font-bold uppercase text-slate-800 flex items-center gap-1.5 cursor-pointer">
                      <Clock size={16} className="text-cyan-700" />
                      <span>Specify Starting Hour (Starts At)</span>
                    </label>
                    <p className="text-[11px] text-slate-500">
                      Enable to specify the exact time the event starts in Africa/Algiers timezone.
                    </p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={eventForm.has_start_time}
                      onChange={(e) =>
                        setEventForm({
                          ...eventForm,
                          has_start_time: e.target.checked,
                          start_time: e.target.checked ? (eventForm.start_time || '10:00 AM') : '',
                        })
                      }
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-cyan-600"></div>
                  </label>
                </div>

                {eventForm.has_start_time && (
                  <div className="pt-2 border-t border-slate-200 animate-fadeIn">
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-xs font-mono uppercase text-slate-700 font-semibold">
                        Strict Starts At (hh:mm AM/PM) *
                      </label>
                      <span className={`text-[10px] font-mono px-2 py-0.5 rounded ${isValidStrictTime(eventForm.start_time) ? 'bg-emerald-100 text-emerald-800 font-bold' : 'bg-rose-100 text-rose-800 font-semibold'}`}>
                        {isValidStrictTime(eventForm.start_time) ? '✓ Valid format' : '✗ Strict format required'}
                      </span>
                    </div>
                    <input
                      type="text"
                      required={eventForm.has_start_time}
                      value={eventForm.start_time}
                      onChange={(e) => setEventForm({ ...eventForm, start_time: e.target.value })}
                      placeholder="10:00 AM"
                      className={`w-full px-3.5 py-2 border rounded-xl text-sm font-mono focus:outline-none ${isValidStrictTime(eventForm.start_time) ? 'border-emerald-300 focus:border-emerald-500 bg-white' : 'border-rose-300 focus:border-rose-500 bg-rose-50/30'}`}
                    />
                    <p className="text-[11px] text-slate-500 font-mono mt-1">
                      Format: <span className="font-semibold text-slate-700">hh:mm AM/PM</span> (e.g. <span className="text-cyan-700 font-semibold">10:00 AM</span>, <span className="text-cyan-700 font-semibold">02:30 PM</span>, <span className="text-cyan-700 font-semibold">09:15 AM</span>).
                    </p>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-mono uppercase text-slate-700 font-semibold mb-1">
                    Location
                  </label>
                  <input
                    type="text"
                    value={eventForm.location}
                    onChange={(e) => setEventForm({ ...eventForm, location: e.target.value })}
                    placeholder="Faculty of MIT Rooms"
                    className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm focus:outline-none focus:border-cyan-500"
                  />
                </div>
                {/* Event Type */}
                <div>
                  <label className="block text-xs font-mono uppercase text-slate-700 font-semibold mb-1">
                    Event Type *
                  </label>
                  <select
                    value={eventForm.type}
                    onChange={(e) => setEventForm({ ...eventForm, type: e.target.value as any })}
                    className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm font-mono focus:outline-none focus:border-cyan-500 bg-white"
                  >
                    <option value="workshop">Workshop (Atelier)</option>
                    <option value="bootcamp">Bootcamp (Formation Intensive)</option>
                    <option value="news">News (Actualité / Annonce)</option>
                    <option value="unclassified">Unclassified (Non classé)</option>
                  </select>
                </div>
                {/* Status */}
                <div>
                  <label className="block text-xs font-mono uppercase text-slate-700 font-semibold mb-1">
                    Status
                  </label>
                  <select
                    value={eventForm.status}
                    onChange={(e) => setEventForm({ ...eventForm, status: e.target.value as any })}
                    className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm font-mono focus:outline-none focus:border-cyan-500 bg-white"
                  >
                    <option value="upcoming">Upcoming (Scheduled)</option>
                    <option value="started">Started (In Progress)</option>
                    <option value="completed">Completed (Finished)</option>
                    <option value="unspecified">Unspecified (Hidden on site & locked)</option>
                  </select>
                </div>
              </div>

              {/* Event Registration & Inscription Link Setting */}
              <div className="bg-slate-50/80 p-4 rounded-xl border border-slate-200 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <label className="text-xs font-mono uppercase text-slate-700 font-semibold block">
                      Student Inscription & Invitation Link
                    </label>
                    <p className="text-[11px] text-slate-500">
                      Decide whether to create an invitation link for students to register for this event online.
                    </p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer shrink-0">
                    <input
                      type="checkbox"
                      checked={eventForm.registration_enabled}
                      onChange={(e) =>
                        setEventForm({ ...eventForm, registration_enabled: e.target.checked })
                      }
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-cyan-600"></div>
                  </label>
                </div>

                {eventForm.registration_enabled && (
                  <div className="pt-2 border-t border-slate-200/60 space-y-3">
                    {/* Registration Type Selector (On-site vs External) */}
                    <div className="bg-white border border-slate-200 rounded-xl p-3 space-y-2.5">
                      <div>
                        <label className="text-[11px] font-mono uppercase text-slate-700 font-bold block">
                          Registration Type
                        </label>
                        <p className="text-[11px] text-slate-500">
                          Choose whether students register on this website or get redirected to an external link.
                        </p>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setEventForm({ ...eventForm, registration_type: 'onsite' })}
                          className={`px-3 py-2 rounded-lg border text-xs font-mono font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                            eventForm.registration_type === 'onsite'
                              ? 'bg-cyan-50 border-cyan-500 text-cyan-900 ring-1 ring-cyan-500'
                              : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                          }`}
                        >
                          <GraduationCap size={15} />
                          <span>On-site Form</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setEventForm({ ...eventForm, registration_type: 'external' })}
                          className={`px-3 py-2 rounded-lg border text-xs font-mono font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                            eventForm.registration_type === 'external'
                              ? 'bg-cyan-50 border-cyan-500 text-cyan-900 ring-1 ring-cyan-500'
                              : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                          }`}
                        >
                          <ArrowSquareOut size={15} />
                          <span>External Link</span>
                        </button>
                      </div>

                      {eventForm.registration_type === 'external' && (
                        <div className="pt-1">
                          <label className="text-[11px] font-mono uppercase text-slate-700 font-bold block mb-1">
                            External Registration URL *
                          </label>
                          <input
                            type="url"
                            required
                            value={eventForm.registration_url}
                            onChange={(e) => setEventForm({ ...eventForm, registration_url: e.target.value })}
                            placeholder="https://forms.gle/..."
                            className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs font-mono text-slate-800 focus:outline-none focus:border-cyan-500"
                          />
                        </div>
                      )}
                    </div>

                    {eventForm.registration_type === 'onsite' && (
                      <>
                        <div className="text-[11px] font-mono text-cyan-800 bg-cyan-50 border border-cyan-200 p-2.5 rounded-lg flex items-start gap-2">
                          <GraduationCap size={16} className="text-cyan-600 shrink-0 mt-0.5" />
                          <span>
                            Students who open this invite link will fill out your configured registration form. Only admins can see and manage the registered participants.
                          </span>
                        </div>

                        {/* Max Seat Limit per Event (Default 60, preserved even if closed & reopened) */}
                        <div className="bg-white border border-slate-200 rounded-xl p-3 flex flex-wrap items-center justify-between gap-3">
                          <div>
                            <label className="text-[11px] font-mono uppercase text-slate-700 font-bold block">
                              Event Seat Limit (Default: 60)
                            </label>
                            <p className="text-[11px] text-slate-500">
                              Maximum attendees allowed to register online before showing &quot;Places are full&quot;.
                            </p>
                          </div>
                          <input
                            type="number"
                            min={1}
                            max={10000}
                            value={eventForm.max_seats}
                            onChange={(e) => setEventForm({ ...eventForm, max_seats: e.target.value })}
                            className="w-24 px-3 py-1.5 border border-slate-300 rounded-lg text-xs font-mono font-bold text-[#0e1e2e] focus:outline-none focus:border-cyan-500"
                          />
                        </div>

                        {editingEvent && (
                          <div className="space-y-2 pt-1">
                            <label className="text-[10px] font-mono uppercase text-slate-500 font-semibold block">
                              Generated Public Invitation URL &amp; QR Code:
                            </label>
                            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                              <div className="flex-1 flex items-center gap-2">
                                <input
                                  type="text"
                                  readOnly
                                  value={`${getBaseUrl()}/events/${editingEvent.id}/register`}
                                  className="flex-1 px-3 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-mono text-slate-700 focus:outline-none"
                                />
                                <button
                                  type="button"
                                  onClick={() => handleCopyInviteLink(editingEvent.id)}
                                  className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-mono font-semibold inline-flex items-center gap-1.5 transition-colors shrink-0 cursor-pointer"
                                >
                                  <Copy size={13} />
                                  <span>Copy Link</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    openQrModal(
                                      `${getBaseUrl()}/events/${editingEvent.id}/register`,
                                      editingEvent.title,
                                      'Scan QR code to open the event registration form'
                                    )
                                  }
                                  className="px-2.5 py-1.5 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg text-xs font-mono font-semibold inline-flex items-center gap-1 transition-colors shrink-0 cursor-pointer"
                                  title="Enlarge & Download QR Code"
                                >
                                  <QrCode size={14} />
                                  <span>QR</span>
                                </button>
                              </div>
                              <button
                                type="button"
                                onClick={() =>
                                  openQrModal(
                                    `${getBaseUrl()}/events/${editingEvent.id}/register`,
                                    editingEvent.title,
                                    'Scan QR code to open the event registration form'
                                  )
                                }
                                className="shrink-0 self-start sm:self-center cursor-pointer hover:scale-105 transition-transform"
                                title="Click to enlarge or download QR Code"
                              >
                                <QrCodeWithLogo
                                  url={`${getBaseUrl()}/events/${editingEvent.id}/register`}
                                  size={84}
                                />
                              </button>
                            </div>
                          </div>
                        )}

                    {/* Dynamic Registration Form Builder */}
                    <div className="pt-3 mt-2 border-t border-slate-200/80 space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <label className="text-[11px] font-mono uppercase text-slate-700 font-bold block">
                            Customize Registration Form ({eventForm.registration_fields.length} fields)
                          </label>
                          <p className="text-[11px] text-slate-500">
                            Edit upper labels, switch between normal/long fields, toggle required/optional, or add/remove fields.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setEventForm((prev) => ({
                              ...prev,
                              registration_fields: cloneDefaultRegistrationFields(),
                            }))
                          }
                          className="text-[11px] font-mono font-semibold text-slate-500 hover:text-cyan-700 underline cursor-pointer"
                        >
                          Reset to Default
                        </button>
                      </div>

                      <div className="space-y-2">
                        {eventForm.registration_fields.map((field, idx) => {
                          const hasOptions =
                            field.type === 'radio' || field.type === 'select' || field.type === 'checkbox'
                          const fieldOptions = field.options || []
                          return (
                          <div
                            key={field.id}
                            className="bg-white border border-slate-200 rounded-xl p-2.5 space-y-2"
                          >
                            <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                              <div className="flex-1 min-w-0">
                                <input
                                  type="text"
                                  value={field.label}
                                  onChange={(e) => {
                                    const next = [...eventForm.registration_fields]
                                    next[idx] = { ...next[idx], label: e.target.value }
                                    setEventForm({ ...eventForm, registration_fields: next })
                                  }}
                                  placeholder="Field upper label..."
                                  className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg text-xs font-semibold text-slate-800 focus:outline-none focus:border-cyan-500"
                                />
                              </div>
                              <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                                <select
                                  value={field.type}
                                  onChange={(e) => {
                                    const nextType = e.target.value as RegistrationFieldType
                                    const next = [...eventForm.registration_fields]
                                    const needsDefaultOpts =
                                      (nextType === 'radio' || nextType === 'select') &&
                                      (!next[idx].options || next[idx].options!.length === 0)
                                    next[idx] = {
                                      ...next[idx],
                                      type: nextType,
                                      ...(needsDefaultOpts ? { options: ['Option 1', 'Option 2'] } : {}),
                                    }
                                    setEventForm({ ...eventForm, registration_fields: next })
                                  }}
                                  className="px-2 py-1.5 border border-slate-300 rounded-lg text-[11px] font-mono bg-slate-50 text-slate-700 focus:outline-none focus:border-cyan-500"
                                >
                                  <option value="text">Normal Field</option>
                                  <option value="textarea">Long Field</option>
                                  <option value="email">Email Field</option>
                                  <option value="radio">Radio Choose</option>
                                  <option value="select">Combo Box</option>
                                  <option value="checkbox">Checkbox</option>
                                </select>
                                <button
                                  type="button"
                                  onClick={() => {
                                    const next = [...eventForm.registration_fields]
                                    next[idx] = { ...next[idx], required: !next[idx].required }
                                    setEventForm({ ...eventForm, registration_fields: next })
                                  }}
                                  className={`px-2.5 py-1.5 rounded-lg text-[11px] font-mono font-bold border transition-colors cursor-pointer ${
                                    field.required
                                      ? 'bg-cyan-50 text-cyan-800 border-cyan-300'
                                      : 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200'
                                  }`}
                                  title="Toggle Required / Optional"
                                >
                                  {field.required ? 'Required *' : 'Optional'}
                                </button>
                                <button
                                  type="button"
                                  disabled={eventForm.registration_fields.length <= 1}
                                  onClick={() => {
                                    if (eventForm.registration_fields.length <= 1) return
                                    setEventForm({
                                      ...eventForm,
                                      registration_fields: eventForm.registration_fields.filter(
                                        (_, i) => i !== idx
                                      ),
                                    })
                                  }}
                                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
                                  title="Remove Field"
                                >
                                  <Trash size={14} />
                                </button>
                              </div>
                            </div>

                            {/* Options editor for Radio / Combo Box / Checkbox */}
                            {hasOptions && (
                              <div className="pt-2 border-t border-slate-100 space-y-1.5">
                                <div className="flex items-center justify-between">
                                  <span className="text-[10px] font-mono uppercase text-slate-500 font-semibold">
                                    {field.type === 'checkbox'
                                      ? 'Options (leave empty for single Yes/No checkbox)'
                                      : 'Options'}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const next = [...eventForm.registration_fields]
                                      const opts = [...(next[idx].options || [])]
                                      opts.push(`Option ${opts.length + 1}`)
                                      next[idx] = { ...next[idx], options: opts }
                                      setEventForm({ ...eventForm, registration_fields: next })
                                    }}
                                    className="text-[10px] font-mono font-bold text-cyan-700 hover:text-cyan-800 inline-flex items-center gap-0.5 cursor-pointer"
                                  >
                                    <Plus size={11} weight="bold" /> Add Option
                                  </button>
                                </div>
                                {fieldOptions.length > 0 && (
                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                                    {fieldOptions.map((opt, optIdx) => (
                                      <div key={optIdx} className="flex items-center gap-1">
                                        <input
                                          type="text"
                                          value={opt}
                                          onChange={(e) => {
                                            const next = [...eventForm.registration_fields]
                                            const opts = [...(next[idx].options || [])]
                                            opts[optIdx] = e.target.value
                                            next[idx] = { ...next[idx], options: opts }
                                            setEventForm({ ...eventForm, registration_fields: next })
                                          }}
                                          placeholder={`Option ${optIdx + 1}`}
                                          className="flex-1 px-2 py-1 border border-slate-200 rounded-lg text-[11px] font-mono bg-slate-50 focus:bg-white focus:outline-none focus:border-cyan-500"
                                        />
                                        <button
                                          type="button"
                                          onClick={() => {
                                            const next = [...eventForm.registration_fields]
                                            const opts = (next[idx].options || []).filter((_, i) => i !== optIdx)
                                            next[idx] = { ...next[idx], options: opts }
                                            setEventForm({ ...eventForm, registration_fields: next })
                                          }}
                                          className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                                          title="Remove option"
                                        >
                                          <X size={12} />
                                        </button>
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                          )
                        })}
                      </div>

                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() =>
                            setEventForm({
                              ...eventForm,
                              registration_fields: [
                                ...eventForm.registration_fields,
                                {
                                  id: `field_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
                                  label: 'New Field',
                                  type: 'text',
                                  required: false,
                                  placeholder: '',
                                },
                              ],
                            })
                          }
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-mono font-bold transition-colors cursor-pointer"
                        >
                          <Plus size={12} weight="bold" />
                          <span>Normal</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setEventForm({
                              ...eventForm,
                              registration_fields: [
                                ...eventForm.registration_fields,
                                {
                                  id: `field_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
                                  label: 'Additional Details',
                                  type: 'textarea',
                                  required: false,
                                  placeholder: '',
                                },
                              ],
                            })
                          }
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-cyan-700 hover:bg-cyan-600 text-white text-[11px] font-mono font-bold transition-colors cursor-pointer"
                        >
                          <Plus size={12} weight="bold" />
                          <span>Long</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setEventForm({
                              ...eventForm,
                              registration_fields: [
                                ...eventForm.registration_fields,
                                {
                                  id: `field_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
                                  label: 'Choice',
                                  type: 'radio',
                                  required: false,
                                  options: ['Option 1', 'Option 2'],
                                },
                              ],
                            })
                          }
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-indigo-700 hover:bg-indigo-600 text-white text-[11px] font-mono font-bold transition-colors cursor-pointer"
                        >
                          <Plus size={12} weight="bold" />
                          <span>Radio</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setEventForm({
                              ...eventForm,
                              registration_fields: [
                                ...eventForm.registration_fields,
                                {
                                  id: `field_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
                                  label: 'Select Option',
                                  type: 'select',
                                  required: false,
                                  options: ['Option 1', 'Option 2'],
                                },
                              ],
                            })
                          }
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-teal-700 hover:bg-teal-600 text-white text-[11px] font-mono font-bold transition-colors cursor-pointer"
                        >
                          <Plus size={12} weight="bold" />
                          <span>Combo Box</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setEventForm({
                              ...eventForm,
                              registration_fields: [
                                ...eventForm.registration_fields,
                                {
                                  id: `field_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
                                  label: 'Agreement / Topics',
                                  type: 'checkbox',
                                  required: false,
                                  options: ['Option 1', 'Option 2'],
                                },
                              ],
                            })
                          }
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-[11px] font-mono font-bold transition-colors cursor-pointer"
                        >
                          <Plus size={12} weight="bold" />
                          <span>Checkbox</span>
                        </button>
                      </div>
                    </div>
                      </>
                    )}
                  </div>
                )}
              </div>

              {/* Event Photos & Gallery Section */}
              <div className="bg-slate-50/80 p-4 rounded-xl border border-slate-200 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <label className="block text-xs font-mono uppercase text-slate-700 font-semibold">
                      Workshop Archive Gallery
                    </label>
                    <p className="text-[11px] text-slate-500">
                      {currentEventImages.length > 0
                        ? `${currentEventImages.length} media item${currentEventImages.length === 1 ? '' : 's'} in this event archive`
                        : 'No photos or videos uploaded for this workshop yet'}
                    </p>
                    <p className="text-[10px] text-slate-400">Photos: JPEG, PNG, WebP. Videos: MP4, M4V, WebM, MOV, OGV (100 MB max each). Drag &amp; drop items to reorder (first photo is the home page cover).</p>
                  </div>

                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-700 hover:bg-cyan-600 text-white text-xs font-mono font-medium cursor-pointer transition-colors shadow-xs">
                    <UploadSimple size={15} />
                    <span>{uploadingEventImg ? 'Uploading...' : 'Upload Photos & Videos'}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,video/mp4,video/webm,video/quicktime,video/ogg,video/x-m4v,.jpg,.jpeg,.png,.webp,.mp4,.m4v,.webm,.mov,.ogv"
                      multiple
                      onChange={handleEventImageUpload}
                      className="hidden"
                      disabled={uploadingEventImg}
                    />
                  </label>
                </div>

                {/* Folder Selector */}
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-mono text-slate-500 shrink-0">Folder:</span>
                  <select
                    value={eventForm.folder}
                    onChange={(e) => {
                      const newFolder = e.target.value
                      setEventForm({ ...eventForm, folder: newFolder })
                      const matching = events.find((ev) => ev.folder === newFolder)
                      if (matching && matching.images) {
                        setCurrentEventImages(matching.images)
                      }
                    }}
                    className="flex-1 px-3 py-1.5 border border-slate-300 bg-white rounded-lg text-xs font-mono focus:outline-none focus:border-cyan-500"
                  >
                    <option value="">-- Auto-create folder from title & date --</option>
                    {AVAILABLE_EVENT_FOLDERS.map((f) => (
                      <option key={f.value} value={f.value}>
                        {f.label}
                      </option>
                    ))}
                    {eventForm.folder &&
                      !AVAILABLE_EVENT_FOLDERS.some((f) => f.value === eventForm.folder) && (
                        <option value={eventForm.folder}>{eventForm.folder}</option>
                      )}
                  </select>
                </div>

                {/* Gallery Grid */}
                {currentEventImages.length > 0 ? (
                  <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2.5 max-h-56 overflow-y-auto p-2.5 bg-white rounded-xl border border-slate-200 shadow-inner">
                    {currentEventImages.map((img, idx) => (
                      <div
                        key={img}
                        data-event-media-idx={idx}
                        onPointerDown={(e) => startEventMediaPointerDrag(idx, e)}
                        className={`relative group aspect-square rounded-lg overflow-hidden border bg-slate-100 shadow-2xs cursor-grab active:cursor-grabbing select-none touch-none transition-all ${
                          draggedEventMediaIdx === idx
                            ? 'opacity-45 scale-95 border-cyan-500'
                            : dragOverEventMediaIdx === idx
                            ? 'border-cyan-500 ring-2 ring-cyan-400 scale-[1.03]'
                            : 'border-slate-200'
                        }`}
                      >
                        {isVideoMedia(img) ? (
                          <>
                            <video
                              src={img}
                              muted
                              preload="metadata"
                              className="w-full h-full object-cover pointer-events-none"
                              aria-label={`Workshop video ${idx + 1}`}
                            />
                            <span className="absolute top-1 right-1 rounded bg-slate-950/80 px-1.5 py-0.5 text-[8px] font-mono font-bold text-white pointer-events-none">
                              VIDEO
                            </span>
                          </>
                        ) : (
                          <img
                            src={img}
                            alt={`Workshop photo ${idx + 1}`}
                            className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-105 pointer-events-none"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 24 24" fill="none" stroke="%2394a3b8" stroke-width="1.5"><rect width="18" height="18" x="3" y="3" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>'
                            }}
                          />
                        )}

                        {/* Mark the first photo as the event card cover, and show position index */}
                        {idx === currentEventImages.findIndex((media) => !isVideoMedia(media)) && !isVideoMedia(img) ? (
                          <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded text-[9px] font-mono font-bold bg-cyan-700/90 text-white shadow-xs pointer-events-none">
                            Cover
                          </span>
                        ) : (
                          <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded text-[9px] font-mono font-bold bg-slate-900/75 text-white shadow-xs pointer-events-none">
                            #{idx + 1}
                          </span>
                        )}

                        {/* Reorder & Delete button overlay */}
                        <div className="absolute inset-0 bg-slate-900/45 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1 p-1">
                          {idx > 0 && (
                            <button
                              type="button"
                              onClick={() => handleReorderEventMedia(idx, idx - 1)}
                              className="p-1.5 rounded-lg bg-white/95 hover:bg-white text-slate-800 shadow transition-transform hover:scale-110 cursor-pointer"
                              title="Move earlier"
                            >
                              <CaretLeft size={13} weight="bold" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleDeleteEventImage(img)}
                            disabled={deletingImage === img}
                            className="p-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white shadow transition-transform hover:scale-110 disabled:opacity-50 cursor-pointer"
                            title="Delete this media from this event"
                          >
                            <Trash size={14} />
                          </button>
                          {idx < currentEventImages.length - 1 && (
                            <button
                              type="button"
                              onClick={() => handleReorderEventMedia(idx, idx + 1)}
                              className="p-1.5 rounded-lg bg-white/95 hover:bg-white text-slate-800 shadow transition-transform hover:scale-110 cursor-pointer"
                              title="Move later"
                            >
                              <CaretRight size={13} weight="bold" />
                            </button>
                          )}
                        </div>

                        {/* File name hint at bottom */}
                        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-1 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity">
                          <p className="text-[9px] font-mono text-white truncate text-center">
                            {img.split('/').pop()}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="py-6 px-4 text-center bg-white rounded-xl border border-dashed border-slate-300">
                    <ImageIcon size={28} className="mx-auto text-slate-300 mb-1.5" />
                    <p className="text-xs text-slate-600 font-medium">No event media in this folder yet</p>
                    <p className="text-[11px] text-slate-400 font-mono mt-0.5">
                      Upload photos and videos to build this workshop archive
                    </p>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-mono uppercase text-slate-700 font-semibold mb-1">
                  Description / Topics Covered
                </label>
                <textarea
                  rows={4}
                  value={eventForm.description}
                  onChange={(e) => setEventForm({ ...eventForm, description: e.target.value })}
                  placeholder="Provide an overview of the workshop agenda, skills learned, and prerequisites..."
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowEventModal(false)}
                  className="px-4 py-2 border border-slate-300 rounded-xl text-xs font-mono font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-xl text-xs font-mono font-bold transition-colors shadow-xs"
                >
                  {editingEvent ? 'Save Changes' : 'Create Event'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MEMBER MODAL (ADD / EDIT) */}
      {showMemberModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-start justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-lg w-full p-5 sm:p-6 shadow-2xl relative my-auto max-h-[calc(100dvh-1.5rem)] overflow-y-auto">
            <div className="sticky top-0 z-10 -mx-5 sm:-mx-6 -mt-5 sm:-mt-6 mb-4 flex items-center justify-between gap-3 border-b border-slate-100 bg-white/95 px-5 sm:px-6 pt-5 sm:pt-6 pb-3 backdrop-blur">
              <h2 className="text-lg font-headline font-bold text-[#0e1e2e]">
                {editingMember
                  ? 'Edit Member Information'
                  : recruitmentApplicantToAccept
                    ? 'Set Up New Member'
                    : 'Add New Member to Team'}
              </h2>
              <button
                type="button"
                onClick={() => {
                  setShowMemberModal(false)
                  setRecruitmentApplicantToAccept(null)
                }}
                className="shrink-0 p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                aria-label="Close member setup"
              >
                <X size={20} />
              </button>
            </div>

            {recruitmentApplicantToAccept && (
              <div className="mb-4 p-3 rounded-xl bg-cyan-50 border border-cyan-200 text-sm text-cyan-950">
                <span className="text-[10px] font-mono font-bold uppercase tracking-wide text-cyan-700 block">Applicant accepting</span>
                <span className="font-semibold">{recruitmentApplicantToAccept.full_name}</span>
                <span className="block text-xs text-cyan-800 mt-1">The name and email are prefilled; you can edit the member details below.</span>
              </div>
            )}

            <form onSubmit={handleSaveMember} className="space-y-4">
              {/* Member Photo Upload & Preview */}
              <div className="flex items-center gap-4 bg-slate-50 p-3 rounded-xl border border-slate-200">
                <div className="w-16 h-16 rounded-xl bg-white border border-slate-300 overflow-hidden flex items-center justify-center shrink-0">
                  {memberForm.image ? (
                    <img
                      key={memberForm.image}
                      src={memberForm.image}
                      alt="Member preview"
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLElement).style.display = 'none'
                      }}
                    />
                  ) : (
                    <User size={24} className="text-slate-400" />
                  )}
                </div>
                <div className="flex-1 space-y-1.5">
                  <div className="text-xs font-mono font-semibold text-slate-700">Member Photo</div>
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs font-mono cursor-pointer transition-colors">
                      <UploadSimple size={14} />
                      <span>{uploadingMemberImg ? 'Uploading...' : 'Upload Photo'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleMemberImageUpload}
                        className="hidden"
                        disabled={uploadingMemberImg}
                      />
                    </label>
                    <input
                      type="text"
                      value={memberForm.image}
                      onChange={(e) => setMemberForm({ ...memberForm, image: e.target.value })}
                      placeholder="Leave empty for generic icon, or enter path"
                      className="flex-1 px-2.5 py-1 border border-slate-300 bg-white rounded-lg text-xs font-mono focus:outline-none focus:border-cyan-500"
                    />
                    {memberForm.image && (
                      <button
                        type="button"
                        onClick={() => setMemberForm({ ...memberForm, image: '' })}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-xs font-mono cursor-pointer transition-colors"
                        title="Clear photo path to show generic icon"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono uppercase text-slate-700 font-semibold mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={memberForm.name}
                  onChange={(e) => setMemberForm({ ...memberForm, name: e.target.value })}
                  placeholder="e.g. Sarah AMARI"
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-xs font-mono uppercase text-slate-700 font-semibold mb-1">
                  Email
                </label>
                <input
                  type="email"
                  value={memberForm.email}
                  onChange={(e) => setMemberForm({ ...memberForm, email: e.target.value })}
                  placeholder="student@univ-saida.dz"
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-xs font-mono uppercase text-slate-700 font-semibold mb-1">
                  Position / Role in Club
                </label>
                <input
                  type="text"
                  value={memberForm.position}
                  onChange={(e) => setMemberForm({ ...memberForm, position: e.target.value })}
                  placeholder="e.g. Lead Frontend Developer / Logistics Manager"
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-xs font-mono uppercase text-slate-700 font-semibold mb-1.5">
                  Board Section Display
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setMemberForm({ ...memberForm, board: 'executive' })}
                    className={`px-3 py-2.5 rounded-xl border text-xs font-mono font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                      memberForm.board === 'executive'
                        ? 'bg-amber-50 border-amber-400 text-amber-900 ring-1 ring-amber-400 shadow-2xs'
                        : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <ShieldCheck size={15} weight={memberForm.board === 'executive' ? 'fill' : 'regular'} />
                    <span>Executive Board</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setMemberForm({ ...memberForm, board: 'normal' })}
                    className={`px-3 py-2.5 rounded-xl border text-xs font-mono font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                      memberForm.board === 'normal'
                        ? 'bg-cyan-50 border-cyan-500 text-cyan-900 ring-1 ring-cyan-500 shadow-2xs'
                        : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <Users size={15} weight={memberForm.board === 'normal' ? 'fill' : 'regular'} />
                    <span>Normal Board</span>
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono uppercase text-slate-700 font-semibold mb-1">
                  Bio / Skills / Description
                </label>
                <textarea
                  rows={3}
                  value={memberForm.description}
                  onChange={(e) => setMemberForm({ ...memberForm, description: e.target.value })}
                  placeholder="Short description of the member's passions and role in CSSC..."
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm focus:outline-none focus:border-cyan-500"
                />
              </div>

              {/* Link Social Media Option */}
              <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3 space-y-3">
                <button
                  type="button"
                  onClick={() => setShowMemberSocials((prev) => !prev)}
                  className="w-full flex items-center justify-between gap-2 text-left cursor-pointer"
                >
                  <span className="inline-flex items-center gap-2 text-xs font-mono uppercase text-slate-700 font-semibold">
                    <LinkIcon size={15} className="text-cyan-700" />
                    <span>Link Social Media</span>
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-mono text-cyan-700 font-semibold">
                    <span>{showMemberSocials ? 'Hide' : 'Configure'}</span>
                    {showMemberSocials ? <CaretUp size={13} /> : <CaretDown size={13} />}
                  </span>
                </button>

                {showMemberSocials && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1 border-t border-slate-200/80">
                    <div>
                      <label className="flex items-center gap-1.5 text-[11px] font-mono text-slate-600 font-semibold mb-1">
                        <FacebookIcon className="w-3.5 h-3.5 text-[#1877F2]" />
                        <span>Facebook</span>
                      </label>
                      <input
                        type="text"
                        value={memberForm.socials.facebook}
                        onChange={(e) =>
                          setMemberForm({
                            ...memberForm,
                            socials: { ...memberForm.socials, facebook: e.target.value },
                          })
                        }
                        placeholder="https://facebook.com/username"
                        className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-mono focus:outline-none focus:border-cyan-500"
                      />
                    </div>

                    <div>
                      <label className="flex items-center gap-1.5 text-[11px] font-mono text-slate-600 font-semibold mb-1">
                        <InstagramLogo size={14} weight="bold" className="text-rose-600" />
                        <span>Instagram</span>
                      </label>
                      <input
                        type="text"
                        value={memberForm.socials.instagram}
                        onChange={(e) =>
                          setMemberForm({
                            ...memberForm,
                            socials: { ...memberForm.socials, instagram: e.target.value },
                          })
                        }
                        placeholder="https://instagram.com/username"
                        className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-mono focus:outline-none focus:border-cyan-500"
                      />
                    </div>

                    <div>
                      <label className="flex items-center gap-1.5 text-[11px] font-mono text-slate-600 font-semibold mb-1">
                        <XLogo size={14} weight="bold" className="text-slate-900" />
                        <span>X (Twitter)</span>
                      </label>
                      <input
                        type="text"
                        value={memberForm.socials.twitter}
                        onChange={(e) =>
                          setMemberForm({
                            ...memberForm,
                            socials: { ...memberForm.socials, twitter: e.target.value },
                          })
                        }
                        placeholder="https://x.com/username"
                        className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-mono focus:outline-none focus:border-cyan-500"
                      />
                    </div>

                    <div>
                      <label className="flex items-center gap-1.5 text-[11px] font-mono text-slate-600 font-semibold mb-1">
                        <LinkedinLogo size={14} weight="bold" className="text-[#0A66C2]" />
                        <span>LinkedIn</span>
                      </label>
                      <input
                        type="text"
                        value={memberForm.socials.linkedin}
                        onChange={(e) =>
                          setMemberForm({
                            ...memberForm,
                            socials: { ...memberForm.socials, linkedin: e.target.value },
                          })
                        }
                        placeholder="https://linkedin.com/in/username"
                        className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-mono focus:outline-none focus:border-cyan-500"
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-mono uppercase text-slate-700 font-semibold mb-1">
                    Points (Admin Only)
                  </label>
                  <input
                    type="number"
                    value={memberForm.points}
                    onChange={(e) => setMemberForm({ ...memberForm, points: Number(e.target.value) })}
                    className="w-full px-3 py-2 border border-slate-300 bg-white rounded-xl text-sm font-mono font-bold focus:outline-none focus:border-cyan-500"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-mono uppercase text-slate-700 font-semibold mb-1">
                    Admin Note (Internal Only)
                  </label>
                  <textarea
                    rows={3}
                    value={memberForm.notes}
                    onChange={(e) => setMemberForm({ ...memberForm, notes: e.target.value })}
                    placeholder="Internal club note for this member..."
                    className="w-full px-3 py-2 border border-slate-300 bg-white rounded-xl text-sm focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setShowMemberModal(false)
                    setRecruitmentApplicantToAccept(null)
                  }}
                  className="px-4 py-2 border border-slate-300 rounded-xl text-xs font-mono font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-xl text-xs font-mono font-bold transition-colors shadow-xs"
                >
                  {editingMember
                    ? 'Save Member'
                    : recruitmentApplicantToAccept
                      ? 'Add Member & Accept Applicant'
                      : 'Add Member'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MEMBER POINT EDIT HISTORY MODAL */}
      {pointHistoryMember && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setPointHistoryMember(null)}
        >
          <div
            className="bg-white rounded-2xl border border-slate-200 max-w-md w-full p-6 shadow-2xl relative my-8"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setPointHistoryMember(null)}
              className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              <X size={20} />
            </button>

            <div className="flex items-center gap-2 mb-1">
              <ClockCounterClockwise size={20} className="text-cyan-700" />
              <h2 className="text-lg font-headline font-bold text-[#0e1e2e]">
                Points Edit History
              </h2>
            </div>
            <p className="text-xs font-mono text-slate-500 mb-4">
              {pointHistoryMember.name} · Current:{' '}
              <strong className="text-[#0e1e2e]">{pointHistoryMember.points ?? 0} pts</strong>
            </p>

            {(!pointHistoryMember.point_history || pointHistoryMember.point_history.length === 0) ? (
              <div className="py-8 text-center text-xs font-mono text-slate-400 border border-dashed border-slate-200 rounded-xl">
                No point edits recorded yet for this member.
              </div>
            ) : (
              <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 border border-slate-200 rounded-xl">
                {pointHistoryMember.point_history.map((entry) => (
                  <div key={entry.id} className="px-3.5 py-2.5 flex items-center justify-between gap-3 text-xs font-mono">
                    <div>
                      <span className="text-slate-500">{entry.previous_points}</span>
                      <span className="mx-1.5 text-slate-400">→</span>
                      <span className="font-bold text-[#0e1e2e]">{entry.new_points}</span>
                      <div className="text-[10px] text-slate-400 mt-0.5">
                        {new Date(entry.changed_at).toLocaleString()}
                      </div>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                        entry.delta > 0
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-rose-50 text-rose-700 border border-rose-200'
                      }`}
                    >
                      {entry.delta > 0 ? `+${entry.delta}` : entry.delta}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* PARTICIPANTS & INVITATION MODAL */}
      {showParticipantsModal && selectedEventForParticipants && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-3xl w-full p-6 sm:p-7 shadow-2xl relative my-8 max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setShowParticipantsModal(false)}
              className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
            >
              <X size={20} />
            </button>

            {/* Header */}
            <div className="mb-5 pb-4 border-b border-slate-100">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
                <div>
                  <span className="text-[11px] font-mono uppercase tracking-wider text-cyan-700 font-bold">
                    Event Registration & Inscription List
                  </span>
                  <h2 className="text-xl font-headline font-bold text-[#0e1e2e]">
                    {selectedEventForParticipants.title}
                  </h2>
                </div>

                <button
                  onClick={() => handleToggleRegistration(selectedEventForParticipants)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono font-bold transition-all shadow-2xs ${
                    selectedEventForParticipants.registration_enabled
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-300'
                      : 'bg-slate-100 text-slate-600 border border-slate-200 hover:bg-slate-200'
                  }`}
                >
                  <CheckCircle size={14} weight="fill" />
                  <span>
                    {selectedEventForParticipants.registration_enabled
                      ? 'Registration Active'
                      : 'Registration Closed'}
                  </span>
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-slate-500">
                <span>Date: {selectedEventForParticipants.date}</span>
                {selectedEventForParticipants.status === 'upcoming' && selectedEventForParticipants.start_time && (
                  <>
                    <span>·</span>
                    <span>Starts at: {selectedEventForParticipants.start_time}</span>
                  </>
                )}
                {selectedEventForParticipants.status === 'started' && (
                  <>
                    <span>·</span>
                    <span className="text-amber-600 font-bold">● Started</span>
                  </>
                )}
                {selectedEventForParticipants.status === 'completed' && (
                  <>
                    <span>·</span>
                    <span className="text-slate-400">Completed</span>
                  </>
                )}
                <span>·</span>
                <span>Location: {selectedEventForParticipants.location}</span>
                <span>·</span>
                <span className="font-bold text-cyan-700">{participantsList.length} Total Registered</span>
              </div>
            </div>

            {/* Invitation Link Box + QR Code */}
            <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 mb-6 flex flex-col sm:flex-row sm:items-center gap-4">
              <div className="flex-1 min-w-0 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-mono font-bold text-slate-700 uppercase flex items-center gap-1.5">
                    <LinkIcon size={14} className="text-cyan-700" />
                    <span>Public Event Invitation Link &amp; QR</span>
                  </span>
                  <span className="text-[11px] font-mono text-slate-500">
                    Share with students
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    readOnly
                    value={`${getBaseUrl()}/events/${selectedEventForParticipants.id}/register`}
                    className="flex-1 px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs font-mono text-slate-700 focus:outline-none"
                  />
                  <button
                    onClick={() => handleCopyInviteLink(selectedEventForParticipants.id)}
                    className="px-3.5 py-2 bg-cyan-700 hover:bg-cyan-600 text-white rounded-xl text-xs font-mono font-bold inline-flex items-center gap-1.5 transition-colors shrink-0 shadow-xs cursor-pointer"
                  >
                    <Copy size={14} />
                    <span>{copiedLink ? 'Copied!' : 'Copy'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      openQrModal(
                        `${getBaseUrl()}/events/${selectedEventForParticipants.id}/register`,
                        selectedEventForParticipants.title,
                        'Scan QR code to open the event registration form'
                      )
                    }
                    className="px-3 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-mono font-bold inline-flex items-center gap-1 transition-colors shrink-0 shadow-xs cursor-pointer"
                    title="Enlarge & Download QR Code"
                  >
                    <QrCode size={14} />
                    <span>QR</span>
                  </button>
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  openQrModal(
                    `${getBaseUrl()}/events/${selectedEventForParticipants.id}/register`,
                    selectedEventForParticipants.title,
                    'Scan QR code to open the event registration form'
                  )
                }
                className="shrink-0 self-start sm:self-center cursor-pointer hover:scale-105 transition-transform"
                title="Click to enlarge or download QR Code"
              >
                <QrCodeWithLogo
                  url={`${getBaseUrl()}/events/${selectedEventForParticipants.id}/register`}
                  size={88}
                />
              </button>
            </div>

            {/* Actions Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div className="relative flex-1 min-w-[200px] max-w-xs">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                  <MagnifyingGlass size={15} />
                </span>
                <input
                  type="text"
                  value={searchParticipant}
                  onChange={(e) => setSearchParticipant(e.target.value)}
                  placeholder="Filter by ID, date, or any field..."
                  className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono focus:outline-none focus:border-cyan-500"
                />
              </div>

              <button
                onClick={() => setShowAddParticipantForm(!showAddParticipantForm)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-mono font-bold hover:bg-slate-800 transition-colors shadow-xs"
              >
                <UserPlus size={14} />
                <span>{showAddParticipantForm ? 'Cancel Manual Add' : 'Add Attendee Manually'}</span>
              </button>
            </div>

            {/* Manual Add Participant Form (All fields optional for Admin, at least 1 non-empty) */}
            {showAddParticipantForm && (() => {
              const modalFields =
                selectedEventForParticipants.registration_fields &&
                selectedEventForParticipants.registration_fields.length > 0
                  ? selectedEventForParticipants.registration_fields
                  : cloneDefaultRegistrationFields()

              return (
                <form onSubmit={handleAddParticipant} className="bg-cyan-50/60 border border-cyan-200 p-4 rounded-xl mb-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-xs font-mono uppercase font-bold text-cyan-900">
                      Register Attendee to this Specific Event
                    </h3>
                    <span className="text-[11px] font-mono text-cyan-800">
                      All fields optional for Admin (fill at least one)
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {modalFields.map((field) => {
                      const val = newParticipantValues[field.id] || ''
                      const setFieldVal = (nextVal: string) =>
                        setNewParticipantValues((prev) => ({ ...prev, [field.id]: nextVal }))

                      return (
                      <div
                        key={field.id}
                        className={
                          field.type === 'textarea' || field.type === 'radio' || field.type === 'checkbox'
                            ? 'sm:col-span-2'
                            : ''
                        }
                      >
                        <label className="block text-[11px] font-mono text-slate-600 mb-1">
                          {field.label} (Optional)
                        </label>
                        {field.type === 'textarea' ? (
                          <textarea
                            rows={2}
                            value={val}
                            onChange={(e) => setFieldVal(e.target.value)}
                            placeholder={field.placeholder || `${field.label}...`}
                            className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs focus:outline-none focus:border-cyan-500"
                          />
                        ) : field.type === 'select' ? (
                          <select
                            value={val}
                            onChange={(e) => setFieldVal(e.target.value)}
                            className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs focus:outline-none focus:border-cyan-500"
                          >
                            <option value="">-- Optional --</option>
                            {(field.options || []).map((opt, oIdx) => (
                              <option key={oIdx} value={opt}>
                                {opt}
                              </option>
                            ))}
                          </select>
                        ) : field.type === 'radio' ? (
                          <div className="flex flex-wrap gap-2">
                            {(field.options || []).map((opt, oIdx) => (
                              <label
                                key={oIdx}
                                className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white border border-slate-200 rounded-lg text-xs cursor-pointer"
                              >
                                <input
                                  type="radio"
                                  name={`admin_manual_${field.id}`}
                                  checked={val === opt}
                                  onChange={() => setFieldVal(opt)}
                                  className="accent-cyan-600"
                                />
                                <span>{opt}</span>
                              </label>
                            ))}
                          </div>
                        ) : field.type === 'checkbox' ? (
                          (field.options || []).length === 0 ? (
                            <label className="inline-flex items-center gap-2 px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs cursor-pointer">
                              <input
                                type="checkbox"
                                checked={val === 'Yes'}
                                onChange={(e) => setFieldVal(e.target.checked ? 'Yes' : '')}
                                className="accent-cyan-600"
                              />
                              <span>Yes</span>
                            </label>
                          ) : (
                            <div className="flex flex-wrap gap-2">
                              {(field.options || []).map((opt, oIdx) => {
                                const selectedArr = val ? val.split(',').map((s) => s.trim()).filter(Boolean) : []
                                const isChecked = selectedArr.includes(opt)
                                return (
                                  <label
                                    key={oIdx}
                                    className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white border border-slate-200 rounded-lg text-xs cursor-pointer"
                                  >
                                    <input
                                      type="checkbox"
                                      checked={isChecked}
                                      onChange={(e) => {
                                        const next = e.target.checked
                                          ? [...selectedArr, opt]
                                          : selectedArr.filter((x) => x !== opt)
                                        setFieldVal(next.join(', '))
                                      }}
                                      className="accent-cyan-600"
                                    />
                                    <span>{opt}</span>
                                  </label>
                                )
                              })}
                            </div>
                          )
                        ) : (
                          <input
                            type={field.type === 'email' ? 'email' : 'text'}
                            value={val}
                            onChange={(e) => setFieldVal(e.target.value)}
                            placeholder={field.placeholder || `${field.label} (optional)`}
                            className={`w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs focus:outline-none focus:border-cyan-500 ${
                              field.type === 'email' ? 'font-mono' : ''
                            }`}
                          />
                        )}
                      </div>
                      )
                    })}
                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-mono text-slate-600 mb-1">Caption / Note (Optional)</label>
                      <textarea
                        rows={3}
                        value={newParticipantCaption}
                        onChange={(e) => setNewParticipantCaption(e.target.value)}
                        placeholder="e.g. Guest speaker / VIP / Walk-in note..."
                        className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs focus:outline-none focus:border-cyan-500"
                      />
                    </div>
                  </div>
                  <div className="flex justify-end gap-2 pt-1">
                    <button
                      type="submit"
                      disabled={addingParticipant}
                      className="px-4 py-1.5 bg-cyan-700 hover:bg-cyan-600 text-white rounded-lg text-xs font-mono font-bold transition-colors disabled:opacity-50 cursor-pointer shadow-xs"
                    >
                      {addingParticipant ? 'Adding...' : 'Confirm Attendee Registration'}
                    </button>
                  </div>
                </form>
              )
            })()}

            {/* Participants Table */}
            {loadingParticipants ? (
              <div className="py-12 text-center font-mono text-xs text-slate-400">
                <div className="w-6 h-6 border-2 border-cyan-600 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                Loading registered attendees...
              </div>
            ) : participantsList.length === 0 ? (
              <div className="py-12 px-4 text-center bg-slate-50 rounded-xl border border-dashed border-slate-200">
                <Users size={32} className="mx-auto text-slate-300 mb-2" />
                <h4 className="font-headline font-bold text-sm text-slate-800">No Registered Attendees Yet</h4>
                <p className="text-xs text-slate-500 font-mono mt-1">
                  Share the invitation link above with students to collect inscriptions.
                </p>
              </div>
            ) : (() => {
              const tableFields =
                selectedEventForParticipants.registration_fields &&
                selectedEventForParticipants.registration_fields.length > 0
                  ? selectedEventForParticipants.registration_fields
                  : cloneDefaultRegistrationFields()

              return (
              <div className="border border-slate-200 rounded-xl overflow-x-auto bg-white shadow-2xs">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-mono uppercase text-slate-500">
                      <th className="py-2.5 px-3">View</th>
                      <th className="py-2.5 px-3 whitespace-nowrap">Reg ID</th>
                      <th className="py-2.5 px-3 whitespace-nowrap">Date &amp; Time</th>
                      {tableFields.map((field) => (
                        <th key={field.id} className="py-2.5 px-3 whitespace-nowrap">
                          {field.label}
                        </th>
                      ))}
                      <th className="py-2.5 px-3">Caption</th>
                      <th className="py-2.5 px-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs font-mono">
                    {participantsList
                      .filter((p) => {
                        const q = searchParticipant.trim().toLowerCase()
                        if (!q) return true
                        const customMatch = Object.values(p.custom_fields || {}).some((v) =>
                          (v || '').toLowerCase().includes(q)
                        )
                        const regDateTime = p.registered_at
                          ? `${p.registered_at} ${new Date(p.registered_at).toLocaleString()}`.toLowerCase()
                          : ''
                        return (
                          customMatch ||
                          (p.id || '').toLowerCase().includes(q) ||
                          regDateTime.includes(q) ||
                          (p.name || '').toLowerCase().includes(q) ||
                          (p.degree || '').toLowerCase().includes(q) ||
                          (p.email || '').toLowerCase().includes(q) ||
                          (p.caption || '').toLowerCase().includes(q)
                        )
                      })
                      .map((p) => {
                        const regDateObj = p.registered_at ? new Date(p.registered_at) : null
                        const regDateStr =
                          regDateObj && !isNaN(regDateObj.getTime())
                            ? regDateObj.toISOString().split('T')[0]
                            : 'N/A'
                        const regTimeStr =
                          regDateObj && !isNaN(regDateObj.getTime())
                            ? regDateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
                            : ''

                        return (
                        <tr key={p.id} className="hover:bg-slate-50/70 transition-colors">
                          <td className="py-2.5 px-3">
                            <button
                              type="button"
                              onClick={() => setViewingParticipant(p)}
                              className="p-1.5 rounded-lg text-slate-600 hover:text-cyan-700 hover:bg-slate-100 transition-colors cursor-pointer"
                              title="View Full Registration Form"
                            >
                              <Eye size={15} />
                            </button>
                          </td>
                          <td className="py-2.5 px-3 text-slate-500 text-[11px] max-w-[115px] truncate" title={p.id}>
                            {p.id}
                          </td>
                          <td className="py-2.5 px-3 whitespace-nowrap">
                            <div className="text-[11px] font-semibold text-slate-700 leading-tight">{regDateStr}</div>
                            {regTimeStr && (
                              <div className="text-[10px] text-slate-400 leading-tight">{regTimeStr}</div>
                            )}
                          </td>
                          {tableFields.map((field) => {
                            const val =
                              p.custom_fields?.[field.id] ??
                              (field.id === 'name'
                                ? p.name
                                : field.id === 'degree'
                                ? p.degree
                                : field.id === 'email'
                                ? p.email
                                : '')

                            if (field.type === 'textarea') {
                              const words = val ? val.trim().split(/\s+/) : []
                              const previewWords = words.slice(0, 3).join(' ')
                              return (
                                <td key={field.id} className="py-2.5 px-3 whitespace-nowrap">
                                  {val ? (
                                    <div className="inline-flex items-center gap-1.5">
                                      <span className="text-slate-600 font-sans text-xs max-w-[110px] truncate">
                                        {previewWords}{words.length > 3 ? '...' : ''}
                                      </span>
                                      <button
                                        type="button"
                                        onClick={() => setViewingLongField({ label: field.label, value: val })}
                                        className="p-1 rounded-md text-slate-500 hover:text-cyan-700 hover:bg-slate-100 transition-colors cursor-pointer"
                                        title={`View full ${field.label}`}
                                      >
                                        <Eye size={14} />
                                      </button>
                                    </div>
                                  ) : (
                                    <span className="text-slate-400 font-normal italic">—</span>
                                  )}
                                </td>
                              )
                            }

                            return (
                              <td
                                key={field.id}
                                className={`py-2.5 px-3 max-w-[160px] truncate ${
                                  field.id === 'name'
                                    ? 'font-bold text-slate-900 font-sans'
                                    : field.type === 'email'
                                    ? 'text-cyan-800 font-semibold'
                                    : 'text-slate-700 font-medium'
                                }`}
                                title={val || ''}
                              >
                                {val ? val : <span className="text-slate-400 font-normal italic">—</span>}
                              </td>
                            )
                          })}
                          <td className="py-2.5 px-3 text-slate-600 font-sans text-xs whitespace-nowrap">
                            {p.caption ? (
                              <div className="inline-flex items-center gap-1.5">
                                <span className="max-w-[110px] truncate">
                                  {p.caption.trim().split(/\s+/).slice(0, 3).join(' ')}
                                  {p.caption.trim().split(/\s+/).length > 3 ? '...' : ''}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => setViewingLongField({ label: 'Caption / Note', value: p.caption || '' })}
                                  className="p-1 rounded-md text-slate-500 hover:text-cyan-700 hover:bg-slate-100 transition-colors cursor-pointer"
                                  title="View full caption"
                                >
                                  <Eye size={14} />
                                </button>
                              </div>
                            ) : (
                              <span className="text-slate-300">—</span>
                            )}
                          </td>
                          <td className="py-2.5 px-3 text-right">
                            <button
                              onClick={() => handleDeleteParticipant(p.id)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                              title="Remove attendee from this event"
                            >
                              <Trash size={14} />
                            </button>
                          </td>
                        </tr>
                        )
                      })}
                  </tbody>
                </table>
              </div>
              )
            })()}
          </div>
        </div>
      )}

      {/* FULL REGISTRATION SUBMISSION MODAL */}
      {viewingParticipant && selectedEventForParticipants && (
        <div
          className="fixed inset-0 z-[60] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setViewingParticipant(null)}
        >
          <div
            className="bg-white rounded-2xl border border-slate-200 max-w-lg w-full p-6 shadow-2xl relative my-8"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setViewingParticipant(null)}
              className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              <X size={20} />
            </button>
            <h3 className="text-lg font-headline font-bold text-[#0e1e2e] mb-1">
              Full Registration Submission
            </h3>
            <p className="text-xs font-mono text-slate-500 mb-4">
              ID: <span className="text-slate-800 font-semibold">{viewingParticipant.id}</span>
              {' · '}
              {viewingParticipant.registered_at
                ? new Date(viewingParticipant.registered_at).toLocaleString()
                : 'N/A'}
            </p>
            <div className="space-y-3 text-xs">
              {(selectedEventForParticipants.registration_fields &&
              selectedEventForParticipants.registration_fields.length > 0
                ? selectedEventForParticipants.registration_fields
                : cloneDefaultRegistrationFields()
              ).map((field) => {
                const val =
                  viewingParticipant.custom_fields?.[field.id] ??
                  (field.id === 'name'
                    ? viewingParticipant.name
                    : field.id === 'degree'
                    ? viewingParticipant.degree
                    : field.id === 'email'
                    ? viewingParticipant.email
                    : '')
                return (
                  <div key={field.id} className="bg-slate-50 border border-slate-200 rounded-xl p-3">
                    <div className="text-[10px] font-mono uppercase text-slate-500 font-bold mb-1">
                      {field.label}
                    </div>
                    <div className="text-slate-900 whitespace-pre-wrap break-words">
                      {val || <span className="text-slate-400 italic">Not provided</span>}
                    </div>
                  </div>
                )
              })}
              {viewingParticipant.caption && (
                <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-3">
                  <div className="text-[10px] font-mono uppercase text-amber-800 font-bold mb-1">
                    Caption / Note
                  </div>
                  <div className="text-slate-900 whitespace-pre-wrap break-words">
                    {viewingParticipant.caption}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* LONG FIELD CONTENT MODAL */}
      {viewingLongField && (
        <div
          className="fixed inset-0 z-[60] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setViewingLongField(null)}
        >
          <div
            className="bg-white rounded-2xl border border-slate-200 max-w-md w-full p-6 shadow-2xl relative my-8"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setViewingLongField(null)}
              className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              <X size={20} />
            </button>
            <h3 className="text-base font-headline font-bold text-[#0e1e2e] mb-3">
              {viewingLongField.label}
            </h3>
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-sm text-slate-800 whitespace-pre-wrap break-words max-h-80 overflow-y-auto">
              {viewingLongField.value}
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════
          QUIZ BUILDER MODAL
      ══════════════════════════════════════════════════════════════*/}
      {showQuizModal && (
        <div className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/80 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="relative w-full max-w-3xl bg-[#0e1e2e] border border-slate-700/80 rounded-3xl shadow-2xl my-6 overflow-hidden">
            {/* Modal header */}
            <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Lightning size={20} className="text-cyan-400" weight="fill" />
                <h2 className="font-headline font-black text-lg text-white">
                  {editingQuiz ? 'Edit Quiz Competition' : 'Create New Live Quiz'}
                </h2>
              </div>
              <button
                onClick={() => setShowQuizModal(false)}
                className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveQuiz} className="p-6 sm:p-7 space-y-6">
              {/* Basic settings */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-mono text-slate-400 uppercase tracking-wider mb-1.5 font-bold">
                    Quiz Title *
                  </label>
                  <input
                    type="text"
                    value={quizForm.title}
                    onChange={(e) => setQuizForm((p) => ({ ...p, title: e.target.value }))}
                    placeholder="e.g. CSSC Algorithms & Web Challenge 2026"
                    required
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-white text-sm placeholder-slate-500 outline-none focus:border-cyan-500 transition-colors"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-mono text-slate-400 uppercase tracking-wider mb-1.5 font-bold">
                    Description / Instructions
                  </label>
                  <textarea
                    value={quizForm.description}
                    onChange={(e) => setQuizForm((p) => ({ ...p, description: e.target.value }))}
                    placeholder="Brief description shown to participants before joining the lobby..."
                    rows={2}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-white text-sm placeholder-slate-500 outline-none focus:border-cyan-500 transition-colors resize-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-mono text-slate-400 uppercase tracking-wider mb-1.5 font-bold">
                    Quiz Mode
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        setQuizForm((p) => ({
                          ...p,
                          quiz_mode: 'live',
                          starting_time: p.starting_time === 0 ? 20 : p.starting_time,
                          time_per_question: p.time_per_question === 0 ? 20 : p.time_per_question,
                          time_between_questions: p.time_between_questions === 0 ? 5 : p.time_between_questions,
                        }))
                      }
                      className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                        quizForm.quiz_mode === 'live'
                          ? 'bg-cyan-500/15 border-cyan-400 text-white ring-1 ring-cyan-400/50'
                          : 'bg-slate-900 border-slate-700 text-slate-400 hover:border-slate-500'
                      }`}
                    >
                      <div className="text-xs font-mono font-bold uppercase text-cyan-400">Live Competition</div>
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        Synchronized lobby, live host controls & leaderboard rankings.
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setQuizForm((p) => ({
                          ...p,
                          quiz_mode: 'standard',
                          starting_time: 0,
                          time_per_question: 0,
                          time_between_questions: 0,
                        }))
                      }
                      className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                        quizForm.quiz_mode === 'standard'
                          ? 'bg-violet-500/15 border-violet-400 text-white ring-1 ring-violet-400/50'
                          : 'bg-slate-900 border-slate-700 text-slate-400 hover:border-slate-500'
                      }`}
                    >
                      <div className="text-xs font-mono font-bold uppercase text-violet-400">Standard Solo Quiz</div>
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        Self-paced attempt (timers default to 0) with instant per-question review.
                      </div>
                    </button>
                  </div>
                  {quizForm.quiz_mode === 'standard' && (
                    <div className="mt-3 space-y-2">
                      <label className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-900/90 border border-slate-700/80 text-xs font-mono text-slate-200 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={Boolean(quizForm.allow_retake)}
                          onChange={(e) => setQuizForm((p) => ({ ...p, allow_retake: e.target.checked }))}
                          className="accent-violet-400 w-4 h-4"
                        />
                        <span>Allow participants to retake this quiz (shows &quot;Try Again&quot; after completion)</span>
                      </label>
                      <label className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-900/90 border border-slate-700/80 text-xs font-mono text-slate-200 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={Boolean(quizForm.show_answer_immediately)}
                          onChange={(e) => setQuizForm((p) => ({ ...p, show_answer_immediately: e.target.checked }))}
                          className="accent-emerald-400 w-4 h-4"
                        />
                        <span>Show the right answer immediately after locking each answer</span>
                      </label>
                      <label className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-900/90 border border-slate-700/80 text-xs font-mono text-slate-200 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={Boolean(quizForm.randomize_options)}
                          onChange={(e) => setQuizForm((p) => ({ ...p, randomize_options: e.target.checked }))}
                          className="accent-cyan-400 w-4 h-4"
                        />
                        <span>Randomize answer positions for each attempt</span>
                      </label>
                    </div>
                  )}
                </div>

                <div className="sm:col-span-2 grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-mono text-slate-400 uppercase tracking-wider mb-1.5 font-bold">
                      Starting Countdown (0-300s)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={300}
                      value={quizForm.starting_time}
                      onChange={(e) => setQuizForm((p) => ({ ...p, starting_time: Math.max(0, Number(e.target.value)) }))}
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-white text-sm outline-none focus:border-cyan-500 transition-colors font-mono"
                    />
                    <p className="text-[10px] text-slate-500 font-mono mt-1">0 = no wait before Q1.</p>
                  </div>

                  <div>
                    <label className="block text-xs font-mono text-slate-400 uppercase tracking-wider mb-1.5 font-bold">
                      Seconds Per Question (0-3600s)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={3600}
                      value={quizForm.time_per_question}
                      onChange={(e) => setQuizForm((p) => ({ ...p, time_per_question: Math.max(0, Number(e.target.value)) }))}
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-white text-sm outline-none focus:border-cyan-500 transition-colors font-mono"
                    />
                    <p className="text-[10px] text-slate-500 font-mono mt-1">0 = untimed (Standard Solo).</p>
                  </div>

                  <div>
                    <label className="block text-xs font-mono text-slate-400 uppercase tracking-wider mb-1.5 font-bold">
                      Break Between Questions (s)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={300}
                      value={quizForm.time_between_questions}
                      onChange={(e) => setQuizForm((p) => ({ ...p, time_between_questions: Math.max(0, Number(e.target.value)) }))}
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-white text-sm outline-none focus:border-cyan-500 transition-colors font-mono"
                    />
                    <p className="text-[10px] text-slate-500 font-mono mt-1">0 = instant transition.</p>
                  </div>
                </div>
              </div>

              {/* Questions Section */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <label className="text-xs font-mono text-slate-300 uppercase tracking-wider font-bold">
                    Questions ({quizQuestions.length})
                  </label>
                  <button
                    type="button"
                    onClick={addQuestion}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 border border-slate-700 text-cyan-400 rounded-xl text-xs font-mono hover:bg-slate-700 transition-colors cursor-pointer"
                  >
                    <Plus size={14} /> Add Question
                  </button>
                </div>

                <div className="space-y-4 max-h-[45vh] overflow-y-auto pr-1">
                  {quizQuestions.map((q, qi) => {
                    const qImgKey = `q-${qi}-img`
                    const qAudKey = `q-${qi}-aud`
                    const qVidKey = `q-${qi}-vid`
                    return (
                      <div key={qi} className="bg-slate-900/80 border border-slate-700/80 rounded-2xl p-4 space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-mono font-bold text-cyan-400 uppercase tracking-wider">
                            Question {qi + 1}
                          </span>
                          {quizQuestions.length > 1 && (
                            <button
                              type="button"
                              onClick={() => removeQuestion(qi)}
                              className="p-1 text-slate-500 hover:text-rose-400 transition-colors cursor-pointer"
                              title="Remove Question"
                            >
                              <Trash size={14} />
                            </button>
                          )}
                        </div>

                        <input
                          type="text"
                          value={q.question}
                          onChange={(e) => updateQuestion(qi, 'question', e.target.value)}
                          placeholder="Enter the question text (optional if photo/voice is attached)…"
                          className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2 text-white text-sm placeholder-slate-500 outline-none focus:border-cyan-500 transition-colors"
                        />

                        {/* Question Media Toolbar & Previews */}
                        <div className="flex flex-wrap items-center gap-2">
                          <label className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-[11px] font-mono cursor-pointer">
                            <ImageIcon size={13} className="text-cyan-400" />
                            <span>{uploadingQuizMediaKey === qImgKey ? 'Uploading…' : 'Photo'}</span>
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => {
                                const f = e.target.files?.[0]
                                if (f) handleUploadQuizMedia(qImgKey, f, 'image_url', qi)
                                e.target.value = ''
                              }}
                            />
                          </label>
                          <label className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-[11px] font-mono cursor-pointer">
                            <UploadSimple size={13} className="text-emerald-400" />
                            <span>{uploadingQuizMediaKey === qAudKey ? 'Uploading…' : 'Audio File'}</span>
                            <input
                              type="file"
                              accept="audio/*"
                              className="hidden"
                              onChange={(e) => {
                                const f = e.target.files?.[0]
                                if (f) handleUploadQuizMedia(qAudKey, f, 'audio_url', qi)
                                e.target.value = ''
                              }}
                            />
                          </label>
                          <label className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-[11px] font-mono cursor-pointer">
                            <UploadSimple size={13} className="text-violet-400" />
                            <span>{uploadingQuizMediaKey === qVidKey ? 'Uploading…' : 'Video'}</span>
                            <input
                              type="file"
                              accept="video/*"
                              className="hidden"
                              onChange={(e) => {
                                const f = e.target.files?.[0]
                                if (f) handleUploadQuizMedia(qVidKey, f, 'video_url', qi)
                                e.target.value = ''
                              }}
                            />
                          </label>
                          <button
                            type="button"
                            onClick={() => toggleRecordQuizAudio(qAudKey, qi)}
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[11px] font-mono cursor-pointer ${
                              recordingMediaKey === qAudKey
                                ? 'bg-rose-600 border-rose-500 text-white animate-pulse'
                                : 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-200'
                            }`}
                          >
                            {recordingMediaKey === qAudKey ? <StopCircle size={13} /> : <Microphone size={13} className="text-rose-400" />}
                            <span>{recordingMediaKey === qAudKey ? 'Stop Rec' : 'Record Voice'}</span>
                          </button>
                        </div>

                        {(q.image_url || q.audio_url || q.video_url) && (
                          <div className="flex flex-wrap items-center gap-3 p-2.5 rounded-xl bg-slate-800/70 border border-slate-700">
                            {q.image_url && (
                              <div className="flex flex-wrap items-center gap-3">
                                <div className="relative">
                                  <img src={q.image_url} alt="Q media" className="h-20 rounded-lg object-cover border border-slate-600" />
                                  <button
                                    type="button"
                                    onClick={() => updateQuestion(qi, 'image_url', undefined)}
                                    className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-rose-600 text-white flex items-center justify-center text-[10px] cursor-pointer"
                                  >
                                    <X size={10} />
                                  </button>
                                </div>
                                <div className="flex flex-col gap-1.5">
                                  <label className="flex items-center gap-1.5 text-[11px] font-mono text-slate-300 cursor-pointer select-none">
                                    <input
                                      type="checkbox"
                                      checked={Boolean(q.image_large)}
                                      onChange={(e) => updateQuestion(qi, 'image_large', e.target.checked)}
                                      className="accent-cyan-400"
                                    />
                                    <span>Fit image</span>
                                  </label>
                                  <div className="flex items-center gap-1.5 text-[11px] font-mono text-slate-300">
                                    <span className="text-slate-400">Scale:</span>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        updateQuestion(qi, 'image_scale', Math.max(30, (q.image_scale ?? 100) - 10))
                                      }
                                      className="w-6 h-6 rounded bg-slate-900 border border-slate-700 hover:border-cyan-400 text-white font-bold cursor-pointer"
                                    >
                                      -
                                    </button>
                                    <span className="min-w-[38px] text-center font-bold text-cyan-300">
                                      {q.image_scale ?? 100}%
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        updateQuestion(qi, 'image_scale', Math.min(200, (q.image_scale ?? 100) + 10))
                                      }
                                      className="w-6 h-6 rounded bg-slate-900 border border-slate-700 hover:border-cyan-400 text-white font-bold cursor-pointer"
                                    >
                                      +
                                    </button>
                                  </div>
                                </div>
                              </div>
                            )}
                            {q.audio_url && (
                              <div className="flex items-center gap-2 flex-1 min-w-[200px]">
                                <audio controls src={q.audio_url} className="h-8 flex-1" />
                                <button
                                  type="button"
                                  onClick={() => updateQuestion(qi, 'audio_url', undefined)}
                                  className="p-1.5 rounded-lg bg-rose-950 text-rose-400 hover:bg-rose-900 cursor-pointer"
                                >
                                  <X size={12} />
                                </button>
                              </div>
                            )}
                            {q.video_url && (
                              <div className="relative flex items-center gap-2">
                                <video controls src={q.video_url} className="h-24 rounded-lg border border-slate-600 bg-black" />
                                <button
                                  type="button"
                                  onClick={() => updateQuestion(qi, 'video_url', undefined)}
                                  className="p-1.5 rounded-lg bg-rose-950 text-rose-400 hover:bg-rose-900 cursor-pointer"
                                >
                                  <X size={12} />
                                </button>
                              </div>
                            )}
                          </div>
                        )}

                        <div className="flex items-center justify-between pt-1">
                          <span className="text-[11px] font-mono text-slate-400 uppercase font-bold">
                            Answer Options ({q.options.length})
                          </span>
                          <button
                            type="button"
                            onClick={() => addOption(qi)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-cyan-400 text-[11px] font-mono cursor-pointer"
                          >
                            <Plus size={12} /> Add Option
                          </button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          {q.options.map((rawOpt, oi) => {
                            const opt = normalizeAdminOption(rawOpt)
                            const isCorrect = q.correct_answer === oi
                            const oImgKey = `q-${qi}-o-${oi}-img`
                            const oAudKey = `q-${qi}-o-${oi}-aud`
                            const oVidKey = `q-${qi}-o-${oi}-vid`

                            return (
                              <div
                                key={oi}
                                className={`flex flex-col gap-2 p-2.5 rounded-xl border transition-colors ${
                                  isCorrect ? 'border-cyan-500/80 bg-cyan-500/10' : 'border-slate-700/60 bg-slate-800/60'
                                }`}
                              >
                                <div className="flex items-center gap-2">
                                  <label className="flex items-center gap-2 flex-1 cursor-pointer min-w-0">
                                    <input
                                      type="radio"
                                      name={`correct_${qi}`}
                                      checked={isCorrect}
                                      onChange={() => updateQuestion(qi, 'correct_answer', oi)}
                                      className="accent-cyan-400 ml-1 shrink-0"
                                      title="Mark as correct answer"
                                    />
                                    <input
                                      type="text"
                                      value={opt.text}
                                      onChange={(e) => updateOption(qi, oi, { text: e.target.value })}
                                      placeholder={`Option ${String.fromCharCode(65 + oi)}`}
                                      className="flex-1 min-w-0 bg-transparent px-1.5 py-1 text-white text-xs placeholder-slate-500 outline-none"
                                    />
                                  </label>
                                  {isCorrect && (
                                    <span className="text-[10px] font-mono text-cyan-400 font-bold shrink-0">✓</span>
                                  )}
                                  {q.options.length > 1 && (
                                    <button
                                      type="button"
                                      onClick={() => removeOption(qi, oi)}
                                      className="p-1 text-slate-500 hover:text-rose-400 cursor-pointer shrink-0"
                                      title="Remove option"
                                    >
                                      <Trash size={12} />
                                    </button>
                                  )}
                                </div>

                                <div className="flex items-center gap-1.5 pl-6">
                                  <label className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-900/80 border border-slate-700 text-slate-300 text-[10px] font-mono cursor-pointer hover:border-cyan-500/50">
                                    <ImageIcon size={11} className="text-cyan-400" />
                                    <span>{uploadingQuizMediaKey === oImgKey ? '…' : 'Img'}</span>
                                    <input
                                      type="file"
                                      accept="image/*"
                                      className="hidden"
                                      onChange={(e) => {
                                        const f = e.target.files?.[0]
                                        if (f) handleUploadQuizMedia(oImgKey, f, 'image_url', qi, oi)
                                        e.target.value = ''
                                      }}
                                    />
                                  </label>
                                  <label className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-900/80 border border-slate-700 text-slate-300 text-[10px] font-mono cursor-pointer hover:border-emerald-500/50">
                                    <UploadSimple size={11} className="text-emerald-400" />
                                    <span>{uploadingQuizMediaKey === oAudKey ? '…' : 'Audio'}</span>
                                    <input
                                      type="file"
                                      accept="audio/*"
                                      className="hidden"
                                      onChange={(e) => {
                                        const f = e.target.files?.[0]
                                        if (f) handleUploadQuizMedia(oAudKey, f, 'audio_url', qi, oi)
                                        e.target.value = ''
                                      }}
                                    />
                                  </label>
                                  <label className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-900/80 border border-slate-700 text-slate-300 text-[10px] font-mono cursor-pointer hover:border-violet-500/50">
                                    <UploadSimple size={11} className="text-violet-400" />
                                    <span>{uploadingQuizMediaKey === oVidKey ? '…' : 'Video'}</span>
                                    <input
                                      type="file"
                                      accept="video/*"
                                      className="hidden"
                                      onChange={(e) => {
                                        const f = e.target.files?.[0]
                                        if (f) handleUploadQuizMedia(oVidKey, f, 'video_url', qi, oi)
                                        e.target.value = ''
                                      }}
                                    />
                                  </label>
                                  <button
                                    type="button"
                                    onClick={() => toggleRecordQuizAudio(oAudKey, qi, oi)}
                                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border text-[10px] font-mono cursor-pointer ${
                                      recordingMediaKey === oAudKey
                                        ? 'bg-rose-600 border-rose-500 text-white animate-pulse'
                                        : 'bg-slate-900/80 border-slate-700 text-slate-300'
                                    }`}
                                  >
                                    {recordingMediaKey === oAudKey ? <StopCircle size={11} /> : <Microphone size={11} className="text-rose-400" />}
                                    <span>{recordingMediaKey === oAudKey ? 'Stop' : 'Rec'}</span>
                                  </button>
                                </div>

                                {(opt.image_url || opt.audio_url || opt.video_url) && (
                                  <div className="pl-6 space-y-1.5">
                                    {opt.image_url && (
                                      <div className="flex flex-wrap items-center gap-2">
                                        <div className="relative inline-block">
                                          <img src={opt.image_url} alt="Opt media" className="h-14 rounded-lg object-cover border border-slate-600" />
                                          <button
                                            type="button"
                                            onClick={() => updateOption(qi, oi, { image_url: undefined, image_large: false, image_scale: undefined })}
                                            className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-600 text-white flex items-center justify-center cursor-pointer"
                                          >
                                            <X size={9} />
                                          </button>
                                        </div>
                                        <div className="flex flex-col gap-1">
                                          <label className="flex items-center gap-1 text-[10px] font-mono text-slate-300 cursor-pointer select-none">
                                            <input
                                              type="checkbox"
                                              checked={Boolean(opt.image_large)}
                                              onChange={(e) => updateOption(qi, oi, { image_large: e.target.checked })}
                                              className="accent-cyan-400"
                                            />
                                            <span>Fit</span>
                                          </label>
                                          <div className="flex items-center gap-1 text-[10px] font-mono text-slate-300">
                                            <button
                                              type="button"
                                              onClick={() =>
                                                updateOption(qi, oi, { image_scale: Math.max(30, (opt.image_scale ?? 100) - 10) })
                                              }
                                              className="w-5 h-5 rounded bg-slate-900 border border-slate-700 hover:border-cyan-400 text-white font-bold cursor-pointer"
                                            >
                                              -
                                            </button>
                                            <span className="min-w-[32px] text-center font-bold text-cyan-300">
                                              {opt.image_scale ?? 100}%
                                            </span>
                                            <button
                                              type="button"
                                              onClick={() =>
                                                updateOption(qi, oi, { image_scale: Math.min(200, (opt.image_scale ?? 100) + 10) })
                                              }
                                              className="w-5 h-5 rounded bg-slate-900 border border-slate-700 hover:border-cyan-400 text-white font-bold cursor-pointer"
                                            >
                                              +
                                            </button>
                                          </div>
                                        </div>
                                      </div>
                                    )}
                                    {opt.audio_url && (
                                      <div className="flex items-center gap-1.5">
                                        <audio controls src={opt.audio_url} className="h-7 flex-1" />
                                        <button
                                          type="button"
                                          onClick={() => updateOption(qi, oi, { audio_url: undefined })}
                                          className="p-1 rounded bg-rose-950 text-rose-400 cursor-pointer"
                                        >
                                          <X size={10} />
                                        </button>
                                      </div>
                                    )}
                                    {opt.video_url && (
                                      <div className="flex items-center gap-1.5">
                                        <video controls src={opt.video_url} className="h-20 rounded-lg border border-slate-600 bg-black" />
                                        <button
                                          type="button"
                                          onClick={() => updateOption(qi, oi, { video_url: undefined })}
                                          className="p-1 rounded bg-rose-950 text-rose-400 cursor-pointer"
                                        >
                                          <X size={10} />
                                        </button>
                                      </div>
                                    )}
                                  </div>
                                )}
                              </div>
                            )
                          })}
                        </div>
                        <p className="text-[10px] text-slate-500 font-mono">
                          Select the radio button next to the correct answer. Each question/option supports text, photo, and/or voice.
                        </p>
                      </div>
                    )
                  })}
                </div>
              </div>

              {/* Footer */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowQuizModal(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 text-slate-300 text-xs font-mono hover:bg-slate-700 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingQuiz}
                  className="px-6 py-2.5 rounded-xl bg-cyan-500 text-slate-950 font-headline font-black text-xs uppercase tracking-wider hover:bg-cyan-400 transition-colors disabled:opacity-50 cursor-pointer shadow-md"
                >
                  {savingQuiz ? 'Saving…' : editingQuiz ? 'Save Changes' : 'Create Quiz'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════
          LEADERBOARD & WINNERS MODAL
      ══════════════════════════════════════════════════════════════*/}
      {showLeaderboard && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="relative w-full max-w-xl bg-[#0e1e2e] border border-slate-700/80 rounded-3xl shadow-2xl max-h-[85vh] flex flex-col my-6">
            <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-slate-800 shrink-0">
              <div className="flex items-center gap-2">
                <Trophy size={20} className="text-yellow-400" weight="fill" />
                <h2 className="font-headline font-black text-lg text-white">
                  {leaderboardData?.title ?? 'Quiz Leaderboard'}
                </h2>
              </div>
              <button
                onClick={() => setShowLeaderboard(null)}
                className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {/* Reveal Winners Action Banner if finished and not yet revealed */}
              {leaderboardData && !leaderboardData.winners_revealed && (
                <div className="p-4 rounded-2xl bg-amber-950/50 border border-amber-600/50 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
                  <div className="text-amber-200">
                    <span className="font-bold block">Results are currently hidden from participants.</span>
                    <span className="text-amber-300/80 text-[11px]">
                      Users see &quot;Thanks for participating&quot;. Click below to reveal the leaderboard on their screens.
                    </span>
                  </div>
                  <button
                    onClick={() => {
                      const q = quizzes.find((x) => x.id === showLeaderboard)
                      if (q) handleQuizSessionControl(q, 'reveal_winners')
                    }}
                    className="shrink-0 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold font-mono uppercase tracking-wider text-[11px] shadow-sm cursor-pointer"
                  >
                    🏆 Reveal Winners Now
                  </button>
                </div>
              )}

              {loadingLeaderboard ? (
                <div className="py-12 text-center">
                  <div className="w-8 h-8 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                  <p className="text-slate-500 font-mono text-xs">Loading leaderboard…</p>
                </div>
              ) : !leaderboardData || (leaderboardData.participants || []).length === 0 ? (
                <div className="py-12 text-center text-slate-400 text-sm">
                  <Trophy size={40} className="mx-auto mb-3 text-slate-600" />
                  <p className="font-bold text-white">No participants yet</p>
                  <p className="text-slate-500 text-xs mt-1">
                    Share the quiz invite link with students to begin collecting scores.
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  {leaderboardData.participants.map((p, idx) => (
                    <div
                      key={p.id}
                      className={`flex items-center gap-3 p-3.5 rounded-2xl border transition-colors ${
                        idx === 0
                          ? 'bg-yellow-500/10 border-yellow-500/30'
                          : idx === 1
                          ? 'bg-slate-800/80 border-slate-700/80'
                          : idx === 2
                          ? 'bg-amber-900/20 border-amber-800/40'
                          : 'bg-slate-900/40 border-slate-800/60'
                      }`}
                    >
                      <div className="text-lg font-black w-8 text-center shrink-0">
                        {idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : (
                          <span className="text-xs text-slate-500 font-mono">#{idx + 1}</span>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-bold text-white text-sm truncate">{p.name}</div>
                        <div className="text-[11px] text-slate-400 font-mono mt-0.5">
                          {p.correct_count}/{p.total_questions} correct · {p.total_time_seconds.toFixed(2)}s total
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-base font-black text-cyan-400 font-mono">{p.score.toFixed(2)}</div>
                        <div className="text-[10px] text-slate-500 font-mono">pts</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════
          APPLICANT DOSSIER MODAL
      ══════════════════════════════════════════════════════════════*/}
      {selectedApplicant && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="relative w-full max-w-xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden my-6">
            <div className="bg-[#0e1e2e] text-white px-6 py-4 flex items-center justify-between border-b border-slate-800">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-widest text-cyan-400 font-bold block mb-0.5">
                  Applicant Profile
                </span>
                <h3 className="font-headline font-bold text-lg text-white">
                  {selectedApplicant.full_name}
                </h3>
              </div>
              <button
                onClick={() => setSelectedApplicant(null)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto text-xs font-mono">
              {/* Contact & Academic Grid */}
              <div className="grid grid-cols-2 gap-3 p-4 rounded-2xl bg-slate-50 border border-slate-200">
                <div>
                  <span className="text-slate-400 uppercase text-[10px] font-bold block mb-0.5">Degree / Branch</span>
                  <span className="font-bold text-slate-900 text-xs font-sans">{selectedApplicant.degree}</span>
                </div>
                <div>
                  <span className="text-slate-400 uppercase text-[10px] font-bold block mb-0.5">Applied Date</span>
                  <span className="text-slate-700">{selectedApplicant.created_at ? selectedApplicant.created_at.split('T')[0] : 'N/A'}</span>
                </div>
                <div>
                  <span className="text-slate-400 uppercase text-[10px] font-bold block mb-0.5">E-mail</span>
                  <a href={`mailto:${selectedApplicant.email}`} className="text-cyan-700 font-bold hover:underline">
                    {selectedApplicant.email}
                  </a>
                </div>
                <div>
                  <span className="text-slate-400 uppercase text-[10px] font-bold block mb-0.5">Phone Number</span>
                  <span className="text-slate-700">{selectedApplicant.phone || 'Not provided'}</span>
                </div>
              </div>

              {/* Bio / About yourself */}
              {selectedApplicant.bio && (
                <div className="space-y-1.5">
                  <span className="text-slate-500 uppercase text-[10px] font-bold block">About Yourself / Background</span>
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 font-sans text-xs leading-relaxed whitespace-pre-wrap">
                    {selectedApplicant.bio}
                  </div>
                </div>
              )}

              {/* Tracks / Interests */}
              {selectedApplicant.interests && (
                <div className="space-y-1.5">
                  <span className="text-slate-500 uppercase text-[10px] font-bold block">Tracks & Interests</span>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedApplicant.interests.split(',').map((t, ti) => (
                      <span key={ti} className="px-2.5 py-1 rounded-lg bg-cyan-50 border border-cyan-200 text-cyan-800 text-[11px] font-bold">
                        {t.trim()}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Motivation */}
              {selectedApplicant.motivation && (
                <div className="space-y-1.5">
                  <span className="text-slate-500 uppercase text-[10px] font-bold block">Why Join CSSC</span>
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 font-sans text-xs leading-relaxed whitespace-pre-wrap">
                    {selectedApplicant.motivation}
                  </div>
                </div>
              )}

              {/* Portfolio */}
              {selectedApplicant.portfolio && (
                <div className="space-y-1.5">
                  <span className="text-slate-500 uppercase text-[10px] font-bold block">Portfolio / GitHub / Profile</span>
                  <a
                    href={selectedApplicant.portfolio}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-cyan-700 hover:text-cyan-800 font-bold hover:underline"
                  >
                    <span>{selectedApplicant.portfolio}</span>
                    <ArrowSquareOut size={13} />
                  </a>
                </div>
              )}
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end">
              <button
                onClick={() => setSelectedApplicant(null)}
                className="px-5 py-2 rounded-xl bg-slate-900 text-white font-mono text-xs font-bold uppercase hover:bg-slate-800 transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CREATE / EDIT ARTICLE MODAL */}
      {showArticleModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-start justify-center p-4 overflow-y-auto">
          <div className="relative w-full max-w-4xl bg-[#0e1e2e] border border-slate-700/80 rounded-3xl shadow-2xl my-6 overflow-hidden">
            <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Newspaper size={20} className="text-cyan-400" weight="fill" />
                <h2 className="font-headline font-black text-lg text-white">
                  {editingArticle ? 'Edit Article' : 'Create New Article'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowArticleModal(false)}
                className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveArticle} className="p-6 sm:p-7 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono text-slate-400 uppercase tracking-wider mb-1.5 font-bold">
                    Article Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={articleForm.title}
                    onChange={(e) => setArticleForm((p) => ({ ...p, title: e.target.value }))}
                    placeholder="e.g. Introduction to Neural Networks"
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-white text-sm placeholder-slate-500 outline-none focus:border-cyan-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono text-slate-400 uppercase tracking-wider mb-1.5 font-bold">
                    Assets Folder Name
                  </label>
                  <input
                    type="text"
                    value={articleForm.folder}
                    onChange={(e) => setArticleForm((p) => ({ ...p, folder: slugifyFolder(e.target.value) }))}
                    placeholder="article-folder"
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-cyan-300 font-mono text-sm placeholder-slate-500 outline-none focus:border-cyan-500"
                  />
                  <p className="text-[10px] text-slate-500 font-mono mt-1">
                    Stored in <code>/assets/articles/{articleForm.folder || 'article'}/</code>
                  </p>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-mono text-slate-400 uppercase tracking-wider mb-1.5 font-bold">
                    Article URL Name (Slug) {editingArticle ? '*' : '(Optional)'}
                  </label>
                  <input
                    type="text"
                    required={Boolean(editingArticle)}
                    value={articleForm.id}
                    onChange={(e) =>
                      setArticleForm((p) => ({
                        ...p,
                        id: e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, '-'),
                      }))
                    }
                    onBlur={() =>
                      setArticleForm((p) => ({
                        ...p,
                        id: slugifyFolder(p.id),
                      }))
                    }
                    placeholder={editingArticle ? editingArticle.id : 'my-name-article (leave empty to auto-generate)'}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-cyan-300 font-mono text-sm placeholder-slate-500 outline-none focus:border-cyan-500"
                  />
                  <p className="text-[10px] text-slate-500 font-mono mt-1">
                    Public URL: <code>/articles/{articleForm.id || (editingArticle ? editingArticle.id : 'auto-generated')}</code>
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-mono text-slate-400 uppercase tracking-wider mb-1.5 font-bold">
                    Article Date
                  </label>
                  <input
                    type="date"
                    value={articleForm.date}
                    onChange={(e) => setArticleForm((p) => ({ ...p, date: e.target.value }))}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-white text-sm outline-none focus:border-cyan-500 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono text-slate-400 uppercase tracking-wider mb-1.5 font-bold">
                    Visibility
                  </label>
                  <label className="flex items-center gap-2.5 h-[42px] px-4 rounded-xl bg-slate-900 border border-slate-700 text-xs font-mono text-slate-200 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={articleForm.is_visible === false}
                      onChange={(e) => setArticleForm((p) => ({ ...p, is_visible: !e.target.checked }))}
                      className="accent-rose-400 w-4 h-4"
                    />
                    <span>Hide this article from website</span>
                  </label>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-mono text-slate-400 uppercase tracking-wider mb-1.5 font-bold">
                    Short Description
                  </label>
                  <input
                    type="text"
                    value={articleForm.description}
                    onChange={(e) => setArticleForm((p) => ({ ...p, description: e.target.value }))}
                    placeholder="Optional summary shown in admin panel..."
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-white text-sm placeholder-slate-500 outline-none focus:border-cyan-500"
                  />
                </div>

                {/* Background Cover Image */}
                <div className="sm:col-span-2 bg-slate-900/80 border border-slate-700/80 rounded-2xl p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="text-xs font-mono font-bold text-cyan-400 uppercase tracking-wider">
                        Background Cover (Optional)
                      </h3>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        Shown as the article card cover and page background cover.
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {articleForm.cover_image && (
                        <button
                          type="button"
                          onClick={() => setArticleForm((p) => ({ ...p, cover_image: '' }))}
                          className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-rose-400 font-mono text-xs cursor-pointer"
                        >
                          Remove Cover
                        </button>
                      )}
                      <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-cyan-300 font-mono font-bold text-xs cursor-pointer transition-colors">
                        <ImageIcon size={14} weight="bold" />
                        <span>{uploadingArticlePhoto ? 'Uploading…' : 'Upload Cover'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            handleUploadArticleCover(e.target.files?.[0] || null)
                            e.target.value = ''
                          }}
                        />
                      </label>
                    </div>
                  </div>
                  {articleForm.cover_image && (
                    <div className="relative h-32 w-full rounded-xl overflow-hidden border border-slate-700">
                      <img
                        src={articleForm.cover_image}
                        alt="Article background cover"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Article Media (Photos, Videos, Audio) Uploader */}
              <div className="bg-slate-900/80 border border-slate-700/80 rounded-2xl p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-xs font-mono font-bold text-cyan-400 uppercase tracking-wider">
                      Article Media — Photos, Video &amp; Audio ({articleImages.length})
                    </h3>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Upload photos, videos, or audio files into this article&apos;s folder and reference them by filename (e.g. <code>src=&quot;filename.mp4&quot;</code>).
                    </p>
                  </div>
                  <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-mono font-bold text-xs cursor-pointer transition-colors">
                    <UploadSimple size={14} weight="bold" />
                    <span>{uploadingArticlePhoto ? 'Uploading…' : 'Upload Media'}</span>
                    <input
                      type="file"
                      multiple
                      accept="image/*,video/*,audio/*"
                      className="hidden"
                      onChange={(e) => {
                        handleUploadArticlePhotos(e.target.files)
                        e.target.value = ''
                      }}
                    />
                  </label>
                </div>

                {articleImages.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                    {articleImages.map((mediaUrl) => {
                      const fname = mediaUrl.split('/').pop() || mediaUrl
                      const isVideoFile = /\.(mp4|webm|mov|ogv)$/i.test(fname)
                      const isAudioFile = /\.(mp3|wav|ogg|m4a)$/i.test(fname)
                      const copySnippet = isVideoFile
                        ? `<video controls src="${fname}" style="max-width:100%"></video>`
                        : isAudioFile
                        ? `<audio controls src="${fname}"></audio>`
                        : `<img src="${fname}" alt="" />`

                      return (
                        <div
                          key={mediaUrl}
                          className="bg-slate-800/80 border border-slate-700 rounded-xl p-2 flex flex-col gap-1.5"
                        >
                          <div className="relative h-28 rounded-lg overflow-hidden bg-slate-950 flex items-center justify-center">
                            {isVideoFile ? (
                              <video controls src={mediaUrl} className="w-full h-full object-contain" />
                            ) : isAudioFile ? (
                              <audio controls src={mediaUrl} className="w-full px-2" />
                            ) : (
                              <img src={mediaUrl} alt={fname} className="w-full h-full object-cover" />
                            )}
                            <button
                              type="button"
                              onClick={() => handleDeleteArticlePhoto(mediaUrl)}
                              className="absolute top-1 right-1 w-6 h-6 rounded-full bg-rose-600/90 hover:bg-rose-500 text-white flex items-center justify-center cursor-pointer"
                              title="Delete Media"
                            >
                              <Trash size={12} />
                            </button>
                          </div>
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-[10px] font-mono text-slate-300 truncate" title={fname}>
                              {fname}
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                navigator.clipboard.writeText(copySnippet)
                                showNotification(`Copied HTML tag for ${fname}!`)
                              }}
                              className="px-1.5 py-0.5 rounded bg-slate-700 hover:bg-slate-600 text-cyan-300 text-[9px] font-mono font-bold cursor-pointer shrink-0"
                            >
                              {isVideoFile ? 'Copy video' : isAudioFile ? 'Copy audio' : 'Copy img'}
                            </button>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>

              {/* HTML Code */}
              <div>
                <label className="block text-xs font-mono text-slate-400 uppercase tracking-wider mb-1.5 font-bold">
                  HTML Code *
                </label>
                <textarea
                  rows={10}
                  value={articleForm.html_content}
                  onChange={(e) => setArticleForm((p) => ({ ...p, html_content: e.target.value }))}
                  placeholder="<article>...</article>"
                  className="w-full bg-slate-950 border border-slate-700 rounded-2xl p-4 text-emerald-300 font-mono text-xs leading-relaxed placeholder-slate-600 outline-none focus:border-cyan-500"
                />
              </div>

              {/* Optional Separate CSS Upload / Editor */}
              <div className="bg-slate-900/80 border border-slate-700/80 rounded-2xl p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-xs font-mono font-bold text-slate-300 uppercase tracking-wider">
                      CSS Stylesheet (Optional)
                    </h3>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Upload a separate <code>.css</code> file or paste CSS below (not required).
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {articleForm.css_content && (
                      <button
                        type="button"
                        onClick={() => setArticleForm((p) => ({ ...p, css_content: '' }))}
                        className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-rose-400 font-mono text-xs cursor-pointer"
                      >
                        Clear CSS
                      </button>
                    )}
                    <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-cyan-300 font-mono font-bold text-xs cursor-pointer transition-colors">
                      <UploadSimple size={14} weight="bold" />
                      <span>Upload .css File</span>
                      <input
                        type="file"
                        accept=".css,text/css"
                        className="hidden"
                        onChange={(e) => {
                          handleUploadArticleCss(e.target.files?.[0] || null)
                          e.target.value = ''
                        }}
                      />
                    </label>
                  </div>
                </div>
                <textarea
                  rows={5}
                  value={articleForm.css_content}
                  onChange={(e) => setArticleForm((p) => ({ ...p, css_content: e.target.value }))}
                  placeholder="/* Optional CSS rules */"
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-cyan-200 font-mono text-xs leading-relaxed placeholder-slate-600 outline-none focus:border-cyan-500"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowArticleModal(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 text-slate-300 text-xs font-mono hover:bg-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingArticle}
                  className="px-6 py-2.5 rounded-xl bg-cyan-500 text-slate-950 font-headline font-black text-xs uppercase tracking-wider hover:bg-cyan-400 disabled:opacity-50 cursor-pointer shadow-md"
                >
                  {savingArticle ? 'Saving…' : editingArticle ? 'Save Changes' : 'Publish Article'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* QR CODE MODAL (WITH CENTER CSSC LOGO) */}
      <QrCodeModal
        isOpen={qrModal.open}
        onClose={() => setQrModal((prev) => ({ ...prev, open: false }))}
        url={qrModal.url}
        title={qrModal.title}
        subtitle={qrModal.subtitle}
      />
    </div>
  )
}

import React, { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Bell,
  BookOpen,
  Briefcase,
  CheckCheck,
  ChevronDown,
  FileText,
  Layers,
  Sparkles,
} from 'lucide-react'

const INITIAL_NOTIFICATIONS = [
  {
    id: 'playstaples-demo',
    tab: 'updates',
    title: 'PlayStaples Demo',
    subtitle: 'Live interactive showcase added',
    meta: 'New',
    targetId: 'work',
    icon: Sparkles,
    accent: true,
  },
  {
    id: 'sharvari-ngo',
    tab: 'projects',
    title: 'Sharvari NGO Site',
    subtitle: '6-page live Nagpur platform',
    meta: 'Live',
    targetId: 'work',
    icon: Briefcase,
    accent: false,
  },
  {
    id: 'sketchbook-deck',
    tab: 'updates',
    title: 'Digital Sketchbook',
    subtitle: '87 spreads + custom stickers',
    meta: 'Interactive',
    targetId: 'sketchbook',
    icon: BookOpen,
    accent: true,
  },
  {
    id: 'aureus-melody',
    tab: 'projects',
    title: 'Aureus & Melody',
    subtitle: '3D product & ticketing flows',
    meta: 'Case Study',
    targetId: 'featured-works',
    icon: Layers,
    accent: false,
  },
  {
    id: 'cv-updated',
    tab: 'updates',
    title: 'SID Nagpur • B.Des',
    subtitle: 'Open for UI/UX & Product roles',
    meta: '2026',
    targetId: 'cv',
    icon: FileText,
    accent: false,
  },
]

const TABS = [
  { id: 'all', label: 'All' },
  { id: 'projects', label: 'Works' },
  { id: 'updates', label: 'Updates' },
]

export default function HeroNotificationWidget() {
  const [isOpen, setIsOpen] = useState(false)
  const [activeTab, setActiveTab] = useState('all')
  const [readIds, setReadIds] = useState([])
  const rootRef = useRef(null)

  const unreadCount = INITIAL_NOTIFICATIONS.length - readIds.length
  const visibleItems =
    activeTab === 'all'
      ? INITIAL_NOTIFICATIONS.slice(0, 4)
      : INITIAL_NOTIFICATIONS.filter((item) => item.tab === activeTab)

  useEffect(() => {
    if (!isOpen) return

    const handleOutside = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) {
        setIsOpen(false)
      }
    }

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsOpen(false)
      }
    }

    document.addEventListener('pointerdown', handleOutside)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('pointerdown', handleOutside)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen])

  const markRead = (id) => {
    setReadIds((prev) => (prev.includes(id) ? prev : [...prev, id]))
  }

  const markAllRead = () => {
    setReadIds(INITIAL_NOTIFICATIONS.map((item) => item.id))
  }

  const handleItemClick = (item) => {
    markRead(item.id)
    setIsOpen(false)
    const target = document.getElementById(item.targetId)
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' })
    }
  }

  return (
    <div ref={rootRef} className="relative pointer-events-auto z-40">
      {/* Bell Trigger Pill with Crimson Unread Counter */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        aria-label={
          unreadCount > 0
            ? `Portfolio notifications (${unreadCount} unread)`
            : 'Portfolio notifications'
        }
        title="Latest portfolio highlights"
        className={`group relative w-8 h-8 sm:w-9 sm:h-9 md:w-10 md:h-10 rounded-xl flex items-center justify-center transition-all duration-200 cursor-pointer border backdrop-blur-md active:scale-95 ${
          isOpen
            ? 'bg-[#DE2020] border-[#FF6B6B]/60 text-white shadow-[0_0_20px_rgba(222,32,32,0.55)]'
            : 'bg-white/[0.06] hover:bg-white/[0.12] border-white/15 hover:border-[#DE2020]/60 text-white shadow-[0_6px_18px_rgba(0,0,0,0.45)]'
        }`}
      >
        <Bell
          className={`w-4 h-4 sm:w-[18px] sm:h-[18px] transition-transform duration-300 ${
            isOpen ? 'scale-105' : 'group-hover:rotate-12'
          }`}
          strokeWidth={2.2}
        />

        {unreadCount > 0 && (
          <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#DE2020] text-white font-fredoka font-bold text-[10px] leading-none flex items-center justify-center border-2 border-[#050507] shadow-[0_0_10px_rgba(222,32,32,0.8)]">
            <span
              aria-hidden="true"
              className="animate-ping absolute inset-0 rounded-full bg-[#DE2020] opacity-55"
            />
            <span className="relative z-10">{unreadCount}</span>
          </span>
        )}
      </button>

      {/* Folder-Tabbed Notification Drawer matching site obsidian + crimson aesthetic */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            role="dialog"
            aria-label="Portfolio updates"
            initial={{ opacity: 0, y: -8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.97 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="absolute left-0 top-full mt-2.5 w-[min(324px,calc(100vw-2rem))] sm:w-[344px] origin-top-left rounded-[20px] bg-[#0B0C11]/95 backdrop-blur-2xl border border-white/15 shadow-[0_24px_60px_rgba(0,0,0,0.88),0_0_1px_rgba(255,255,255,0.2)] overflow-hidden"
          >
            {/* Top Folder Tabs Strip */}
            <div className="flex items-stretch justify-between bg-[#151722] pt-1.5 px-1.5 border-b border-white/[0.06]">
              <div className="flex items-stretch flex-1 min-w-0">
                {TABS.map((tab) => {
                  const isActive = activeTab === tab.id
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`relative flex-1 px-2.5 py-2 font-fredoka text-xs sm:text-[13px] font-semibold tracking-wide transition-colors cursor-pointer rounded-t-[13px] ${
                        isActive
                          ? 'bg-[#0B0C11] text-white'
                          : 'text-neutral-400 hover:text-neutral-200'
                      }`}
                    >
                      <span>{tab.label}</span>
                      {isActive && (
                        <motion.span
                          layoutId="hero-notif-active-bar"
                          className="absolute bottom-1 left-1/2 -translate-x-1/2 w-8 h-[2px] rounded-full bg-[#DE2020]"
                          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        />
                      )}
                    </button>
                  )
                })}
              </div>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close notifications"
                title="Collapse"
                className="px-2.5 flex items-center justify-center text-neutral-400 hover:text-white transition-colors cursor-pointer"
              >
                <ChevronDown className="w-4 h-4 rotate-180" />
              </button>
            </div>

            {/* Notification Items List */}
            <div className="divide-y divide-white/[0.08] px-3.5 py-1">
              {visibleItems.map((item) => {
                const Icon = item.icon
                const isRead = readIds.includes(item.id)

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleItemClick(item)}
                    className="group/row w-full py-2.5 flex items-center gap-3 text-left transition-colors hover:bg-white/[0.03] -mx-1.5 px-1.5 rounded-xl cursor-pointer"
                  >
                    {/* Circular Avatar / Icon Pill */}
                    <div
                      className={`w-9 h-9 rounded-full shrink-0 flex items-center justify-center transition-transform duration-200 group-hover/row:scale-105 ${
                        item.accent
                          ? 'bg-[#DE2020]/15 border border-[#DE2020]/40 text-[#FF6B6B]'
                          : 'bg-white/[0.07] border border-white/12 text-white'
                      }`}
                    >
                      <Icon className="w-4 h-4" strokeWidth={2} />
                    </div>

                    {/* Title & Subtitle */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`font-fredoka text-[13px] font-semibold truncate transition-colors ${
                            isRead
                              ? 'text-neutral-300'
                              : 'text-white group-hover/row:text-[#FF6B6B]'
                          }`}
                        >
                          {item.title}
                        </span>
                        {!isRead && (
                          <span
                            aria-hidden="true"
                            className="w-1.5 h-1.5 rounded-full bg-[#DE2020] shrink-0"
                          />
                        )}
                      </div>
                      <p className="font-fredoka text-[11px] text-neutral-400 truncate leading-snug">
                        {item.subtitle}
                      </p>
                    </div>

                    {/* Right-aligned Mono Tag */}
                    <span className="shrink-0 font-ca-mono text-[10px] tracking-wider uppercase text-neutral-400 group-hover/row:text-white transition-colors tabular-nums">
                      {item.meta}
                    </span>
                  </button>
                )
              })}
            </div>

            {/* Footer bar when unread items remain */}
            {unreadCount > 0 && (
              <div className="px-3.5 py-2 border-t border-white/[0.08] bg-white/[0.02] flex items-center justify-between">
                <span className="font-fredoka text-[10.5px] text-neutral-400">
                  {unreadCount} highlight{unreadCount === 1 ? '' : 's'}
                </span>
                <button
                  type="button"
                  onClick={markAllRead}
                  className="inline-flex items-center gap-1 font-fredoka text-[11px] font-semibold text-[#FF6B6B] hover:text-white transition-colors cursor-pointer"
                >
                  <CheckCheck className="w-3.5 h-3.5" />
                  <span>Mark all read</span>
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

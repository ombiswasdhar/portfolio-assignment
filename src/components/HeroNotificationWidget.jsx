import React, { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Bell, CheckCheck, ChevronDown } from 'lucide-react'

const INITIAL_UPDATES = [
  {
    id: 'playstaples-latest',
    title: 'PlayStaples',
    subtitle: 'Latest project — live interactive demo',
    targetId: 'work',
  },
  {
    id: 'sketchbook-deck',
    title: 'Digital Sketchbook',
    subtitle: '87 spreads & custom sticker deck',
    targetId: 'sketchbook',
  },
  {
    id: 'cv-updated',
    title: 'SID Nagpur • B.Des',
    subtitle: 'Open for UI/UX & Product roles',
    targetId: 'cv',
  },
]

export default function HeroNotificationWidget() {
  const [isOpen, setIsOpen] = useState(false)
  const [readIds, setReadIds] = useState([])
  const rootRef = useRef(null)

  const unreadCount = INITIAL_UPDATES.length - readIds.length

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
    setReadIds(INITIAL_UPDATES.map((item) => item.id))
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

      {/* White Folder-Tabbed Notification Drawer matching site clean white + crimson accents */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            role="dialog"
            aria-label="Portfolio updates"
            initial={{ opacity: 0, y: -8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.97 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="absolute left-0 top-full mt-2.5 w-[min(316px,calc(100vw-2rem))] sm:w-[336px] origin-top-left rounded-[20px] bg-white text-neutral-950 border border-black/15 shadow-[0_24px_60px_rgba(0,0,0,0.65)] overflow-hidden"
          >
            {/* Top Folder Tab Header */}
            <div className="flex items-stretch justify-between bg-[#F1F2F6] pt-1.5 px-1.5 border-b border-black/[0.06]">
              <div className="flex items-stretch">
                <div className="relative px-4 py-2 font-fredoka text-xs sm:text-[13px] font-semibold tracking-wide rounded-t-[13px] bg-white text-neutral-950">
                  <span>Updates</span>
                  <span className="absolute bottom-1 left-1/2 -translate-x-1/2 w-8 h-[2px] rounded-full bg-[#DE2020]" />
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close notifications"
                title="Collapse"
                className="px-2.5 flex items-center justify-center text-neutral-600 hover:text-black transition-colors cursor-pointer"
              >
                <ChevronDown className="w-4 h-4 rotate-180" />
              </button>
            </div>

            {/* Clean Notification Items List */}
            <div className="divide-y divide-black/[0.08] px-2 py-1">
              {INITIAL_UPDATES.map((item) => {
                const isRead = readIds.includes(item.id)

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleItemClick(item)}
                    className="group/row w-full py-2.5 px-2.5 flex flex-col items-start text-left transition-colors hover:bg-neutral-100/80 rounded-xl cursor-pointer"
                  >
                    <div className="flex items-center gap-1.5 w-full">
                      <span
                        className={`font-fredoka text-[13px] font-semibold truncate transition-colors ${
                          isRead
                            ? 'text-neutral-500'
                            : 'text-neutral-950 group-hover/row:text-[#DE2020]'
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
                    <p className="font-fredoka text-[11px] text-neutral-500 truncate w-full leading-snug">
                      {item.subtitle}
                    </p>
                  </button>
                )
              })}
            </div>

            {/* Footer bar when unread items remain */}
            {unreadCount > 0 && (
              <div className="px-4 py-2 border-t border-black/[0.08] bg-neutral-50 flex items-center justify-between">
                <span className="font-fredoka text-[10.5px] text-neutral-500">
                  {unreadCount} update{unreadCount === 1 ? '' : 's'}
                </span>
                <button
                  type="button"
                  onClick={markAllRead}
                  className="inline-flex items-center gap-1 font-fredoka text-[11px] font-semibold text-[#DE2020] hover:text-neutral-950 transition-colors cursor-pointer"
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

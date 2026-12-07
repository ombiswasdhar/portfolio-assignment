import React, { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import KilnWordmarkFooter from '@/components/ui/kiln-wordmark-footer'

const FOOTER_NAVIGATION = [
  [
    { label: 'Home', href: '/#hero' },
    { label: 'About', href: '/#about' },
    { label: 'Skills', href: '/#skills' },
  ],
  [
    { label: 'Work', href: '/#work' },
    { label: 'CV', href: '/#cv' },
    { label: 'Sketchbook', href: '/sketchbook' },
  ],
  [
    { label: 'Aureus', href: '/aureus' },
    { label: 'Contact', href: '/contact' },
    { label: 'Resume PDF', href: '/Om_Biswas_Professional_CV.pdf' },
  ],
]

const FOOTER_SOCIALS = [
  [
    { label: 'Instagram', href: 'https://instagram.com/jkitsnoah' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/ombiswasxd' },
    { label: 'Behance', href: 'https://www.behance.net/OmBiswasXD' },
  ],
  [
    { label: 'Email', href: 'mailto:ombiswasatwork@gmail.com' },
    { label: 'Phone', href: 'tel:+919383049271' },
  ],
]

const FOOTER_LEGAL = [
  { label: 'Get in Touch', href: '/contact' },
  { label: 'Resume', href: '/Om_Biswas_Professional_CV.pdf' },
]

const FOOTER_COMPACT_CSS = `
  #footer .kwf .kwf-in-wrap {
    padding: clamp(16px, 2cqw, 22px) clamp(18px, 2.2cqw, 26px);
  }
  #footer .kwf .kwf-top {
    min-height: clamp(46px, 5.5cqw, 66px);
  }
  #footer .kwf .kwf-motto {
    font-size: clamp(16px, 2.25cqw, 26px);
  }
  #footer .kwf .kwf-key {
    width: clamp(24px, 2.5cqw, 32px);
    height: clamp(42px, 4.5cqw, 56px);
  }
  #footer .kwf .kwf-row {
    font-size: clamp(10px, 1.15cqw, 13px);
    line-height: 1.25;
  }
  #footer .kwf .kwf-col h3 {
    margin-bottom: 0.65em;
  }
  #footer .kwf .kwf-word {
    margin-top: clamp(12px, 1.5cqw, 18px);
    clip-path: inset(-4% 100% -4% 0);
    transition: clip-path 1.05s cubic-bezier(0.22, 1, 0.36, 1) 140ms;
    will-change: clip-path;
  }
  #footer .kwf.kwf-shown .kwf-word {
    clip-path: inset(-4% 0% -4% 0);
  }
  #footer .kwf .kwf-tile {
    clip-path: inset(0 100% 0 0);
    transition: clip-path 0.85s cubic-bezier(0.16, 1, 0.3, 1);
    will-change: clip-path;
  }
  #footer .kwf.kwf-shown .kwf-tile {
    clip-path: inset(0 0% 0 0);
  }
  /* Scale the red disc proportionally to the compact card height so the dark backdrop stays crisp */
  #footer .kwf .kwf-tile ellipse {
    transform-box: fill-box;
    transform-origin: center;
    transform: scale(0.4);
  }
  #footer .kwf .kwf-l {
    transform: none;
    transition: none;
  }
  #footer .kwf .kwf-fade {
    opacity: 0;
    transform: translateX(-14px);
    transition: opacity 0.65s ease, transform 0.75s cubic-bezier(0.16, 1, 0.3, 1);
    transition-delay: var(--kwf-d, 0ms);
  }
  #footer .kwf.kwf-shown .kwf-fade {
    opacity: 1;
    transform: translateX(0);
  }
  @media (prefers-reduced-motion: reduce) {
    #footer .kwf .kwf-tile,
    #footer .kwf .kwf-word {
      clip-path: none;
      transition: none;
    }
    #footer .kwf .kwf-fade {
      opacity: 1;
      transform: none;
      transition: none;
    }
  }
  #footer .kwf .kwf-bar {
    margin-top: clamp(10px, 1.1cqw, 16px);
    padding: 0.35em 0.9em;
    font-size: clamp(9.5px, 1cqw, 11.5px);
  }
  #footer .kwf .kwf-copy {
    font-size: clamp(12px, 1.5cqw, 18px);
  }
  @container (max-width: 720px) {
    #footer .kwf .kwf-in-wrap {
      padding: 14px;
    }
    #footer .kwf .kwf-top {
      min-height: clamp(44px, 12cqw, 64px);
    }
    #footer .kwf .kwf-motto {
      font-size: clamp(18px, 5.5cqw, 24px);
    }
    #footer .kwf .kwf-row {
      gap: 14px 12px;
      font-size: 11px;
    }
    #footer .kwf .kwf-col h3 {
      margin-bottom: 0.55em;
    }
    #footer .kwf .kwf-word {
      margin-top: 14px;
    }
    #footer .kwf .kwf-bar {
      padding: 8px 10px;
      margin-top: 10px;
      font-size: 9.5px;
    }
    #footer .kwf .kwf-tile ellipse {
      transform: scale(0.72);
    }
  }
`

export default function FooterSection() {
  const location = useLocation()
  const cardRef = useRef(null)
  const hasPlayedRef = useRef(false)
  const [animCycle, setAnimCycle] = useState(0)
  const [tileIndex, setTileIndex] = useState(0)

  // Reset the footer reveal animation once the user scrolls completely away from the footer
  useEffect(() => {
    const el = cardRef.current
    if (!el || typeof IntersectionObserver !== 'function') return

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.15) {
            hasPlayedRef.current = true
          } else if (!entry.isIntersecting) {
            const wasShown = hasPlayedRef.current || Boolean(el.querySelector('.kwf-shown'))
            if (wasShown) {
              hasPlayedRef.current = false
              setAnimCycle((prev) => prev + 1)
            }
          }
        }
      },
      { threshold: [0, 0.15] }
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const handleLinkClick = (_label, href) => {
    if (!href) return
    if (href.startsWith('/#') && location.pathname === '/') {
      const targetId = href.slice(2)
      if (targetId === 'hero') {
        window.scrollTo({ top: 0, behavior: 'smooth' })
        return
      }
      const el =
        document.getElementById(targetId) ||
        (targetId === 'work' ? document.getElementById('featured-works') : null)
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' })
      }
    }
  }

  return (
    <section
      id="footer"
      aria-label="Portfolio Footer"
      className="relative z-10 w-full bg-black/75 border-t border-white/10 px-4 sm:px-6 md:px-8 pt-6 sm:pt-8 pb-24 md:pb-8"
    >
      <style>{FOOTER_COMPACT_CSS}</style>
      <div
        ref={cardRef}
        className="w-full max-w-[920px] mx-auto rounded-2xl sm:rounded-[26px] overflow-hidden border border-white/15 shadow-[0_24px_70px_rgba(0,0,0,0.9)]"
      >
        <KilnWordmarkFooter
          key={animCycle}
          brand="Om Biswas"
          wordmark="om biswas"
          motto={['Keep upgrading.', 'Keep evolving.']}
          address={[
            'UI/UX & Product Designer',
            '↳ Nagpur · Shillong, IN',
            'B.Des · SID Nagpur',
          ]}
          navigationTitle="Explore"
          navigation={FOOTER_NAVIGATION}
          followTitle="Connect"
          socials={FOOTER_SOCIALS}
          year={2026}
          registry="OMIs Brain · Visual, UI/UX & Product Design Portfolio"
          legal={FOOTER_LEGAL}
          surface="#BA1F1F"
          deep="#120406"
          ink="#F8F6F4"
          paper="#120406"
          fontSans="'Geist Variable', 'Poppins', system-ui, sans-serif"
          weight={1}
          lens={true}
          defaultTile={tileIndex}
          onTileChange={setTileIndex}
          onLinkClick={handleLinkClick}
          onBackToTop={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        />
      </div>
    </section>
  )
}

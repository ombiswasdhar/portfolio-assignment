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
    max-width: none;
    width: 100%;
    padding: clamp(16px, 1.8cqw, 26px) clamp(16px, 2cqw, 32px);
  }
  #footer .kwf .kwf-top {
    min-height: clamp(48px, 5cqw, 72px);
  }
  #footer .kwf .kwf-motto {
    font-size: clamp(18px, 2.2cqw, 32px);
  }
  #footer .kwf .kwf-key {
    width: clamp(24px, 2.2cqw, 34px);
    height: clamp(44px, 4.2cqw, 60px);
  }
  #footer .kwf .kwf-row {
    font-size: clamp(10.5px, 1.02cqw, 14px);
    line-height: 1.25;
  }
  #footer .kwf .kwf-col h3 {
    margin-bottom: 0.65em;
  }
  #footer .kwf .kwf-addr p {
    white-space: normal;
  }
  #footer .kwf .kwf-word {
    margin-top: clamp(14px, 1.4cqw, 22px);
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
  /* Scale red disc proportionally inside full-width compact footer so dark backdrop frames cleanly */
  #footer .kwf .kwf-tile ellipse {
    transform-box: fill-box;
    transform-origin: center;
    transform: scale(0.32);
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
    margin-top: clamp(12px, 1.1cqw, 16px);
    padding: 0.35em 1em;
    font-size: clamp(9.5px, 0.9cqw, 12px);
  }
  #footer .kwf .kwf-copy {
    font-size: clamp(13px, 1.4cqw, 20px);
  }
  @container (max-width: 720px) {
    #footer .kwf .kwf-in-wrap {
      padding: 14px 16px;
    }
    #footer .kwf .kwf-top {
      min-height: 44px;
      align-items: center;
    }
    #footer .kwf .kwf-motto {
      font-size: clamp(16px, 5cqw, 22px);
      line-height: 0.96;
    }
    #footer .kwf .kwf-key {
      width: 26px;
      height: 42px;
    }
    #footer .kwf .kwf-row {
      gap: 12px 12px;
      margin-top: 10px;
      font-size: 11px;
      line-height: 1.25;
    }
    #footer .kwf .kwf-col h3 {
      margin-bottom: 0.35em;
    }
    #footer .kwf .kwf-cols {
      gap: 0.35em 1.1em;
    }
    #footer .kwf .kwf-word {
      margin-top: 14px;
    }
    #footer .kwf .kwf-bar {
      padding: 8px 10px;
      margin-top: 10px;
      gap: 3px 10px;
      font-size: 9.5px;
    }
    #footer .kwf .kwf-copy {
      font-size: 12.5px;
    }
    #footer .kwf .kwf-tile ellipse {
      transform: scale(0.54);
    }
  }
`

export default function FooterSection() {
  const location = useLocation()
  const sectionRef = useRef(null)
  const hasPlayedRef = useRef(false)
  const [animCycle, setAnimCycle] = useState(0)
  const [tileIndex, setTileIndex] = useState(0)

  // Reset the footer reveal animation once the user scrolls completely away from the footer
  useEffect(() => {
    const el = sectionRef.current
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
    <div ref={sectionRef} id="footer" className="relative z-10 w-full border-t border-white/15 bg-[#120406] pb-20 md:pb-0">
      <style>{FOOTER_COMPACT_CSS}</style>
      <KilnWordmarkFooter
        key={animCycle}
        brand="Om Biswas"
        wordmark="om biswas"
        motto={['Keep upgrading.', 'Keep evolving.']}
        address={[
          'UI/UX & Product Designer',
          'From Shillong, IN',
          '↳ Studying · Symbiosis (SID), Nagpur',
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
        showBackToTop={false}
        onBackToTop={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      />
    </div>
  )
}

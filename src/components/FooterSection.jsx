import React from 'react'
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

export default function FooterSection() {
  const location = useLocation()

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
    <div id="footer" className="relative z-10 w-full border-t border-white/15 bg-[#120406]">
      <KilnWordmarkFooter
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
        defaultTile={0}
        onLinkClick={handleLinkClick}
        onBackToTop={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        className="pb-20 md:pb-0"
      />
    </div>
  )
}

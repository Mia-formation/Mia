'use client'

import './site-nav.css'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import logoLightSrc from '@/public/logo-light.png'
import { ArrowRight, Menu, X } from 'lucide-react'
import SpaceSwitch, { type Space } from '@/components/layout/space-switch'
import { MenuDropdowns, MenuAccordion } from '@/components/layout/menu-dropdowns'
import { PLANIFIER_HREF } from '@/components/layout/main-menu'

export default function SiteNav({ space = 'accueil' }: { space?: Space } = {}) {
  const switchSpace = space === 'accueil' ? undefined : space
  const [scrolled,  setScrolled]  = useState(false)
  const [menuOpen,  setMenuOpen]  = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 80)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <>
      <nav className={`sn-glass${scrolled ? ' sn--visible' : ''}`}>
        <div className="sn-bg" aria-hidden="true" />
        <div className="sn-content mx-auto max-w-[1200px] px-8 py-5 grid items-center">

          {/* Logo */}
          <Link href="/" className="shrink-0">
            <div className="sn-logo-wrap" style={{ width: 140, height: 36, position: 'relative' }}>
              <Image src={logoLightSrc} alt="MIA Académie" fill sizes="140px"
                     className="object-contain sn-logo-light" priority />
              <Image src={logoLightSrc} alt="" fill sizes="140px"
                     className="object-contain sn-logo-dark" aria-hidden />
            </div>
          </Link>

          {/* Desktop nav links */}
          <div className="hidden lg:flex items-center">
            <MenuDropdowns linkClassName="sn-link" />
          </div>

          {/* Col 3 — CTA on desktop, hamburger on mobile */}
          <div className="flex items-center gap-2 justify-self-end">
            <Link href="/login"
                  className="sn-link hidden lg:inline-flex items-center text-[14px] font-medium px-3 py-2.5">
              Mon espace
            </Link>
            <Link href={PLANIFIER_HREF}
                  className="sn-btn-primary hidden lg:inline-flex items-center gap-2 text-[14px] font-semibold px-5 py-2.5 rounded-[32px] hover:-translate-y-px transition-transform">
              Prendre rendez-vous <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <button
              type="button"
              className="lg:hidden sn-hamburger p-2 rounded-lg"
              onClick={() => setMenuOpen(o => !o)}
              aria-label={menuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
              aria-expanded={menuOpen}
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
      </nav>

      {/* Dim overlay */}
      <div
        className={`sn-side-overlay${menuOpen ? ' open' : ''}`}
        onClick={() => setMenuOpen(false)}
        aria-hidden="true"
      />

      {/* Slide-in panel */}
      <div
        className={`sn-side-panel${menuOpen ? ' open' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label="Menu de navigation"
      >
        <div className="sn-side-header">
          <Image src={logoLightSrc} alt="MIA Académie" width={140} height={36} className="h-8 w-auto object-contain invert" />
          <button type="button" className="sn-side-close"
                  onClick={() => setMenuOpen(false)} aria-label="Fermer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="sn-side-switch">
          <SpaceSwitch space={switchSpace} onNavigate={() => setMenuOpen(false)} />
        </div>

        <nav className="sn-side-links">
          <MenuAccordion onNavigate={() => setMenuOpen(false)} />
        </nav>

        <div className="sn-side-cta-wrap flex flex-col gap-3">
          <Link href={PLANIFIER_HREF} className="sn-side-cta" onClick={() => setMenuOpen(false)}>
            Prendre rendez-vous <ArrowRight className="w-4 h-4" />
          </Link>
          <Link href="/login" className="sn-side-cta sn-side-cta--ghost" onClick={() => setMenuOpen(false)}>
            Mon espace
          </Link>
        </div>
      </div>
    </>
  )
}

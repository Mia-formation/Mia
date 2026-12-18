'use client'

import './menu-dropdowns.css'
import Link from 'next/link'
import { ChevronDown } from 'lucide-react'
import { MAIN_MENU, MENU_LINKS } from '@/components/layout/main-menu'

/**
 * Menus déroulants (ordinateur). La couleur du texte vient du menu parent
 * via la classe passée en `linkClassName`.
 */
export function MenuDropdowns({ linkClassName = '' }: { linkClassName?: string }) {
  return (
    <div className="md-root">
      {MAIN_MENU.map((group) => (
        <div key={group.label} className="md-group">
          <button type="button" className={`md-trigger ${linkClassName}`} aria-haspopup="true">
            {group.label}
            <ChevronDown className="md-chevron" aria-hidden />
          </button>
          <div className="md-panel" role="menu">
            {group.items.map((item) => (
              <Link key={item.href + item.label} href={item.href} className="md-item" role="menuitem">
                <span className="md-item-label">{item.label}</span>
                {item.desc && <span className="md-item-desc">{item.desc}</span>}
              </Link>
            ))}
          </div>
        </div>
      ))}
      {MENU_LINKS.map((item) => (
        <Link key={item.href} href={item.href} className={`md-trigger ${linkClassName}`}>
          {item.label}
        </Link>
      ))}
    </div>
  )
}

/** Mêmes menus en accordéon pour le panneau mobile. */
export function MenuAccordion({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <div className="ma-root">
      {MAIN_MENU.map((group) => (
        <details key={group.label} className="ma-group">
          <summary className="ma-summary">
            {group.label}
            <ChevronDown className="ma-chevron" aria-hidden />
          </summary>
          <div className="ma-items">
            {group.items.map((item) => (
              <Link key={item.href + item.label} href={item.href} className="ma-item" onClick={onNavigate}>
                {item.label}
              </Link>
            ))}
          </div>
        </details>
      ))}
      {MENU_LINKS.map((item) => (
        <Link key={item.href} href={item.href} className="ma-summary ma-link" onClick={onNavigate}>
          {item.label}
        </Link>
      ))}
    </div>
  )
}

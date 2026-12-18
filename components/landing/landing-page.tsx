'use client'

import './landing.css'
import { useLayoutEffect, useRef, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import logoSrc      from '@/public/logo.png'
import logoLightSrc from '@/public/logo-light.png'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import {
  ArrowRight, MapPin, Phone, Mail, Clock,
  CheckCircle2, BookOpen,
  Menu, X, User, Building2, ChevronDown, CalendarDays,
  Search, Sparkles, LineChart,
  Briefcase, Handshake, Users, FileSpreadsheet, Megaphone, GraduationCap,
} from 'lucide-react'
import WaitlistForm from '@/components/landing/waitlist-form'
import SpaceSwitch from '@/components/layout/space-switch'
import { FOOTER_COLS } from '@/components/landing/footer-links'
import QualiopiBadge from '@/components/layout/qualiopi-badge'
import NewsletterForm from '@/components/newsletter/newsletter-form'
import { MenuDropdowns, MenuAccordion } from '@/components/layout/menu-dropdowns'
import { PLANIFIER_HREF, DEVIS_HREF } from '@/components/layout/main-menu'

gsap.registerPlugin(ScrollTrigger)

export interface LandingCategory {
  name: string
  description: string
  count: number
}

export interface LandingFormation {
  id: string
  title: string
  description: string
  categoryName: string
  type: 'PRESENTIAL' | 'REMOTE_LIVE' | 'REMOTE_ASYNC'
  price: number | null
  duration: number | null
  thumbnail: string | null
  enrollmentCount: number
  moduleCount: number
}

const FORMATION_TYPE_LABELS: Record<string, string> = {
  PRESENTIAL:   'Présentiel',
  REMOTE_LIVE:  'En ligne (Live)',
  REMOTE_ASYNC: 'En ligne (Async)',
}


const PILLARS = [
  {
    n: '01',
    title: 'Formateurs experts & certifiés',
    desc: 'Nos formateurs sont des professionnels actifs, certifiés et reconnus. Ils apportent une expertise terrain directement applicable en entreprise.',
  },
  {
    n: '02',
    title: 'Programmes certifiants reconnus',
    desc: "Nos programmes sont reconnus par les organismes officiels. Vos certifications ouvrent des portes sur le marché du travail.",
  },
  {
    n: '03',
    title: "Accompagnement jusqu'à l'emploi",
    desc: "Nous accompagnons chaque apprenant jusqu'à l'insertion professionnelle.",
  },
]

const PILLARS_ENTREPRISES = [
  PILLARS[0],
  {
    n: '02',
    title: 'Des programmes adaptés à votre activité',
    desc: 'Nous partons de vos enjeux métier pour proposer un parcours directement utile à vos collaborateurs.',
  },
  {
    n: '03',
    title: 'Un interlocuteur dédié',
    desc: 'Un conseiller suit votre projet, de la définition du besoin jusqu’au bilan de fin de formation.',
  },
]

const CERTS = ['Qualiopi', 'RNCP', 'OPCO', 'Microsoft', 'AWS']

export type LandingSpace = 'accueil' | 'particuliers' | 'entreprises'

const FINANCEMENTS: Record<LandingSpace, { n: string; title: string; detail: string }[]> = {
  accueil: [
    { n: '01', title: 'OPCO / Employeur', detail: 'Prise en charge possible' },
    { n: '02', title: 'France Travail',   detail: 'AIF disponible'          },
    { n: '03', title: 'Autofinancement',  detail: 'Paiement en 3×'          },
  ],
  particuliers: [
    { n: '01', title: 'France Travail',   detail: 'AIF disponible pour les demandeurs d’emploi' },
    { n: '02', title: 'Votre employeur',  detail: 'Prise en charge possible via le plan de formation' },
    { n: '03', title: 'Autofinancement',  detail: 'Paiement en 3×' },
  ],
  entreprises: [
    { n: '01', title: 'OPCO',                         detail: 'Prise en charge possible selon votre branche' },
    { n: '02', title: 'Plan de développement des compétences', detail: 'Budget formation de l’entreprise' },
    { n: '03', title: 'Financement direct',           detail: 'Facturation à l’entreprise' },
  ],
}

const ENTREPRISE_OFFRE = [
  {
    n: '01',
    title: 'Audit IA gratuit',
    desc: 'Nous faisons le point avec vous pour repérer les tâches où l’IA fera gagner du temps à vos équipes. Gratuit et sans engagement.',
  },
  {
    n: '02',
    title: 'Formations sur mesure',
    desc: 'Nous construisons le programme avec vous, à partir des besoins réels de vos équipes. En présentiel dans votre entreprise, dans nos locaux ou à distance.',
  },
  {
    n: '03',
    title: 'Suivi et évaluation',
    desc: 'Évaluation des acquis, bilans de fin de formation et documents administratifs pour votre OPCO.',
  },
]

const HERO: Record<LandingSpace, { badge: string; badgeShort: string; line1: string[]; line2: string[]; sub: string }> = {
  accueil: {
    badge: 'Formateurs actifs en entreprise, certifiés RNCP',
    badgeShort: 'Certifiés RNCP',
    line1: ['Développez', 'vos', 'compétences.'],
    line2: ['Façonnez', 'votre', 'avenir.'],
    sub: 'MIA Académie forme les particuliers et les équipes en entreprise grâce à des programmes certifiés et des formateurs experts du terrain.',
  },
  particuliers: {
    badge: 'Formations certifiantes pour les particuliers',
    badgeShort: 'Particuliers',
    line1: ['Développez', 'vos', 'compétences.'],
    line2: ['Façonnez', 'votre', 'avenir.'],
    sub: 'Salarié, demandeur d’emploi ou en reconversion : MIA Académie vous accompagne dans votre projet grâce à des programmes certifiés et des formateurs experts du terrain.',
  },
  entreprises: {
    badge: 'Formations pour les entreprises',
    badgeShort: 'Entreprises',
    line1: ['Formez', 'vos', 'équipes.'],
    line2: ['Faites', 'grandir', 'votre entreprise.'],
    sub: 'MIA Académie conçoit des formations adaptées à vos équipes, en présentiel ou à distance, avec des formateurs experts du terrain.',
  },
}


/** Bandeau de confiance sous le hero : uniquement des éléments vérifiables. */
const TRUST_ITEMS = [
  'Organisme certifié Qualiopi',
  'Prise en charge OPCO possible',
  'Présentiel ou à distance',
  'Formateurs experts du terrain',
  'Réponse sous 24 h ouvrées',
]

const TICKER_WORDS = [
  'Audit IA gratuit', 'Formation sur mesure', 'Prise en charge OPCO',
  'Certifié Qualiopi', 'Présentiel ou à distance', 'Formateurs du terrain',
]

const ENTREPRISE_OFFRE_ICONS = [Search, Sparkles, LineChart] as const

/** Cas d'usage de l'IA par métier. */
const METIERS = [
  { Icon: Briefcase,      title: 'Dirigeants',               desc: 'Préparer vos mails, comptes rendus et notes de synthèse en quelques minutes pour vous concentrer sur les décisions.' },
  { Icon: Handshake,      title: 'Équipes commerciales',     desc: 'Prospection, relances, propositions commerciales : l’IA prépare le premier jet, vos équipes valident.' },
  { Icon: Users,          title: 'Ressources humaines',      desc: 'Fiches de poste, annonces, supports d’intégration : gagnez du temps sur les tâches répétitives.' },
  { Icon: FileSpreadsheet, title: 'Assistants & comptabilité', desc: 'Tableaux, relances, mise en forme de documents : automatisez ce qui vous prend du temps chaque semaine.' },
  { Icon: Megaphone,      title: 'Marketing & communication', desc: 'Idées de contenus, posts, newsletters et visuels : produisez plus, avec votre ton de marque.' },
  { Icon: GraduationCap,  title: 'Particuliers',             desc: 'Salarié, demandeur d’emploi ou en reconversion : maîtrisez les outils d’IA attendus par les employeurs.' },
]

/** Déroulé de l'accompagnement. */
const METHODE = [
  { n: '01', title: 'Échange et audit gratuit', desc: 'Un conseiller fait le point avec vous sur vos besoins et repère où l’IA peut vous faire gagner du temps.' },
  { n: '02', title: 'Programme sur mesure',     desc: 'Nous construisons un parcours adapté à vos métiers, à vos outils et à votre niveau.' },
  { n: '03', title: 'Formation pratique',       desc: 'En présentiel ou à distance, sur vos vrais cas de travail, pour appliquer dès le lendemain.' },
  { n: '04', title: 'Suivi et bilan',           desc: 'Évaluation des acquis, bilan de fin de formation et documents pour votre financement.' },
]

type Faq = { q: string; a: string }

const FAQ_COMMUNES: Faq[] = [
  { q: 'Faut-il des connaissances techniques pour suivre une formation ?',
    a: 'Non. Nos formations partent de votre niveau et de votre quotidien. Nous utilisons des exemples concrets, sans jargon technique.' },
  { q: 'Les formations ont-elles lieu en présentiel ou à distance ?',
    a: 'Les deux sont possibles : dans nos locaux, dans votre entreprise ou en classe virtuelle, selon vos contraintes.' },
  { q: 'MIA Académie est-elle certifiée ?',
    a: 'Oui, MIA Académie est un organisme de formation certifié Qualiopi, ce qui permet la prise en charge de nos formations par les financeurs.' },
  { q: 'Sous combien de temps suis-je recontacté ?',
    a: 'Après votre demande, un conseiller vous recontacte sous 24 h ouvrées. Vous recevez aussi un email de confirmation.' },
]

const FAQ: Record<LandingSpace, Faq[]> = {
  accueil: [
    { q: 'À qui s’adressent vos formations ?',
      a: 'Aux entreprises qui veulent former leurs équipes, et aux particuliers (salariés, demandeurs d’emploi, personnes en reconversion) qui veulent se former à titre individuel.' },
    { q: 'Comment se passe l’audit gratuit ?',
      a: 'Vous réservez un créneau, un conseiller échange avec vous sur votre activité et vos besoins, puis vous propose un parcours adapté. C’est gratuit et sans engagement.' },
    { q: 'Comment financer ma formation ?',
      a: 'Les entreprises peuvent mobiliser leur OPCO ou leur plan de développement des compétences. Les particuliers peuvent passer par France Travail (AIF), leur employeur, ou payer en 3 fois.' },
    ...FAQ_COMMUNES,
  ],
  particuliers: [
    { q: 'Comment financer ma formation ?',
      a: 'Selon votre situation : France Travail (AIF) pour les demandeurs d’emploi, votre employeur via le plan de formation, ou l’autofinancement avec paiement en 3 fois.' },
    { q: 'Comment m’inscrire ?',
      a: 'Créez votre compte ou prenez rendez-vous avec un conseiller : il vous aide à choisir la formation et à monter votre dossier de financement.' },
    ...FAQ_COMMUNES,
  ],
  entreprises: [
    { q: 'Comment se passe l’audit gratuit ?',
      a: 'Vous réservez un créneau, un conseiller échange avec vous sur votre activité et repère les tâches où l’IA fera gagner du temps à vos équipes. C’est gratuit et sans engagement.' },
    { q: 'Peut-on adapter la formation à nos outils et à nos métiers ?',
      a: 'Oui, c’est le principe : le programme est construit à partir de vos enjeux, de vos outils et de vrais cas de travail de vos collaborateurs.' },
    { q: 'La formation peut-elle être prise en charge par notre OPCO ?',
      a: 'Une prise en charge est possible selon votre branche. Nous vous aidons dans les démarches et fournissons les documents nécessaires.' },
    ...FAQ_COMMUNES,
  ],
}

const SPACE_CARDS = [
  {
    href: '/particuliers',
    label: 'Particuliers',
    title: 'Je me forme',
    desc: 'Salarié, demandeur d’emploi ou en reconversion : trouvez la formation qui vous correspond.',
    cta: 'Espace Particuliers',
    Icon: User,
  },
  {
    href: '/entreprises',
    label: 'Entreprises',
    title: 'Je forme mes équipes',
    desc: 'Formations sur mesure pour vos collaborateurs, en présentiel ou à distance.',
    cta: 'Espace Entreprises',
    Icon: Building2,
  },
] as const

function SectionLabel({ children }: { children: React.ReactNode }) {
  return <span className="section-label">{children}</span>
}

// ─── Main component ───────────────────────────────────────────────────────────
export default function LandingPage({
  formations,
  space = 'accueil',
}: {
  formations: LandingFormation[]
  categories?: LandingCategory[]
  space?: LandingSpace
}) {
  const hero = HERO[space]
  const rafRef   = useRef<((time: number) => void) | null>(null)
  const lenisRef = useRef<Lenis | null>(null)
  const [menuOpen, setMenuOpen] = useState(false)

  useLayoutEffect(() => {
    const lenis = new Lenis({ autoRaf: false, lerp: 0.1 })
    lenisRef.current = lenis
    const rafFn = (time: number) => lenis.raf(time * 1000)
    rafRef.current = rafFn
    lenis.on('scroll', (e: { scroll: number }) => {
      ScrollTrigger.update()
      const nav = document.getElementById('site-nav')
      if (nav) nav.classList.toggle('nav--visible', e.scroll > 80)
    })
    gsap.ticker.add(rafFn)
    gsap.ticker.lagSmoothing(0)

    const ctx = gsap.context(() => {
      const isBackNav = window.scrollY > 50

      // Écran de chargement : seulement à la première visite de la session
      const loader = document.getElementById('mia-loader')
      let introDelay = 0
      let firstVisit = false
      try { firstVisit = !sessionStorage.getItem('mia-visited'); sessionStorage.setItem('mia-visited', '1') } catch { /* navigation privée */ }
      if (loader && firstVisit && !isBackNav && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        introDelay = 2.3
        const num = document.getElementById('mia-loader-num')
        const counter = { v: 0 }
        lenis.stop()
        gsap.timeline({ defaults: { ease: 'expo.inOut' }, onComplete: () => { loader.classList.add('is-done'); lenis.start(); ScrollTrigger.refresh() } })
          .to('.loader-ring circle', { strokeDashoffset: 0, duration: 1.7, ease: 'power2.inOut' }, 0)
          .from('.loader-logo', { scale: 0.3, rotate: -140, opacity: 0, duration: 1.3, ease: 'expo.out' }, 0.1)
          .from('.loader-tag > *', { opacity: 0, y: 14, stagger: 0.08, duration: 0.8, ease: 'power3.out' }, 0.35)
          .to(counter, { v: 100, duration: 1.8, ease: 'power2.inOut', onUpdate: () => { if (num) num.textContent = String(Math.round(counter.v)) } }, 0)
          .to('.loader-center, .loader-count', { opacity: 0, y: -30, duration: 0.55, ease: 'power2.in' }, 1.9)
          .to('.loader-panel--l', { xPercent: -101, duration: 1.3 }, 2.2)
          .to('.loader-panel--r', { xPercent: 101, duration: 1.3 }, 2.2)
      } else {
        loader?.classList.add('is-done')
      }

      if (!isBackNav) {
        const show = { opacity: 1, y: 0 }
        gsap.timeline({ delay: introDelay, defaults: { ease: 'power3.out', duration: 0.7 } })
          .fromTo('#hero-badge',     { y: 18, opacity: 0, scale: 0.8 }, { ...show, scale: 1, duration: 0.6, ease: 'back.out(2)' })
          .fromTo('.hero-word',
            { y: 110, opacity: 0, rotateX: -80, filter: 'blur(12px)' },
            { ...show, rotateX: 0, filter: 'blur(0px)', stagger: 0.09, duration: 1.1, ease: 'expo.out' }, '-=0.3')
          .fromTo('#hero-sub',       { y: 30, opacity: 0, filter: 'blur(6px)' }, { ...show, filter: 'blur(0px)', duration: 0.8 }, '-=0.6')
          .fromTo('#hero-ctas > *', { y: 50, opacity: 0, scale: 0.92 }, { ...show, scale: 1, stagger: 0.12, duration: 0.8, ease: 'back.out(1.6)' }, '<0.15')
      } else {
        // Back-navigation: hero already scrolled past — reveal everything immediately
        gsap.set('#hero-badge, .hero-word, #hero-sub, #hero-ctas > *', { opacity: 1, y: 0 })
      }

      ScrollTrigger.batch('.f-card', {
        start: 'top 88%', once: true, interval: 0.08,
        onEnter: (els) => gsap.fromTo(els,
          { opacity: 0, y: 40 },
          { opacity: 1, y: 0, stagger: 0.08, duration: 0.7, ease: 'power3.out' },
        ),
      })

      document.querySelectorAll<HTMLElement>('.pillar-row').forEach((el, i) => {
        gsap.fromTo(el,
          { opacity: 0, x: -80 },
          { opacity: 1, x: 0, duration: 1, ease: 'expo.out',
            scrollTrigger: { trigger: el, start: 'top 85%', once: true, refreshPriority: -i } },
        )
      })


      document.querySelectorAll<HTMLElement>('.reveal-up').forEach((el, i) => {
        gsap.fromTo(el,
          { opacity: 0, y: 70, filter: 'blur(6px)' },
          { opacity: 1, y: 0, filter: 'blur(0px)', duration: 1, ease: 'expo.out',
            scrollTrigger: { trigger: el, start: 'top 86%', once: true, refreshPriority: -i } },
        )
      })

      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches

      // Barre de progression de lecture
      gsap.fromTo('#scroll-progress', { scaleX: 0 }, {
        scaleX: 1, ease: 'none',
        scrollTrigger: { start: 0, end: 'max', scrub: 0.3 },
      })

      // Hero : léger parallaxe en sortie d'écran
      if (!reduce) {
        gsap.to('#hero-inner', {
          y: 120, opacity: 0.2, ease: 'none',
          scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true },
        })
      }

      // Étiquettes et titres de section : apparition en glissé + révélation
      document.querySelectorAll<HTMLElement>('section:not(#hero) .section-label, section:not(#hero) h2').forEach((el) => {
        if (el.closest('.reveal-up')) {
          el.style.opacity = '1'
          return
        }
        const isLabel = el.classList.contains('section-label')
        if (!isLabel && !reduce) {
          // Découpe le titre en mots, chaque mot monte depuis un masque
          const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
          const texts: Text[] = []
          while (walker.nextNode()) texts.push(walker.currentNode as Text)
          texts.forEach((t) => {
            const frag = document.createDocumentFragment()
            t.data.split(/(\s+)/).forEach((part) => {
              if (!part) return
              if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return }
              const wrap = document.createElement('span')
              wrap.className = 'w-wrap'
              const w = document.createElement('span')
              w.className = 'w'
              w.textContent = part
              wrap.appendChild(w)
              frag.appendChild(wrap)
            })
            t.parentNode?.replaceChild(frag, t)
          })
          gsap.set(el, { opacity: 1 })
          gsap.fromTo(el.querySelectorAll('.w'),
            { yPercent: 115, rotate: 6 },
            { yPercent: 0, rotate: 0, duration: 1, ease: 'expo.out', stagger: 0.06,
              scrollTrigger: { trigger: el, start: 'top 88%', once: true } },
          )
          return
        }
        gsap.fromTo(el,
          isLabel ? { opacity: 0, x: -24 } : { opacity: 0, y: 50, clipPath: 'inset(0 0 100% 0)' },
          isLabel
            ? { opacity: 1, x: 0, duration: 0.6, ease: 'power3.out',
                scrollTrigger: { trigger: el, start: 'top 88%', once: true },
                onComplete: () => el.classList.add('is-in') }
            : { opacity: 1, y: 0, clipPath: 'inset(0 0 0% 0)', duration: 0.9, ease: 'power4.out',
                scrollTrigger: { trigger: el, start: 'top 88%', once: true } },
        )
      })

      // Grilles de cartes : cascade
      document.querySelectorAll<HTMLElement>('.stagger-grid').forEach((grid) => {
        const items = grid.querySelectorAll<HTMLElement>(':scope > .stagger-item')
        gsap.fromTo(items,
          { opacity: 0, y: 90, scale: 0.88, rotateX: 18, filter: 'blur(8px)' },
          { opacity: 1, y: 0, scale: 1, rotateX: 0, filter: 'blur(0px)', duration: 1.1, ease: 'expo.out', stagger: 0.12, transformPerspective: 900,
            scrollTrigger: { trigger: grid, start: 'top 85%', once: true } },
        )
      })

      // Méthode : la ligne se remplit au défilement
      gsap.fromTo('.methode-line-fill', { scaleX: 0 }, {
        scaleX: 1, ease: 'none',
        scrollTrigger: { trigger: '#methode', start: 'top 70%', end: 'center 45%', scrub: 0.6 },
      })

      // Chiffres fantômes des piliers : glissent depuis la gauche
      gsap.utils.toArray<HTMLElement>('.pillar-row .ghost-n').forEach((el) => {
        gsap.fromTo(el, { x: -40, opacity: 0 }, {
          x: 0, opacity: 1, duration: 0.9, ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 85%', once: true },
        })
      })

      // Cartes inclinables (effet 3D au survol, ordinateur uniquement)
      if (!reduce && window.matchMedia('(hover: hover)').matches) {
        document.querySelectorAll<HTMLElement>('.tilt-card').forEach((card) => {
          const onMove = (e: PointerEvent) => {
            const r = card.getBoundingClientRect()
            const px = (e.clientX - r.left) / r.width - 0.5
            const py = (e.clientY - r.top) / r.height - 0.5
            card.style.setProperty('--mx', `${(px + 0.5) * 100}%`)
            card.style.setProperty('--my', `${(py + 0.5) * 100}%`)
            gsap.to(card, { rotateY: px * 8, rotateX: -py * 8, y: -4, duration: 0.4, ease: 'power2.out', transformPerspective: 800 })
          }
          const onLeave = () => gsap.to(card, { rotateY: 0, rotateX: 0, y: 0, duration: 0.6, ease: 'power3.out' })
          card.addEventListener('pointermove', onMove)
          card.addEventListener('pointerleave', onLeave)
        })
      }

      if (!reduce) {
        // Section Méthode : s'ouvre comme un rideau arrondi
        gsap.fromTo('#methode',
          { clipPath: 'inset(8% 4% 8% 4% round 40px)' },
          { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none',
            scrollTrigger: { trigger: '#methode', start: 'top 95%', end: 'top 25%', scrub: 0.5 } },
        )

        // Étapes de la méthode : s'allument une à une avec la ligne
        gsap.utils.toArray<HTMLElement>('.methode-step').forEach((step, i, all) => {
          ScrollTrigger.create({
            trigger: '#methode',
            start: () => `top+=${(i / all.length) * 260} 60%`,
            onEnter: () => step.classList.add('is-active'),
            onLeaveBack: () => step.classList.remove('is-active'),
          })
        })

        // Paragraphes d'introduction des sections
        gsap.utils.toArray<HTMLElement>('section:not(#hero) h2 + p').forEach((p) => {
          if (p.closest('.reveal-up')) return
          gsap.fromTo(p, { opacity: 0, y: 30 }, {
            opacity: 1, y: 0, duration: 0.9, ease: 'power3.out', delay: 0.2,
            scrollTrigger: { trigger: p, start: 'top 90%', once: true },
          })
        })

        // Pied de page : colonnes en cascade
        gsap.fromTo('#footer .footer-grid > *', { opacity: 0, y: 40 }, {
          opacity: 1, y: 0, duration: 0.9, ease: 'expo.out', stagger: 0.1,
          scrollTrigger: { trigger: '#footer', start: 'top 90%', once: true },
        })

        // Halos de l'en-tête qui suivent la souris
        const hero = document.getElementById('hero')
        const spot = document.getElementById('hero-spot')
        if (hero && spot && window.matchMedia('(hover: hover)').matches) {
          const xTo = gsap.quickTo(spot, 'x', { duration: 0.8, ease: 'power3.out' })
          const yTo = gsap.quickTo(spot, 'y', { duration: 0.8, ease: 'power3.out' })
          hero.addEventListener('pointermove', (e) => {
            const r = hero.getBoundingClientRect()
            xTo(e.clientX - r.left - 300)
            yTo(e.clientY - r.top - 300)
          })
        }

        // Boutons magnétiques : attirés par la souris
        if (window.matchMedia('(hover: hover)').matches) {
          document.querySelectorAll<HTMLElement>('.magnetic').forEach((btn) => {
            const xTo = gsap.quickTo(btn, 'x', { duration: 0.5, ease: 'elastic.out(1, 0.4)' })
            const yTo = gsap.quickTo(btn, 'y', { duration: 0.5, ease: 'elastic.out(1, 0.4)' })
            btn.addEventListener('pointermove', (e) => {
              const r = btn.getBoundingClientRect()
              xTo((e.clientX - r.left - r.width / 2) * 0.35)
              yTo((e.clientY - r.top - r.height / 2) * 0.45)
            })
            btn.addEventListener('pointerleave', () => { xTo(0); yTo(0) })
          })
        }
      }

      // ─── Effets inspirés de SF Conduite ─────────────────────────────

      // Phrase dont les mots s'allument au défilement
      document.querySelectorAll<HTMLElement>('.scrub-words').forEach((el) => {
        if (!el.dataset.split) {
          const words = (el.textContent ?? '').trim().split(/\s+/)
          el.textContent = ''
          words.forEach((w, i) => {
            const span = document.createElement('span')
            span.className = 'sw'
            span.textContent = w
            el.appendChild(span)
            if (i < words.length - 1) el.appendChild(document.createTextNode(' '))
          })
          el.dataset.split = '1'
        }
        gsap.to(el.querySelectorAll('.sw'), {
          opacity: 1, stagger: 0.1, ease: 'none',
          scrollTrigger: { trigger: el, start: 'top 80%', end: 'bottom 45%', scrub: true },
        })
      })

      // Bandeau incliné : se redresse au défilement, accélère avec la vitesse
      const tickerTrack = document.querySelector<HTMLElement>('.ticker-track')
      if (tickerTrack && !reduce) {
        const dist = tickerTrack.scrollWidth / 2
        const tickerTween = gsap.fromTo(tickerTrack, { x: 0 }, { x: -dist, duration: dist / 60, ease: 'none', repeat: -1 })
        gsap.fromTo('.ticker', { rotate: -3, scale: 1.05 }, {
          rotate: 0, scale: 1, ease: 'none',
          scrollTrigger: { trigger: '.ticker', start: 'top bottom', end: 'bottom top', scrub: true },
        })
        lenis.on('scroll', (e: { velocity: number }) => {
          const v = Math.min(Math.abs(e.velocity) / 8, 4)
          gsap.to(tickerTween, { timeScale: 1 + v, duration: 0.2, overwrite: true,
            onComplete: () => { gsap.to(tickerTween, { timeScale: 1, duration: 1.2 }) } })
        })
      }

      // Bouton flottant : apparaît après l'en-tête
      gsap.set('.fab', { y: '160%' })
      ScrollTrigger.create({
        trigger: '#hero', start: 'bottom 60%',
        onEnter: () => gsap.to('.fab', { y: 0, duration: 0.8, ease: 'expo.out' }),
        onLeaveBack: () => gsap.to('.fab', { y: '160%', duration: 0.6, ease: 'expo.in' }),
      })

      // Grand nom dans le pied de page
      gsap.fromTo('.footer-big', { yPercent: 60, opacity: 0 }, {
        yPercent: 0, opacity: 1, ease: 'none',
        scrollTrigger: { trigger: '#footer', start: 'top 85%', end: 'bottom bottom', scrub: true },
      })

      // FAQ : ouverture / fermeture en douceur
      document.querySelectorAll<HTMLDetailsElement>('.faq-item').forEach((item) => {
        const summary = item.querySelector('summary')
        const answer = item.querySelector<HTMLElement>('.faq-a')
        if (!summary || !answer) return
        summary.addEventListener('click', (e) => {
          e.preventDefault()
          if (item.open) {
            gsap.to(answer, { height: 0, opacity: 0, paddingBottom: 0, duration: 0.5, ease: 'expo.inOut',
              onComplete: () => { item.open = false; gsap.set(answer, { clearProps: 'height,opacity,paddingBottom' }) } })
          } else {
            item.open = true
            gsap.fromTo(answer, { height: 0, opacity: 0, paddingBottom: 0 }, { height: 'auto', opacity: 1, paddingBottom: 22, duration: 0.6, ease: 'expo.out',
              onComplete: () => { gsap.set(answer, { clearProps: 'height,paddingBottom' }); ScrollTrigger.refresh() } })
          }
        })
      })

      const mm = gsap.matchMedia()

      // Ordinateur : défilement horizontal des métiers, curseur personnalisé
      mm.add('(min-width: 1024px) and (hover: hover)', () => {
        const track = document.querySelector<HTMLElement>('.metiers-track')
        const sec = document.getElementById('metiers')
        if (track && sec && !reduce) {
          const dist = () => Math.max(0, track.scrollWidth - (window.innerWidth - track.getBoundingClientRect().left) + 48)
          gsap.to(track, {
            x: () => -dist(), ease: 'none',
            scrollTrigger: { trigger: sec, start: 'top top', end: () => '+=' + dist(), pin: true, scrub: 1, invalidateOnRefresh: true, anticipatePin: 1 },
          })
          gsap.fromTo('.metiers-progress span', { scaleX: 0 }, {
            scaleX: 1, ease: 'none',
            scrollTrigger: { trigger: sec, start: 'top top', end: () => '+=' + dist(), scrub: true, invalidateOnRefresh: true },
          })
        }

        const cursor = document.querySelector<HTMLElement>('.cursor')
        const dot = document.querySelector<HTMLElement>('.cursor-dot')
        const ring = document.querySelector<HTMLElement>('.cursor-ring')
        const label = document.querySelector<HTMLElement>('.cursor-label')
        if (cursor && dot && ring && label) {
          document.documentElement.classList.add('has-cursor')
          gsap.set([dot, ring], { xPercent: -50, yPercent: -50 })
          const dx = gsap.quickTo(dot, 'x', { duration: 0.1 }), dy = gsap.quickTo(dot, 'y', { duration: 0.1 })
          const rx = gsap.quickTo(ring, 'x', { duration: 0.5, ease: 'power3' }), ry = gsap.quickTo(ring, 'y', { duration: 0.5, ease: 'power3' })
          const onMove = (e: PointerEvent) => {
            dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY)
            cursor.classList.add('is-on')
            const t = e.target as HTMLElement
            const lab = t.closest<HTMLElement>('[data-cursor]')
            if (lab) { label.textContent = lab.dataset.cursor ?? ''; cursor.classList.add('is-label'); cursor.classList.remove('is-hover'); return }
            cursor.classList.remove('is-label')
            cursor.classList.toggle('is-hover', !!t.closest('a, button, input, select, textarea, label, summary'))
          }
          const onLeave = () => cursor.classList.remove('is-on')
          window.addEventListener('pointermove', onMove)
          document.addEventListener('pointerleave', onLeave)
          return () => {
            window.removeEventListener('pointermove', onMove)
            document.removeEventListener('pointerleave', onLeave)
            document.documentElement.classList.remove('has-cursor')
          }
        }
      })

      gsap.fromTo('#cta-inner',
        { y: 40, scale: 0.97 },
        { y: 0, scale: 1, duration: 0.9, ease: 'power3.out',
          scrollTrigger: { trigger: '#cta', start: 'top 85%', once: true } },
      )
    })

    return () => {
      if (rafRef.current) gsap.ticker.remove(rafRef.current)
      lenis.destroy()
      ctx.revert()
    }
  }, [])

  const methodeSection = (
    <section id="methode" className="relative py-28" style={{ background: 'var(--mia-near-black)', color: '#fff' }}>
      <div className="mx-auto max-w-[1200px] px-8">
        <span className="section-label" style={{ color: '#a78bfa' }}>Notre méthode</span>
        <h2 className="font-heading leading-[1.1] tracking-[-0.025em] mb-14 max-w-[640px]"
            style={{ fontSize: 'clamp(28px, 3.5vw, 48px)', color: '#fff', fontWeight: 400 }}>
          Un accompagnement en 4 étapes
        </h2>
        <div className="relative">
        <div className="methode-line" aria-hidden="true"><span className="methode-line-fill" /></div>
        <div className="stagger-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {METHODE.map((m) => (
            <div key={m.n} className="stagger-item methode-step rounded-[20px] p-7">
              <span className="methode-dot" aria-hidden="true" />
              <div className="ghost-n ghost-n--light mb-4">{m.n}</div>
              <p className="text-[18px] font-semibold tracking-[-0.02em] mb-2">{m.title}</p>
              <p className="text-[14px] leading-[1.7]" style={{ color: 'rgba(255,255,255,0.6)' }}>{m.desc}</p>
            </div>
          ))}
        </div>
        </div>
        <div className="mt-12 flex flex-col sm:flex-row sm:items-center gap-4">
          <Link href={PLANIFIER_HREF}
                className="magnetic inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-[32px] text-[15px] font-semibold"
                style={{ background: '#fff', color: 'var(--mia-near-black)' }}>
            {space === 'particuliers' ? 'Parler à un conseiller' : 'Réserver mon audit gratuit'} <ArrowRight className="w-4 h-4" />
          </Link>
          <span className="text-[14px]" style={{ color: 'rgba(255,255,255,0.55)' }}>
            Gratuit et sans engagement. Réponse sous 24 h ouvrées.
          </span>
        </div>
      </div>
    </section>
  )

  return (
    <div className="relative overflow-x-clip" style={{ background: 'var(--surface)', color: 'var(--text-body)' }}>

      {/* ══ NAV — transparent over hero, white glass slides in on scroll ════ */}
      {/* Écran de chargement (première visite) */}
      <div id="mia-loader" className="loader" aria-hidden="true">
        <div className="loader-panel loader-panel--l" />
        <div className="loader-panel loader-panel--r" />
        <div className="loader-center">
          <div className="loader-mark">
            <svg className="loader-ring" viewBox="0 0 120 120"><circle cx="60" cy="60" r="56" /></svg>
            <Image src={logoLightSrc} alt="" width={64} height={64} className="loader-logo object-contain" />
          </div>
          <p className="loader-tag"><span>Formation</span><i /><span>Intelligence artificielle</span></p>
        </div>
        <div className="loader-count"><span id="mia-loader-num">0</span><small>%</small></div>
      </div>
      {/* Masque l'écran de chargement avant affichage si la page a déjà été vue */}
      <script
        dangerouslySetInnerHTML={{ __html: "try{if(sessionStorage.getItem('mia-visited')||matchMedia('(prefers-reduced-motion: reduce)').matches)document.getElementById('mia-loader').classList.add('is-done')}catch(e){}" }}
      />

      {/* Curseur personnalisé (ordinateur) */}
      <div className="cursor" aria-hidden="true">
        <div className="cursor-dot" />
        <div className="cursor-ring"><span className="cursor-label" /></div>
      </div>

      <div id="scroll-progress" aria-hidden="true" />
      <nav id="site-nav" className="nav-glass">
        <div className="nav-bg" aria-hidden="true" />
        <div className="nav-content mx-auto max-w-[1200px] px-8 py-5 grid items-center">

          {/* Logo — light version shown over dark hero, dark on scroll */}
          <Link href="/" className="shrink-0 justify-self-start">
            <div className="logo-wrap" style={{ width: 140, height: 36, position: 'relative' }}>
              <Image src={logoLightSrc} alt="MIA Académie" fill sizes="140px"
                     className="object-contain logo-light" priority />
              <Image src={logoLightSrc} alt="" fill sizes="140px"
                     className="object-contain logo-dark" aria-hidden />
            </div>
          </Link>

          <div className="hidden lg:flex items-center">
            <MenuDropdowns linkClassName="nav-link" />
          </div>

          {/* Col 3 — CTA on desktop, hamburger on mobile (single grid cell) */}
          <div className="flex items-center gap-2 justify-self-end">
            <Link href="/login"
                  className="nav-link hidden lg:inline-flex items-center text-[14px] font-medium px-3 py-2.5">
              Mon espace
            </Link>
            <Link href={PLANIFIER_HREF}
                  className="nav-btn-primary hidden lg:inline-flex items-center gap-2 text-[14px] font-semibold px-5 py-2.5 rounded-[32px] hover:-translate-y-px transition-transform">
              Prendre rendez-vous <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <button
              type="button"
              className="lg:hidden nav-hamburger p-2 rounded-lg"
              onClick={() => setMenuOpen(o => !o)}
              aria-label={menuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
              aria-expanded={menuOpen}
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
      </nav>

      {/* ── Mobile side-menu ────────────────────────────────────────────── */}
      {/* Dim overlay */}
      <div
        className={`nav-side-overlay${menuOpen ? ' open' : ''}`}
        onClick={() => setMenuOpen(false)}
        aria-hidden="true"
      />
      {/* Slide-in panel */}
      <div
        className={`nav-side-panel${menuOpen ? ' open' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label="Menu de navigation"
      >
        <div className="nav-side-header">
          <Image src={logoSrc} alt="MIA Académie" width={140} height={36} className="h-8 w-auto object-contain" />
          <button type="button" className="nav-side-close" onClick={() => setMenuOpen(false)} aria-label="Fermer">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="nav-side-switch"><SpaceSwitch space={space === 'accueil' ? undefined : space} onNavigate={() => setMenuOpen(false)} /></div>
        <nav className="nav-side-links">
          <MenuAccordion onNavigate={() => setMenuOpen(false)} />
        </nav>
        <div className="nav-side-cta-wrap flex flex-col gap-3">
          <Link href={PLANIFIER_HREF} className="nav-side-cta" onClick={() => setMenuOpen(false)}>
            Prendre rendez-vous <ArrowRight className="w-4 h-4" />
          </Link>
          <Link href="/login" className="nav-side-cta nav-side-cta--ghost" onClick={() => setMenuOpen(false)}>
            Mon espace
          </Link>
        </div>
      </div>

      {/* ══ HERO — dark centered, full-width ════════════════════════════════ */}
      <section id="hero"
               className="relative overflow-hidden text-center px-6 sm:px-8 pt-32 sm:pt-44 pb-16 sm:pb-28"
               style={{ background: 'var(--mia-near-black)', color: '#fff' }}>
        {/* Purple radial glow — top center */}
        <div className="absolute pointer-events-none hero-glow-a"
             style={{
               top: -240, left: '50%', transform: 'translateX(-50%)',
               width: 900, height: 780,
               background: 'radial-gradient(ellipse at 50% 20%, rgba(107,43,217,0.6) 0%, rgba(107,43,217,0.18) 45%, transparent 70%)',
             }} />
        {/* Warm glow — bottom right */}
        <div className="absolute pointer-events-none hero-glow-b"
             style={{
               bottom: -100, right: -60,
               width: 340, height: 340,
               background: 'radial-gradient(ellipse at center, rgba(255,119,89,0.22) 0%, transparent 70%)',
             }} />

        <div id="hero-spot" className="hero-spot" aria-hidden="true" />
        <div className="hero-particles" aria-hidden="true">
          {Array.from({ length: 18 }).map((_, i) => <span key={i} style={{ '--i': i } as React.CSSProperties} />)}
        </div>
        <div className="hero-orb hero-orb--1" aria-hidden="true" />
        <div className="hero-orb hero-orb--2" aria-hidden="true" />
        <div className="hero-grid" aria-hidden="true" />

        <div id="hero-inner" className="relative mx-auto max-w-[820px]">
          {/* Badge */}
          <div id="hero-badge" className="inline-flex items-center gap-2 px-1.5 py-1.5 rounded-full mb-8"
               style={{ border: '1px solid rgba(255,255,255,0.14)', background: 'rgba(255,255,255,0.06)' }}>
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold text-white"
                  style={{ background: 'var(--mia-purple)' }}>
              {space === 'entreprises' ? 'ENTREPRISES' : space === 'particuliers' ? 'PARTICULIERS' : 'EXPERT'}
            </span>
            <span className="text-[13px] pr-1.5" style={{ color: 'rgba(255,255,255,0.65)' }}>
              <span className="sm:hidden">{hero.badgeShort}</span>
              <span className="hidden sm:inline">{hero.badge}</span>
            </span>
          </div>

          {/* H1 */}
          <h1 className="font-heading leading-[1.06] tracking-[-0.03em] mb-6"
              style={{ fontSize: 'clamp(44px, 6.5vw, 92px)', fontWeight: 400 }}>
            {hero.line1.map((w, i) => (
              <span key={`l1-${i}`} className="hero-word-wrap">
                <span className="hero-word text-white">{w}{i < hero.line1.length - 1 ? '\u00a0' : ''}</span>
              </span>
            ))}
            <br />
            {hero.line2.map((w, i) => (
              <span key={`l2-${i}`} className="hero-word-wrap">
                <span className="hero-word hero-gradient">
                  {w}{i < hero.line2.length - 1 ? '\u00a0' : ''}
                </span>
              </span>
            ))}
          </h1>

          {/* Subtitle */}
          <p id="hero-sub"
             className="text-[17px] leading-[1.75] mb-10 mx-auto max-w-[520px]"
             style={{ color: 'rgba(255,255,255,0.55)' }}>
            {hero.sub}
          </p>

          {/* Accueil : choix de l'espace — Particuliers : liste d'attente — Entreprises : devis */}
          <div id="hero-ctas" className="mb-16">
            {space === 'accueil' && (
              <div id="espaces" className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-left max-w-[720px] mx-auto">
                {SPACE_CARDS.map(({ href, label, title, desc, cta, Icon }) => (
                  <Link key={href} href={href} className="space-card tilt-card group" data-cursor="Entrer">
                    <span className="space-card-icon"><Icon className="w-5 h-5" /></span>
                    <span className="space-card-label">{label}</span>
                    <span className="space-card-title">{title}</span>
                    <span className="space-card-desc">{desc}</span>
                    <span className="space-card-cta">
                      {cta} <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                    </span>
                  </Link>
                ))}
                <p className="sm:col-span-2 text-center text-[14px] mt-2" style={{ color: 'rgba(255,255,255,0.55)' }}>
                  Vous ne savez pas par où commencer ?{' '}
                  <Link href={PLANIFIER_HREF} className="font-semibold underline underline-offset-4" style={{ color: '#fff' }}>
                    Prenez rendez-vous avec un conseiller
                  </Link>
                </p>
              </div>
            )}
            {space === 'particuliers' && <WaitlistForm />}
            {space === 'entreprises' && (
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                <Link href="/demande-formation"
                      className="magnetic inline-flex items-center gap-2 px-7 py-3.5 rounded-[32px] text-[15px] font-semibold text-white"
                      style={{ background: 'var(--mia-purple)' }}>
                  Demander un devis <ArrowRight className="w-4 h-4" />
                </Link>
                <Link href="/planifier"
                      className="inline-flex items-center gap-2 px-7 py-3.5 rounded-[32px] text-[15px] font-semibold transition-transform hover:-translate-y-px"
                      style={{ color: '#fff', border: '1px solid rgba(255,255,255,0.25)' }}>
                  Planifier un échange
                </Link>
              </div>
            )}
          </div>

        </div>
      </section>

      {/* ══ BANDEAU DE CONFIANCE ══════════════════════════════════════════════ */}
      <section aria-label="Nos engagements" className="trust-strip">
        <div className="marquee py-6">
          <div className="marquee-track">
            {[0, 1].map((dup) => (
              <div key={dup} className="marquee-group" aria-hidden={dup === 1}>
                {TRUST_ITEMS.map((t) => (
                  <span key={t} className="inline-flex items-center gap-2 text-[14px] font-medium whitespace-nowrap" style={{ color: 'var(--text-strong)' }}>
                    <CheckCircle2 className="w-4 h-4 shrink-0" style={{ color: 'var(--text-accent)' }} />
                    {t}
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══ PHRASE QUI S'ALLUME AU DÉFILEMENT ═════════════════════════════════ */}
      <section className="statement py-28 sm:py-36">
        <div className="mx-auto max-w-[1100px] px-8">
          <p className="scrub-words font-heading">
            {space === 'particuliers'
              ? 'Chez MIA Académie, on ne vous apprend pas en théorie. On vous accompagne pas à pas, avec des formateurs du terrain, jusqu’à votre nouveau projet professionnel.'
              : 'Chez MIA Académie, on ne vous apprend pas l’IA en théorie. On forme vos équipes sur leurs vrais dossiers, pour qu’elles gagnent du temps dès le lendemain.'}
          </p>
        </div>
      </section>

      {/* ══ OFFRE ENTREPRISES ═════════════════════════════════════════════════ */}
      {space !== 'particuliers' && (
        <section id="offre" className="relative py-28">
          <div className="mx-auto max-w-[1200px] px-8">
            <SectionLabel>Notre offre entreprises</SectionLabel>
            <h2 className="font-heading leading-[1.1] tracking-[-0.025em] mb-6 max-w-[640px]"
                style={{ fontSize: 'clamp(28px, 3.5vw, 48px)', color: 'var(--text-strong)', fontWeight: 400 }}>
              Des formations pensées pour vos équipes
            </h2>
            <p className="text-[15px] leading-[1.82] mb-14 max-w-[620px]" style={{ color: 'var(--text-muted)' }}>
              Montée en compétences d’un service, intégration de nouveaux collaborateurs ou
              accompagnement d’un projet de transformation : nous construisons avec vous la formation adaptée.
            </p>
            <div className="stagger-grid grid grid-cols-1 md:grid-cols-3 gap-5">
              {ENTREPRISE_OFFRE.map((o, i) => {
                const Icon = ENTREPRISE_OFFRE_ICONS[i]
                return (
                <div key={o.n} className="stagger-item tilt-card anim-card rounded-[20px] p-8"
                     style={{ background: 'var(--surface-card)', border: '1px solid var(--border-default)' }}>
                  <span className="icon-tile mb-5"><Icon className="w-5 h-5" /></span>
                  <p className="text-[19px] font-semibold tracking-[-0.02em] mb-3" style={{ color: 'var(--text-strong)' }}>{o.title}</p>
                  <p className="text-[14px] leading-[1.75]" style={{ color: 'var(--text-muted)' }}>{o.desc}</p>
                </div>
                )
              })}
            </div>
            <div className="mt-10 flex flex-wrap gap-3">
              <Link href={PLANIFIER_HREF}
                    className="magnetic inline-flex items-center gap-2.5 px-6 py-3 rounded-[32px] text-white text-[14px] font-semibold"
                    style={{ background: 'var(--mia-purple)' }}>
                <span className="btn-shine" aria-hidden="true" />Réserver mon audit gratuit <ArrowRight className="w-4 h-4" />
              </Link>
              {space === 'entreprises' ? (
                <Link href={DEVIS_HREF}
                      className="inline-flex items-center gap-2.5 px-6 py-3 rounded-[32px] text-[14px] font-semibold transition-all hover:-translate-y-px"
                      style={{ color: 'var(--text-strong)', border: '1.5px solid var(--border-default)' }}>
                  Demander un devis
                </Link>
              ) : (
                <Link href="/entreprises"
                      className="inline-flex items-center gap-2.5 px-6 py-3 rounded-[32px] text-[14px] font-semibold transition-all hover:-translate-y-px"
                      style={{ color: 'var(--text-strong)', border: '1.5px solid var(--border-default)' }}>
                  Découvrir l’espace Entreprises
                </Link>
              )}
            </div>
          </div>
        </section>
      )}

      {/* ══ FORMATIONS PAR MÉTIER ═════════════════════════════════════════════ */}
      {space !== 'particuliers' && (
        <section id="metiers" className="relative py-28" style={{ background: 'var(--surface-muted)' }}>
          <div className="mx-auto max-w-[1200px] px-8">
            <SectionLabel>Formations par métier</SectionLabel>
            <h2 className="font-heading leading-[1.1] tracking-[-0.025em] mb-6 max-w-[640px]"
                style={{ fontSize: 'clamp(28px, 3.5vw, 48px)', color: 'var(--text-strong)', fontWeight: 400 }}>
              L’IA appliquée à votre quotidien
            </h2>
            <p className="text-[15px] leading-[1.82] mb-14 max-w-[620px]" style={{ color: 'var(--text-muted)' }}>
              Chaque métier a ses tâches répétitives. Nous formons vos équipes sur leurs vrais dossiers,
              pour qu’elles appliquent l’IA dès le retour au bureau.
            </p>
            <div className="metiers-track stagger-grid grid grid-cols-1 sm:grid-cols-2 gap-5">
              {METIERS.map(({ Icon, title, desc }, i) => (
                <div key={title} className="stagger-item tilt-card anim-card metier-card rounded-[20px] p-7" data-cursor="IA">
                  <div className="flex items-center justify-between mb-5">
                    <span className="icon-tile"><Icon className="w-5 h-5" /></span>
                    <span className="metier-num">{String(i + 1).padStart(2, '0')}</span>
                  </div>
                  <p className="text-[18px] font-semibold tracking-[-0.02em] mb-2" style={{ color: 'var(--text-strong)' }}>{title}</p>
                  <p className="text-[14px] leading-[1.7]" style={{ color: 'var(--text-muted)' }}>{desc}</p>
                </div>
              ))}
              <Link href={PLANIFIER_HREF} className="stagger-item metier-cta rounded-[20px] p-7" data-cursor="Go">
                <span className="metier-cta-txt">Votre métier<br />n’est pas listé ?</span>
                <span className="metier-cta-sub">Parlons-en ensemble <ArrowRight className="w-4 h-4" /></span>
              </Link>
            </div>
            <div className="metiers-progress" aria-hidden="true"><span /></div>
          </div>
        </section>
      )}

      {space !== 'particuliers' && methodeSection}

      {/* ══ BANDEAU INCLINÉ ═══════════════════════════════════════════════════ */}
      <section className="ticker" aria-label="Nos engagements">
        <div className="ticker-track">
          {[0, 1].map((dup) => (
            <div key={dup} className="ticker-item" aria-hidden={dup === 1}>
              {TICKER_WORDS.map((w, i) => (
                <span key={w} className="ticker-word">
                  <span className={i % 2 ? 'o' : ''}>{w}</span><b>✦</b>
                </span>
              ))}
            </div>
          ))}
        </div>
      </section>

      {space !== 'accueil' && (<>
      <section id="formations" className="py-24" style={{ background: 'var(--surface)' }}>
        <div className="mx-auto max-w-[1200px] px-8">
          <div className="flex items-end justify-between mb-12 flex-wrap gap-6">
            <div>
              <SectionLabel>Catalogue</SectionLabel>
              <h2 className="font-heading leading-[1.1] tracking-[-0.025em]"
                  style={{ fontSize: 'clamp(28px, 3.5vw, 48px)', color: 'var(--text-strong)', fontWeight: 400 }}>
                {space === 'entreprises' ? 'Formations pour vos équipes' : 'Nos formations'}
              </h2>
            </div>
            {formations.length > 0 && (
              <span className="text-[13px]" style={{ color: 'var(--text-muted)' }}>
                {formations.length} formation{formations.length !== 1 ? 's' : ''} disponible{formations.length !== 1 ? 's' : ''}
              </span>
            )}
          </div>

          {formations.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 gap-4 text-center"
                 style={{ color: 'var(--text-muted)' }}>
              <BookOpen className="w-12 h-12 opacity-30" />
              <p className="text-[15px]">Notre catalogue de formations arrive bientôt.</p>
              <p className="text-[13px] opacity-70">Rejoins la liste d&apos;attente pour être notifié en premier.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {formations.map((f) => (
                <div key={f.id}
                     className="f-card rounded-[16px] overflow-hidden border"
                     style={{ borderColor: 'var(--border-default)', background: 'var(--surface-card)' }}
                     onMouseEnter={e => {
                       const el = e.currentTarget as HTMLElement
                       el.style.transform = 'translateY(-3px)'
                       el.style.borderColor = 'var(--mia-purple)'
                       el.style.boxShadow = 'var(--shadow-md)'
                     }}
                     onMouseLeave={e => {
                       const el = e.currentTarget as HTMLElement
                       el.style.transform = 'none'
                       el.style.borderColor = 'var(--border-default)'
                       el.style.boxShadow = 'none'
                     }}>
                  {/* Media */}
                  <div className="h-32 relative flex items-center justify-center"
                       style={{ background: 'radial-gradient(120% 120% at 80% 0%, var(--mia-violet) 0%, var(--mia-near-black) 100%)' }}>
                    {f.thumbnail
                      ? (
                        <Image
                          src={f.thumbnail}
                          alt={f.title}
                          fill
                          sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                          className="object-cover"
                        />
                      )
                      : <BookOpen className="w-10 h-10 text-white/30" />
                    }
                    <div className="absolute top-3 left-3">
                      <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full"
                            style={{ background: 'rgba(255,255,255,0.15)', color: '#fff' }}>
                        {FORMATION_TYPE_LABELS[f.type]}
                      </span>
                    </div>
                  </div>
                  {/* Content */}
                  <div className="p-6">
                    <div className="text-[11px] font-bold uppercase tracking-[0.08em] mb-2"
                         style={{ color: 'var(--text-accent)' }}>{f.categoryName}</div>
                    <h3 className="font-heading text-[18px] leading-[1.2] mb-2"
                        style={{ color: 'var(--text-strong)', fontWeight: 400 }}>{f.title}</h3>
                    <p className="text-[14px] leading-[1.65] mb-4 overflow-hidden"
                       style={{ color: 'var(--text-muted)', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' as React.CSSProperties['WebkitBoxOrient'] }}>
                      {f.description}
                    </p>
                    <div className="flex items-center justify-between gap-3 flex-wrap">
                      {f.duration && (
                        <span className="text-[12px] font-medium px-3 py-1 rounded-[8px] border"
                              style={{ color: 'var(--text-muted)', borderColor: 'var(--border-default)' }}>
                          {f.duration}h de formation
                        </span>
                      )}
                      <Link href={`/formations/${f.id}`}
                            className="text-[13px] font-semibold flex items-center gap-1 transition-all hover:-translate-y-px ml-auto"
                            style={{ color: 'var(--text-accent)' }}>
                        Plus d&apos;infos <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
      </>)}

      {space === 'particuliers' && methodeSection}

      {/* ══ À PROPOS ══════════════════════════════════════════════════════════ */}
      {space === 'accueil' && (<>
      <section id="about" className="relative py-28">
        <div className="info-two-col mx-auto max-w-[1200px] px-8 grid gap-20 items-start"
             style={{ gridTemplateColumns: '1fr 1fr' }}>
          <div className="reveal-up">
            <SectionLabel>Qui sommes-nous ?</SectionLabel>
            <h2 className="font-heading leading-[1.1] tracking-[-0.025em] mb-6"
                style={{ fontSize: 'clamp(28px, 3.5vw, 42px)', color: 'var(--text-strong)', fontWeight: 400 }}>
              MIA Académie,<br />l&apos;académie qui<br />transforme les talents
            </h2>
            <p className="text-[15px] leading-[1.82] mb-5" style={{ color: 'var(--text-muted)' }}>
              MIA Académie est un centre de formation professionnelle certifié Qualiopi.
              Nous croyons que chaque apprenant mérite une formation de qualité, accessible
              et directement opérationnelle.
            </p>
            <p className="text-[15px] leading-[1.82]" style={{ color: 'var(--text-muted)' }}>
              Notre mission : vous donner les compétences pour réussir dans un marché du
              travail en constante évolution.
            </p>
          </div>
          <div className="reveal-up grid grid-cols-2 gap-x-10 gap-y-10">
            {[
              { n: '2026', label: 'Année de fondation'   },
            ].map(({ n, label }) => (
              <div key={label}>
                <div className="font-heading leading-none mb-2 tracking-[-0.04em]"
                     style={{ fontSize: 'clamp(34px, 4vw, 48px)', color: 'var(--text-accent)', fontWeight: 400 }}>
                  {n}
                </div>
                <p className="text-[13px] font-medium" style={{ color: 'var(--text-muted)' }}>{label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      </>)}

      {/* ══ POURQUOI MIA ═══════════════════════════════════════════════════════ */}
      <section id="pourquoi" className="relative py-28" style={{ background: 'var(--surface-muted)' }}>
        <div className="mx-auto max-w-[1200px] px-8">
          <SectionLabel>Pourquoi nous choisir ?</SectionLabel>
          <h2 className="font-heading leading-[1.1] tracking-[-0.025em] mb-16 max-w-[580px]"
              style={{ fontSize: 'clamp(28px, 3.5vw, 44px)', color: 'var(--text-strong)', fontWeight: 400 }}>
            Ce qui fait la différence MIA Académie
          </h2>

          {(space === 'entreprises' ? PILLARS_ENTREPRISES : PILLARS).map((p, pidx) => (
            <div key={p.n} className="pillar-row grid items-start py-14"
                 style={{
                   gridTemplateColumns: '110px 1fr',
                   borderTop:    pidx === 0 ? '1px solid var(--border-default)' : undefined,
                   borderBottom: '1px solid var(--border-default)',
                 }}>
              <div className="ghost-n">{p.n}</div>
              <div className="pr-12">
                <p className="text-[19px] font-semibold tracking-[-0.02em] mb-3"
                   style={{ color: 'var(--text-strong)' }}>{p.title}</p>
                <p className="text-[14px] leading-[1.82]" style={{ color: 'var(--text-muted)' }}>{p.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ══ CERTIFICATIONS ════════════════════════════════════════════════════ */}
      {space !== 'particuliers' && (<>
      <section id="certifications" className="relative py-28">
        <div className="info-two-col mx-auto max-w-[1200px] px-8 grid gap-20 items-center"
             style={{ gridTemplateColumns: '1fr 1fr' }}>
          <div className="reveal-up">
            <SectionLabel>Nos certifications</SectionLabel>
            <h2 className="font-heading leading-[1.1] tracking-[-0.025em] mb-5"
                style={{ fontSize: 'clamp(28px, 3.5vw, 44px)', color: 'var(--text-strong)', fontWeight: 400 }}>
              Certifications reconnues par les professionnels
            </h2>
            <p className="text-[15px] leading-[1.75]" style={{ color: 'var(--text-muted)' }}>
              Nos formations débouchent sur des certifications officiellement reconnues
              et valorisées sur le marché national et international.
            </p>
          </div>
          <div className="reveal-up flex flex-wrap gap-3">
            {CERTS.map(c => (
              <div key={c} className="flex items-center gap-2.5 px-5 py-3 rounded-full"
                   style={{ background: 'var(--surface-accent)', border: '1px solid var(--mia-purple-soft)' }}>
                <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: 'var(--text-accent)' }} />
                <span className="text-[14px] font-semibold" style={{ color: 'var(--text-strong)' }}>{c}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
      </>)}

      {/* ══ FINANCEMENTS ══════════════════════════════════════════════════════ */}
      {space !== 'accueil' && (<>
      <section id="financements" className="relative py-28" style={{ background: 'var(--surface-muted)' }}>
        <div className="info-two-col mx-auto max-w-[1200px] px-8 grid gap-20 items-start"
             style={{ gridTemplateColumns: '1fr 1fr' }}>
          <div className="reveal-up">
            <SectionLabel>Nos financements</SectionLabel>
            <h2 className="font-heading leading-[1.1] tracking-[-0.025em] mb-5"
                style={{ fontSize: 'clamp(28px, 3.5vw, 44px)', color: 'var(--text-strong)', fontWeight: 400 }}>
              {space === 'entreprises'
                ? <>Former vos équipes,<br />avec le bon financement</>
                : <>Votre formation,<br />sans obstacle financier</>}
            </h2>
            <p className="text-[15px] leading-[1.75]" style={{ color: 'var(--text-muted)' }}>
              {space === 'entreprises'
                ? 'Nous vous aidons à identifier le financement adapté et vous fournissons les documents nécessaires pour votre demande de prise en charge.'
                : 'Plusieurs dispositifs sont disponibles pour rendre votre formation accessible quelle que soit votre situation professionnelle.'}
            </p>
          </div>
          <div className="reveal-up flex flex-col" style={{ borderTop: '1px solid var(--border-default)' }}>
            {FINANCEMENTS[space].map((f) => (
              <div key={f.title} className="flex items-center gap-5 py-6"
                   style={{ borderBottom: '1px solid var(--border-default)' }}>
                <span className="text-[11px] font-bold w-8 shrink-0 tracking-[0.04em]"
                      style={{ color: 'var(--text-muted)' }}>{f.n}</span>
                <div className="flex-1">
                  <p className="text-[15px] font-semibold" style={{ color: 'var(--text-strong)' }}>{f.title}</p>
                  <p className="text-[13px] mt-0.5" style={{ color: 'var(--text-muted)' }}>{f.detail}</p>
                </div>
                <div className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full shrink-0"
                     style={{ background: 'var(--surface-accent)', border: '1px solid var(--mia-purple-soft)' }}>
                  <CheckCircle2 className="w-3.5 h-3.5" style={{ color: 'var(--text-accent)' }} />
                  <span className="text-[12px] font-semibold" style={{ color: 'var(--text-accent)' }}>Disponible</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
      </>)}

      {/* ══ CTA — rounded dark container ══════════════════════════════════════ */}
      {space === 'particuliers' && (<>
      <section id="cta" className="py-12 sm:py-20 px-4 sm:px-8">
        <div id="cta-inner"
             className="mx-auto max-w-[1200px] rounded-[28px] p-16 grid items-center gap-10"
             style={{ background: 'var(--mia-near-black)', gridTemplateColumns: '1.3fr 0.7fr' }}>
          <div>
            <div className="mb-6">
              <Image src={logoLightSrc} alt="MIA Académie" width={60} height={60} className="object-contain" />
            </div>
            <div className="text-[11px] font-bold uppercase tracking-[0.1em] mb-4"
                 style={{ color: 'var(--text-accent)' }}>
              Prêt à commencer ?
            </div>
            <h2 className="font-heading leading-[1.1] tracking-[-0.02em] mb-5"
                style={{ fontSize: 'clamp(28px, 4vw, 44px)', color: '#fff', fontWeight: 400 }}>
              Rejoignez MIA Académie<br />dès aujourd&apos;hui
            </h2>
            <p className="text-[16px] leading-[1.7]" style={{ color: 'var(--mia-slate)' }}>
              Accédez à votre espace pour consulter vos formations et démarrer votre
              parcours vers la certification.
            </p>
          </div>
          <div className="flex flex-col gap-3">
            <Link href="/login"
                  className="inline-flex items-center justify-center gap-2 font-semibold text-[14px] px-6 py-3 rounded-[32px] text-white transition-all hover:-translate-y-px"
                  style={{ background: 'var(--mia-purple)' }}>
              Se connecter <ArrowRight className="w-4 h-4" />
            </Link>
            <Link href="/register"
                  className="inline-flex items-center justify-center gap-2 font-semibold text-[14px] px-6 py-3 rounded-[32px] transition-all hover:-translate-y-px"
                  style={{ border: '1.5px solid rgba(255,255,255,0.15)', color: 'rgba(255,255,255,0.7)' }}>
              Créer un compte étudiant
            </Link>
          </div>
        </div>
      </section>
      </>)}

      {/* ══ FAQ ═══════════════════════════════════════════════════════════════ */}
      <section id="faq" className="relative py-28">
        <div className="info-two-col mx-auto max-w-[1200px] px-8 grid gap-20 items-start"
             style={{ gridTemplateColumns: '0.8fr 1.2fr' }}>
          <div className="reveal-up">
            <SectionLabel>Questions fréquentes</SectionLabel>
            <h2 className="font-heading leading-[1.1] tracking-[-0.025em] mb-5"
                style={{ fontSize: 'clamp(28px, 3.5vw, 44px)', color: 'var(--text-strong)', fontWeight: 400 }}>
              Vos questions,<br />nos réponses
            </h2>
            <p className="text-[15px] leading-[1.75] mb-8" style={{ color: 'var(--text-muted)' }}>
              Vous ne trouvez pas votre réponse ? Un conseiller vous répond directement.
            </p>
            <Link href={PLANIFIER_HREF}
                  className="inline-flex items-center gap-2.5 px-6 py-3 rounded-[32px] text-white text-[14px] font-semibold transition-all hover:-translate-y-px"
                  style={{ background: 'var(--mia-purple)' }}>
              Poser ma question <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="stagger-grid faq-list">
            {FAQ[space].map(({ q, a }) => (
              <details key={q} className="stagger-item faq-item">
                <summary className="faq-q">
                  <span>{q}</span>
                  <ChevronDown className="faq-chevron w-5 h-5 shrink-0" aria-hidden />
                </summary>
                <p className="faq-a">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ── Vous êtes formateur ? ───────────────────────────────────── */}
      {space === 'accueil' && (<>
      <section className="relative py-20" style={{ background: 'var(--surface-default)' }}>
        <div className="mx-auto max-w-7xl px-6 lg:px-12">
          <div className="reveal-up rounded-[24px] px-10 py-12 flex flex-col md:flex-row items-center justify-between gap-8"
               style={{ background: 'var(--surface-accent)', border: '1px solid var(--mia-purple-soft)' }}>
            <div className="flex flex-col gap-4 max-w-lg">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold"
                      style={{ background: 'var(--mia-purple)', color: '#fff' }}>
                  Intervenants
                </span>
              </div>
              <h2 className="font-heading leading-tight tracking-tight"
                  style={{ fontSize: 'clamp(22px, 2.5vw, 30px)', color: 'var(--text-strong)', fontWeight: 600 }}>
                Vous êtes formateur ?
              </h2>
              <p className="text-[15px] leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                Rejoignez notre réseau d&apos;intervenants et partagez votre expertise avec nos apprenants.
                Déposez votre candidature en quelques minutes.
              </p>
              <ul className="flex flex-col gap-2">
                {[
                  'Formations certifiées et reconnues',
                  'Flexibilité : présentiel ou distanciel',
                  'Accompagnement pédagogique dédié',
                ].map(item => (
                  <li key={item} className="flex items-center gap-2 text-[14px]" style={{ color: 'var(--text-muted)' }}>
                    <CheckCircle2 className="h-4 w-4 shrink-0" style={{ color: 'var(--mia-purple)' }} />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="shrink-0">
              <Link href="/rejoindre-notre-equipe"
                    className="inline-flex items-center gap-2.5 px-8 py-4 rounded-[32px] text-white text-[15px] font-semibold transition-all hover:-translate-y-px"
                    style={{ background: 'var(--mia-purple)' }}>
                Candidater maintenant
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
      </>)}

      {/* ══ CONTACT ═══════════════════════════════════════════════════════════ */}
      <section id="contact" className="relative py-28" style={{ background: 'var(--surface-muted)' }}>
        <div className="info-two-col mx-auto max-w-[1200px] px-8 grid items-start gap-20"
             style={{ gridTemplateColumns: '1fr 1fr' }}>
          <div className="reveal-up">
            <SectionLabel>Contact</SectionLabel>
            <h2 className="font-heading leading-[1.05] tracking-[-0.02em] mb-5"
                style={{ fontSize: 'clamp(22px, 2.5vw, 32px)', color: 'var(--text-strong)', fontWeight: 400 }}>
              {space === 'entreprises' ? <>Parlons des besoins<br />de vos équipes</> : <>Parlons de votre<br />projet de formation</>}
            </h2>
            <p className="text-[15px] leading-[1.82] mb-8" style={{ color: 'var(--text-muted)' }}>
              Notre équipe pédagogique est disponible pour répondre à toutes vos questions
              et vous orienter vers la formation la plus adaptée à votre profil.
            </p>
            <div className="flex flex-col gap-4 mb-8">
              {[
                { Icon: MapPin, text: '144 AVENUE CHARLES DE GAULLE, 92200 NEUILLY-SUR-SEINE' },
                { Icon: Phone,  text: '06 17 73 27 36'        },
                { Icon: Mail,   text: 'contact@mia-academie.com' },
              ].map(({ Icon, text }) => (
                <div key={text} className="flex items-start gap-3.5 text-[14px]"
                     style={{ color: 'var(--text-muted)' }}>
                  <div className="w-9 h-9 rounded-[10px] flex items-center justify-center shrink-0"
                       style={{ background: 'var(--surface-accent)', border: '1px solid var(--mia-purple-soft)' }}>
                    <Icon className="w-4 h-4" style={{ color: 'var(--text-accent)' }} />
                  </div>
                  {text}
                </div>
              ))}
            </div>
            <div className="flex flex-wrap gap-3">
              {space === 'entreprises' && (
                <Link href="/demande-formation"
                      className="inline-flex items-center gap-2.5 px-6 py-3 rounded-[32px] text-white text-[14px] font-semibold transition-all hover:-translate-y-px"
                      style={{ background: 'var(--mia-purple)' }}>
                  Demander un devis <ArrowRight className="w-4 h-4" />
                </Link>
              )}
              <Link href="/planifier"
                    className="inline-flex items-center gap-2.5 px-6 py-3 rounded-[32px] text-white text-[14px] font-semibold transition-all hover:-translate-y-px"
                    style={{ background: 'var(--mia-near-black)' }}>
                Planifier un échange <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
          <div className="reveal-up">
            <SectionLabel>Horaires</SectionLabel>
            <h2 className="font-heading leading-[1.05] tracking-[-0.02em] mb-6"
                style={{ fontSize: 'clamp(22px, 2.5vw, 32px)', color: 'var(--text-strong)', fontWeight: 400 }}>
              Horaires d&apos;ouverture
            </h2>
            <div className="rounded-[16px] overflow-hidden"
                 style={{ border: '1px solid var(--border-default)' }}>
              {[
                { day: 'Lun – Ven', hours: '08h30 – 19h00', closed: false },
                { day: 'Samedi',    hours: '09h00 – 13h00', closed: false },
                { day: 'Dimanche',  hours: 'Fermé',          closed: true  },
              ].map(({ day, hours, closed }, i, arr) => (
                <div key={day} className="flex items-center justify-between px-6 py-4"
                     style={{ borderBottom: i < arr.length - 1 ? '1px solid var(--border-default)' : 'none' }}>
                  <div className="flex items-center gap-3 text-[14px] font-semibold"
                       style={{ color: 'var(--text-strong)' }}>
                    <Clock className="w-4 h-4" style={{ color: 'var(--text-muted)' }} />
                    {day}
                  </div>
                  <span className="text-[14px] font-medium"
                        style={{ color: closed ? 'var(--mia-coral)' : 'var(--text-muted)' }}>
                    {hours}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ══ FOOTER — 4-col dark ════════════════════════════════════════════════ */}
      <footer id="footer" style={{ background: 'var(--mia-near-black)', color: '#fff' }}>
        <div className="mx-auto max-w-[1200px] px-8 pt-16 pb-10">
          <div className="footer-grid grid gap-10 mb-14"
               style={{ gridTemplateColumns: '1.4fr 1fr 1fr 1fr 1.4fr' }}>
            {/* Brand */}
            <div className="footer-brand">
              <div className="mb-4">
                <Image src={logoLightSrc} alt="MIA Académie" width={60} height={60} className="object-contain" />
              </div>
              <p className="text-[14px] leading-[1.6] max-w-[200px]" style={{ color: 'var(--mia-slate)' }}>
                Centre de formation professionnelle certifié. Building skills. Shaping futures.
              </p>
              <QualiopiBadge />
            </div>

            {/* Link columns */}
            {FOOTER_COLS.map(({ heading, links }) => (
              <div key={heading}>
                <p className="text-[11px] font-bold tracking-[0.1em] uppercase mb-5"
                   style={{ color: 'var(--mia-slate)' }}>{heading}</p>
                <div className="flex flex-col gap-3">
                  {links.map(({ label, href }) => (
                    <Link key={label} href={href}
                       className="text-[14px] transition-colors"
                       style={{ color: 'rgba(255,255,255,0.45)' }}
                       onMouseEnter={e => (e.currentTarget as HTMLElement).style.color = '#fff'}
                       onMouseLeave={e => (e.currentTarget as HTMLElement).style.color = 'rgba(255,255,255,0.45)'}>
                      {label}
                    </Link>
                  ))}
                </div>
              </div>
            ))}

            {/* Newsletter */}
            <div>
              <p className="text-[11px] font-bold tracking-[0.1em] uppercase mb-5"
                 style={{ color: 'var(--mia-slate)' }}>Newsletter</p>
              <p className="text-[14px] mb-4" style={{ color: 'var(--mia-slate)' }}>
                Actualités mensuelles sur les compétences.
              </p>
              <NewsletterForm source={`Pied de page ${space}`} />
            </div>
          </div>

          <div className="footer-big" aria-hidden="true">MIA ACADÉMIE</div>

          {/* Bottom bar */}
          <div className="flex items-center justify-between pt-6 flex-wrap gap-4"
               style={{ borderTop: '1px solid rgba(255,255,255,0.08)' }}>
            <span className="text-[12px]" style={{ color: 'rgba(255,255,255,0.25)' }}>
              © {new Date().getFullYear()} MIA Académie. Tous droits réservés.
            </span>
            <div className="flex gap-5">
              {[['Confidentialité', '/legal/privacy'], ['Conditions', '/legal/terms']].map(([item, href]) => (
                <Link key={item} href={href}
                   className="text-[12px] transition-colors"
                   style={{ color: 'rgba(255,255,255,0.25)' }}
                   onMouseEnter={e => (e.currentTarget as HTMLElement).style.color = 'rgba(255,255,255,0.6)'}
                   onMouseLeave={e => (e.currentTarget as HTMLElement).style.color = 'rgba(255,255,255,0.25)'}>
                  {item}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </footer>

      {/* Bouton flottant de prise de rendez-vous */}
      <Link href={PLANIFIER_HREF} className="fab magnetic" data-cursor="RDV">
        <span className="fab-ico"><CalendarDays className="w-4 h-4" /></span>
        <span className="fab-txt">Prendre rendez-vous</span>
      </Link>

    </div>
  )
} // end LandingPage

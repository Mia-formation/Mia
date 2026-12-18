import { DEVIS_HREF, PLANIFIER_HREF } from '@/components/layout/main-menu'

/** Colonnes de liens du pied de page (accueil, Particuliers, Entreprises et pages annexes). */
export const FOOTER_COLS = [
  {
    heading: 'Entreprises',
    links: [
      { label: 'Notre offre',            href: '/entreprises#offre'        },
      { label: 'Formations par métier',  href: '/entreprises#metiers'      },
      { label: 'Financement OPCO',       href: '/entreprises#financements' },
      { label: 'Demander un devis',      href: DEVIS_HREF                  },
      { label: 'Planifier un échange',   href: PLANIFIER_HREF              },
    ],
  },
  {
    heading: 'Particuliers',
    links: [
      { label: 'Nos formations',   href: '/particuliers#formations'   },
      { label: 'Financements',     href: '/particuliers#financements' },
      { label: 'Créer un compte',  href: '/register'                  },
    ],
  },
  {
    heading: 'MIA Académie',
    links: [
      { label: 'Qui sommes-nous',    href: '/#about'                 },
      { label: 'Notre méthode',      href: '/#methode'               },
      { label: 'Questions fréquentes', href: '/#faq'                 },
      { label: 'Devenir formateur',  href: '/rejoindre-notre-equipe' },
      { label: 'Contact',            href: '/#contact'               },
    ],
  },
]

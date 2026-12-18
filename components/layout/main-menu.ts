/**
 * Menu principal du site public (accueil, Particuliers, Entreprises et pages annexes).
 * Une seule source pour le menu du haut, le menu mobile et le pied de page.
 *
 * ⚠️ Les liens /planifier et /demande-formation sont reliés aux automatisations
 * (Make, Zoho, bots) : ne pas changer ces adresses.
 */
export interface MenuItem {
  label: string
  href: string
  desc?: string
}

export interface MenuGroup {
  label: string
  items: MenuItem[]
}

export const PLANIFIER_HREF = '/planifier'
export const DEVIS_HREF = '/demande-formation'

export const MAIN_MENU: MenuGroup[] = [
  {
    label: 'Entreprises',
    items: [
      { label: 'Audit IA gratuit',          href: PLANIFIER_HREF,              desc: 'Un échange pour repérer où l’IA vous fera gagner du temps' },
      { label: 'Formation IA sur mesure',   href: '/entreprises#offre',        desc: 'Un programme construit avec vous, pour vos équipes' },
      { label: 'Formations par métier',     href: '/entreprises#metiers',      desc: 'Dirigeants, commerciaux, RH, assistants, marketing' },
      { label: 'Financement OPCO',          href: '/entreprises#financements', desc: 'Les solutions de prise en charge pour votre entreprise' },
      { label: 'Demander un devis',         href: DEVIS_HREF,                  desc: 'Recevez une proposition adaptée à votre besoin' },
    ],
  },
  {
    label: 'Particuliers',
    items: [
      { label: 'Nos formations',   href: '/particuliers#formations',   desc: 'Le catalogue ouvert aux particuliers' },
      { label: 'Financements',     href: '/particuliers#financements', desc: 'France Travail, employeur, paiement en 3×' },
      { label: 'Créer un compte',  href: '/register',                  desc: 'Accédez à votre espace apprenant' },
    ],
  },
  {
    label: 'À propos',
    items: [
      { label: 'Qui sommes-nous',     href: '/#about',                  desc: 'MIA Académie en quelques mots' },
      { label: 'Notre méthode',       href: '/#methode',                desc: 'Comment se déroule votre accompagnement' },
      { label: 'Pourquoi MIA',        href: '/#pourquoi',               desc: 'Ce qui fait la différence' },
      { label: 'Devenir formateur',   href: '/rejoindre-notre-equipe',  desc: 'Rejoignez notre réseau d’intervenants' },
      { label: 'Contact',             href: '/#contact',                desc: 'Adresse, téléphone et horaires' },
    ],
  },
]

/** Liens simples affichés à côté des menus déroulants. */
export const MENU_LINKS: MenuItem[] = [
  { label: 'FAQ', href: '/#faq' },
]

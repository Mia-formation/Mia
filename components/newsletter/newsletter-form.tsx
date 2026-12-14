'use client'

import './newsletter-form.css'
import { useId, useState, useTransition } from 'react'
import Link from 'next/link'
import { CheckCircle2, Loader2 } from 'lucide-react'
import { subscribeNewsletter } from '@/app/actions/newsletter'

/**
 * Formulaire d'inscription newsletter (pied de page).
 * Les contacts partent automatiquement dans la liste Zoho Campaigns,
 * uniquement si la case de consentement est cochée (RGPD).
 */
export default function NewsletterForm({ source = 'Pied de page' }: { source?: string }) {
  const id = useId()
  const [isPending, startTransition] = useTransition()
  const [success, setSuccess]        = useState(false)
  const [error, setError]            = useState<string | null>(null)

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    const fd = new FormData(e.currentTarget)

    startTransition(async () => {
      const result = await subscribeNewsletter({
        email:   String(fd.get('email') ?? ''),
        consent: fd.get('consent') === 'on',
        website: String(fd.get('website') ?? ''),
        source,
      })
      if (result.success) setSuccess(true)
      else setError(result.error ?? 'Une erreur est survenue.')
    })
  }

  if (success) {
    return (
      <div className="nl-success" role="status">
        <CheckCircle2 className="h-5 w-5 shrink-0" />
        <span>
          Merci ! Vérifiez votre boîte mail et cliquez sur le lien de confirmation pour finaliser
          votre inscription.
        </span>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="nl-form" noValidate={false}>
      <div className="nl-row">
        <label htmlFor={`${id}-email`} className="sr-only">Votre email</label>
        <input
          id={`${id}-email`}
          name="email"
          type="email"
          placeholder="Email"
          autoComplete="email"
          required
          disabled={isPending}
          className="nl-input"
        />
        <button type="submit" disabled={isPending} className="nl-btn">
          {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : 'S’abonner'}
        </button>
      </div>

      {/* Champ piège anti-robots, invisible pour les humains */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="nl-hp" />

      <label className="nl-consent">
        <input type="checkbox" name="consent" required disabled={isPending} />
        <span>
          J&apos;accepte de recevoir la newsletter de MIA Académie. Désinscription possible à tout
          moment. <Link href="/legal/privacy">Confidentialité</Link>
        </span>
      </label>

      {error && <p className="nl-error" role="alert">{error}</p>}
    </form>
  )
}

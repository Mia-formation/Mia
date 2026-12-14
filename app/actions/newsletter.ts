'use server'

import { headers } from 'next/headers'
import { checkRateLimit, getClientIp } from '@/lib/rate-limit'
import { isZohoCampaignsConfigured, subscribeToNewsletter } from '@/lib/zoho-campaigns'
import { sendNewsletterFallbackEmail } from '@/lib/email'

export interface NewsletterInput {
  email: string
  firstName?: string
  consent: boolean
  source?: string
  website?: string // honeypot anti-spam (doit rester vide)
}

export async function subscribeNewsletter(input: NewsletterInput): Promise<{ success: boolean; error?: string }> {
  if (input.website) {
    console.warn('[newsletter] Inscription ignorée : champ anti-spam rempli')
    return { success: true }
  }

  const ip = getClientIp(await headers())
  const rl = checkRateLimit(`newsletter:${ip}`, { interval: 1000 * 60 * 15, maxRequests: 5 })
  if (!rl.allowed) {
    return { success: false, error: 'Trop de tentatives. Réessayez dans quelques minutes.' }
  }

  const email     = input.email?.trim().toLowerCase() ?? ''
  const firstName = input.firstName?.trim().slice(0, 80) || undefined
  const source    = input.source?.trim().slice(0, 80) || undefined

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
    return { success: false, error: 'Adresse email invalide.' }
  }
  // RGPD : pas d'inscription sans consentement explicite
  if (input.consent !== true) {
    return { success: false, error: 'Merci de cocher la case pour accepter de recevoir la newsletter.' }
  }

  if (isZohoCampaignsConfigured()) {
    try {
      await subscribeToNewsletter({ email, firstName, source })
      return { success: true }
    } catch (err) {
      console.error('[newsletter] Zoho Campaigns error:', err)
    }
  } else {
    console.warn('[newsletter] Zoho Campaigns non configuré : envoi du contact par email')
  }

  // Secours : le contact est envoyé par email à l'équipe pour ne jamais perdre une inscription
  try {
    await sendNewsletterFallbackEmail({ email, firstName, source })
    return { success: true }
  } catch (err) {
    console.error('[newsletter] fallback email error:', err)
    return { success: false, error: 'Une erreur est survenue. Réessayez ou écrivez à contact@mia-academie.com.' }
  }
}

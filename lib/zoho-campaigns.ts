// Inscription automatique des visiteurs à la liste newsletter Zoho Campaigns.
//
// Variables d'environnement (Vercel → Settings → Environment Variables) :
//   ZOHO_CAMPAIGNS_CLIENT_ID      – « Client ID » du Self Client (api-console.zoho.com)
//   ZOHO_CAMPAIGNS_CLIENT_SECRET  – « Client Secret » du Self Client
//   ZOHO_CAMPAIGNS_REFRESH_TOKEN  – refresh token (scope ZohoCampaigns.contact.ALL)
//   ZOHO_CAMPAIGNS_LIST_KEY       – clé de la liste « Newsletter » dans Zoho Campaigns
//   ZOHO_DOMAIN                   – optionnel : zoho.com (défaut, compte MIA) ou zoho.eu
//
// Si la liste a le double opt-in activé (réglage par défaut de Zoho), la personne
// reçoit un email de confirmation et n'est ajoutée qu'après avoir cliqué.

const DOMAIN = process.env.ZOHO_DOMAIN?.trim() || 'zoho.com'

let cachedToken: { value: string; expiresAt: number } | null = null

export function isZohoCampaignsConfigured() {
  return Boolean(
    process.env.ZOHO_CAMPAIGNS_CLIENT_ID &&
    process.env.ZOHO_CAMPAIGNS_CLIENT_SECRET &&
    process.env.ZOHO_CAMPAIGNS_REFRESH_TOKEN &&
    process.env.ZOHO_CAMPAIGNS_LIST_KEY,
  )
}

async function getAccessToken(): Promise<string> {
  if (cachedToken && cachedToken.expiresAt > Date.now() + 60_000) {
    return cachedToken.value
  }

  const body = new URLSearchParams({
    refresh_token: process.env.ZOHO_CAMPAIGNS_REFRESH_TOKEN!,
    client_id:     process.env.ZOHO_CAMPAIGNS_CLIENT_ID!,
    client_secret: process.env.ZOHO_CAMPAIGNS_CLIENT_SECRET!,
    grant_type:    'refresh_token',
  })

  const res  = await fetch(`https://accounts.${DOMAIN}/oauth/v2/token`, {
    method: 'POST',
    body,
    cache:  'no-store',
  })
  const data = await res.json().catch(() => ({})) as { access_token?: string; expires_in?: number; error?: string }

  if (!res.ok || !data.access_token) {
    throw new Error(`Zoho OAuth: ${data.error ?? res.status}`)
  }

  cachedToken = {
    value:     data.access_token,
    expiresAt: Date.now() + (data.expires_in ?? 3600) * 1000,
  }
  return cachedToken.value
}

export async function subscribeToNewsletter(params: { email: string; firstName?: string; source?: string }) {
  const token = await getAccessToken()

  const contactinfo: Record<string, string> = { 'Contact Email': params.email }
  if (params.firstName) contactinfo['First Name'] = params.firstName

  const body = new URLSearchParams({
    resfmt:      'JSON',
    listkey:     process.env.ZOHO_CAMPAIGNS_LIST_KEY!,
    contactinfo: JSON.stringify(contactinfo),
    source:      params.source ?? 'Site web mia-academie.com',
  })

  const res  = await fetch(`https://campaigns.${DOMAIN}/api/v1.1/json/listsubscribe`, {
    method:  'POST',
    headers: { Authorization: `Zoho-oauthtoken ${token}` },
    body,
    cache:   'no-store',
  })
  const data = await res.json().catch(() => ({})) as { status?: string; code?: string | number; message?: string }

  if (!res.ok || data.status !== 'success') {
    throw new Error(`Zoho Campaigns: ${data.code ?? res.status} ${data.message ?? ''}`.trim())
  }
}

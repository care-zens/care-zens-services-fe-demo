const clean = (url: string) => url.replace(/\/$/, '')

export const site = {
  name: 'Carezens',
  legalName: 'Carezens Health Technologies',
  /** This website. Every page tells search engines this address. */
  url: clean(process.env.NEXT_PUBLIC_SITE_URL || 'https://services.carezens.com'),
  /** The main website. It has the early-access form, the legal pages and the contact page. */
  mainUrl: clean(process.env.NEXT_PUBLIC_MAIN_SITE_URL || 'https://www.carezens.com'),
  // The same contact details as on the main website.
  address: 'New Town, Kolkata, West Bengal, India',
  phone: '+91 94761 56638',
  phoneE164: '+919476156638',
  whatsapp: `https://wa.me/919476156638?text=${encodeURIComponent('Hello Carezens, I have a question.')}`,
  emails: ['info@carezens.com', 'support@carezens.com'],
  title: 'Carezens services: see how every service works',
  description: 'Clickable workflows for video and clinic visits, doctor home visits, ambulances, blood and medicines. Sample data, no sign-up.',
}

/** A page of the main website. */
export const www = (path: string) => site.mainUrl + path

/** Carezens OS has its own website too. */
export const osUrl = 'https://careos.carezens.com'
export const earlyAccessUrl = www('/#early-access')

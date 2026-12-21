// Adresses des quatre sites RealXpert, par installation.
//
// Le même code est mis en ligne chez plusieurs hébergeurs (une « famille » d'adresses par équipe
// Vercel). Chaque site renvoie vers les sites de SA famille, reconnue à l'adresse où la page est
// servie ; à une adresse inconnue (poste local), c'est la première famille, celle d'origine.
// Pour une nouvelle installation ou un nom de domaine : ajouter une ligne ici, rien d'autre.
// Ce fichier est le même dans les deux sites (espace client et site commercial).

export const FAMILLES = [
  {
    app: 'https://orchids-realexpert-02.vercel.app',    // l'application (discussion)
    site: 'https://realxpert-site.vercel.app',          // l'espace client
    erp: 'https://realxpert-erp.vercel.app',            // l'ERP
    immo: 'https://realxpert-immobilier.vercel.app',    // le site commercial
  },
  {
    app: 'https://orchids-realexpert-02-mauve.vercel.app',
    site: 'https://realxpert-site-phi.vercel.app',
    erp: 'https://realxpert-erp-five.vercel.app',
    immo: 'https://realxpert-immobilier-ten.vercel.app',
  },
  // Les noms de domaine du client : tout le public sous realxpert.ch (le domaine est porté par
  // l'application, qui relaie le site commercial et, sous /espace, l'espace client).
  {
    app: 'https://realxpert.ch',
    site: 'https://realxpert.ch/espace',
    erp: 'https://pro-realxpert.ch',
    immo: 'https://realxpert.ch',
  },
]

const sansProtocole = adresse => String(adresse || '').replace(/^https?:\/\//, '').replace(/\/.*$/, '').toLowerCase()

/** La famille à laquelle appartient un hôte ; la famille d'origine s'il est inconnu. */
export function familleDe(hote) {
  const h = sansProtocole(hote).replace(/^www\./, '')
  return FAMILLES.find(f => Object.values(f).some(a => sansProtocole(a) === h)) || FAMILLES[0]
}

/** Les adresses de l'installation en cours. */
export const ADRESSES = familleDe(typeof location !== 'undefined' ? location.host : '')

// ── Bases de données, par installation ───────────────────────────────────────────────────────────
// La base des comptes de chaque installation (adresse et clé PUBLIQUE, lecture soumise aux règles
// d'accès). Tant que l'interrupteur est à false, toutes les installations lisent la base d'origine :
// le passer à true branche les sites du client sur SA base (à ne faire qu'une fois celle-ci réglée).
export const BASES_DU_CLIENT_ACTIVES = false

const BASE_D_ORIGINE = { comptes: 'https://mmhutoipdzwkvaufucko.supabase.co', cleComptes: 'sb_publishable_nt9NW_tnbeEes4lRWmEUbA_YaIe6sX2' }
const BASE_DU_CLIENT = { comptes: 'https://nwiynvgozxqvvvugtwls.supabase.co', cleComptes: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im53aXludmdvenhxdnZ2dWd0d2xzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc4NjgxODksImV4cCI6MjExMzQ0NDE4OX0.RwYJ0MUaGY4DSVHwULJ977YhGcWl8HoLsaS01Cghh-E' }

/** La base de l'installation en cours. */
export const BASES = BASES_DU_CLIENT_ACTIVES && ADRESSES !== FAMILLES[0] ? BASE_DU_CLIENT : BASE_D_ORIGINE

// Le nom sous lequel la session est gardée dans le navigateur : le même partout (c'est celui que
// lisent les pages), quelle que soit la base.
export const CLE_SESSION = 'sb-mmhutoipdzwkvaufucko-auth-token'

/** Une adresse écrite pour la famille d'origine, ramenée à la famille en cours (inchangée sinon). */
export function versCetteFamille(url) {
  const texte = String(url || '')
  if (ADRESSES === FAMILLES[0]) return texte
  for (const cle of Object.keys(FAMILLES[0])) {
    const origine = FAMILLES[0][cle]
    if (texte === origine || texte.startsWith(origine + '/') || texte.startsWith(origine + '?') || texte.startsWith(origine + '#')) {
      return ADRESSES[cle] + texte.slice(origine.length)
    }
  }
  return texte
}

/**
 * Les liens écrits en dur dans les pages visent la famille d'origine : sur une autre installation,
 * chaque lien est ramené à sa famille au moment où on le survole, le touche ou le suit (donc aussi
 * ceux que la page ajoute après coup). Sur l'installation d'origine, rien n'est fait.
 */
export function ramenerLesLiens() {
  if (ADRESSES === FAMILLES[0] || typeof document === 'undefined') return
  const corriger = evenement => {
    const lien = evenement.target && evenement.target.closest ? evenement.target.closest('a[href]') : null
    if (!lien) return
    const voulu = versCetteFamille(lien.href)
    if (voulu !== lien.href) lien.href = voulu
  }
  for (const type of ['mouseover', 'focusin', 'touchstart', 'mousedown', 'click', 'auxclick']) {
    document.addEventListener(type, corriger, true)
  }
}

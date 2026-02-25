// ─── Composant Import Excel + Mapping ─────────────────────────────────────

import type { Injection, ColumnMapping, Platform, MediaType } from '../types'
import { translations } from '../i18n'
import type { Lang } from '../types'

declare const XLSX: any

const TEMPLATE_COLUMNS = ['Timestamp', 'Platform', 'Account_Name', 'Content_FR', 'Content_EN', 'Media_Type', 'Media_URL', 'Bot_Intensity']

const TEMPLATE_DATA = [
  ['00:05', 'X', 'CyberWatch_FR', 'ALERTE: Une fuite de données massive vient d\'être détectée sur les serveurs de TechCorp. Des millions de comptes compromis. 🚨 #databreach', 'ALERT: A massive data breach has just been detected on TechCorp servers. Millions of accounts compromised. 🚨 #databreach', 'None', '', '4'],
  ['00:15', 'Facebook', 'Le Monde Cyber', 'Notre journaliste confirme: des hackers auraient pénétré les systèmes internes. L\'entreprise refuse de communiquer officiellement.', 'Our journalist confirms: hackers allegedly penetrated internal systems. The company refuses to communicate officially.', 'Image', 'https://picsum.photos/600/400?random=1', '3'],
  ['00:30', 'Instagram', 'infosec_daily', 'Screenshot des prétendues données volées circulant sur les forums underground... #hacked #databreach', 'Screenshot of alleged stolen data circulating on underground forums... #hacked #databreach', 'Image', 'https://picsum.photos/600/400?random=2', '5'],
  ['01:00', 'Reddit', 'r/cybersecurity', '[MEGATHREAD] TechCorp Data Breach - Tout ce que nous savons jusqu\'à présent. Mise à jour toutes les heures.', '[MEGATHREAD] TechCorp Data Breach - Everything we know so far. Updated hourly.', 'None', '', '2'],
  ['01:30', 'X', 'Hacker_Shadow_', 'Nous avons vos données. 48h pour négocier. Vos clients méritent de savoir. #ransomware #TechCorp', 'We have your data. 48h to negotiate. Your customers deserve to know. #ransomware #TechCorp', 'None', '', '5'],
]

export function generateTemplateBuffer(): ArrayBuffer {
  const ws_data = [TEMPLATE_COLUMNS, ...TEMPLATE_DATA]
  const ws: any = {}
  
  ws_data.forEach((row, r) => {
    row.forEach((cell, c) => {
      const cellRef = XLSX.utils.encode_cell({ c, r })
      ws[cellRef] = { v: cell, t: 's' }
    })
  })
  
  const range = XLSX.utils.encode_range({ s: { c: 0, r: 0 }, e: { c: TEMPLATE_COLUMNS.length - 1, r: ws_data.length - 1 } })
  ws['!ref'] = range
  
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, 'Injections')
  return XLSX.write(wb, { type: 'array', bookType: 'xlsx' })
}

export function downloadTemplate(): void {
  const buf = generateTemplateBuffer()
  const blob = new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'CrisisHub_Template.xlsx'
  a.click()
  URL.revokeObjectURL(url)
}

export function parseExcelFile(file: File): Promise<{ headers: string[]; rows: any[][] }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target!.result as ArrayBuffer)
        const workbook = XLSX.read(data, { type: 'array' })
        const sheet = workbook.Sheets[workbook.SheetNames[0]]
        const jsonData: any[][] = XLSX.utils.sheet_to_json(sheet, { header: 1 })
        if (jsonData.length < 2) { reject(new Error('Fichier vide')); return }
        const headers = jsonData[0].map((h: any) => String(h || '').trim())
        const rows = jsonData.slice(1).filter(r => r.some(c => c !== undefined && c !== ''))
        resolve({ headers, rows })
      } catch (err) {
        reject(err)
      }
    }
    reader.onerror = reject
    reader.readAsArrayBuffer(file)
  })
}

export function autoMap(fileHeaders: string[]): ColumnMapping {
  const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '')
  const find = (keys: string[]): string => {
    const h = fileHeaders.find(h => keys.some(k => norm(h).includes(norm(k))))
    return h || ''
  }
  return {
    timestamp: find(['timestamp', 'time', 'heure', 'temps', 'delai']),
    platform: find(['platform', 'plateforme', 'reseau', 'network']),
    accountName: find(['account', 'auteur', 'author', 'name', 'compte']),
    contentFR: find(['content_fr', 'contentfr', 'message_fr', 'messagefr', 'texte_fr', 'fr']),
    contentEN: find(['content_en', 'contenten', 'message_en', 'messageen', 'texte_en', 'en']),
    mediaType: find(['media_type', 'mediatype', 'media', 'type']),
    mediaUrl: find(['media_url', 'mediaurl', 'url', 'image', 'video']),
    botIntensity: find(['bot_intensity', 'botintensity', 'bot', 'intensity', 'intensite', 'bruit', 'noise']),
  }
}

function parseTimestamp(val: any): number {
  if (!val) return 0
  const s = String(val).trim()
  // Format "MM:SS" ou "HH:MM:SS"
  const parts = s.split(':').map(Number)
  if (parts.length === 2) return (parts[0] * 60) + parts[1]
  if (parts.length === 3) return (parts[0] * 3600) + (parts[1] * 60) + parts[2]
  // Nombre direct en secondes
  const n = parseFloat(s)
  if (!isNaN(n)) return n
  return 0
}

function parsePlatform(val: any): Platform {
  const s = String(val || '').trim().toLowerCase()
  if (s === 'x' || s === 'twitter') return 'X'
  if (s.includes('face') || s === 'fb') return 'Facebook'
  if (s.includes('insta') || s === 'ig') return 'Instagram'
  if (s.includes('reddit') || s === 'rd') return 'Reddit'
  return 'X'
}

function parseMedia(val: any): MediaType {
  const s = String(val || '').trim().toLowerCase()
  if (s.includes('image') || s.includes('img') || s.includes('photo')) return 'Image'
  if (s.includes('video') || s.includes('vid')) return 'Video'
  if (s.includes('link') || s.includes('lien') || s.includes('url')) return 'Link'
  return 'None'
}

export function buildInjectionsFromRows(
  rows: any[][],
  headers: string[],
  mapping: ColumnMapping
): { injections: Injection[]; errors: string[] } {
  const errors: string[] = []
  const injections: Injection[] = []
  const idx = (field: string) => headers.indexOf(field)

  rows.forEach((row, i) => {
    try {
      const get = (field: keyof ColumnMapping) => {
        const col = mapping[field]
        if (!col) return ''
        const colIdx = idx(col)
        return colIdx >= 0 ? String(row[colIdx] || '').trim() : ''
      }

      const contentFR = get('contentFR')
      const contentEN = get('contentEN') || contentFR
      if (!contentFR && !contentEN) { errors.push(`Ligne ${i + 2}: contenu vide`); return }

      injections.push({
        id: `inj-${Date.now()}-${i}`,
        timestamp: parseTimestamp(get('timestamp')),
        platform: parsePlatform(get('platform')),
        accountName: get('accountName') || 'Compte Anonyme',
        contentFR: contentFR || contentEN,
        contentEN,
        mediaType: parseMedia(get('mediaType')),
        mediaUrl: get('mediaUrl') || undefined,
        botIntensity: Math.min(5, Math.max(0, parseInt(get('botIntensity')) || 2)),
        published: false,
      })
    } catch (e: any) {
      errors.push(`Ligne ${i + 2}: ${e.message}`)
    }
  })

  return { injections, errors }
}

// ─── UI Component HTML ─────────────────────────────────────────────────────

export function renderExcelImporter(lang: Lang, onImport: (injections: Injection[]) => void): string {
  const t = translations[lang]
  return `
<div id="excel-importer" class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
  <div class="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto p-8">
    <div class="flex items-center justify-between mb-6">
      <h2 class="text-2xl font-bold text-wavestone-dark flex items-center gap-2">
        <svg class="w-6 h-6 text-wavestone" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
        </svg>
        ${t.importExcel}
      </h2>
      <button onclick="closeImporter()" class="text-gray-400 hover:text-gray-600 transition-colors">
        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
        </svg>
      </button>
    </div>

    <button onclick="downloadTemplateFile()" 
      class="mb-6 flex items-center gap-2 px-4 py-2 bg-wavestone/10 text-wavestone border border-wavestone/30 rounded-lg hover:bg-wavestone/20 transition-all text-sm font-medium">
      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/>
      </svg>
      ${t.downloadTemplate}
    </button>

    <div id="drop-zone"
      class="border-2 border-dashed border-wavestone/40 rounded-xl p-10 text-center cursor-pointer hover:border-wavestone hover:bg-wavestone/5 transition-all"
      ondrop="handleFileDrop(event)" ondragover="event.preventDefault()" onclick="document.getElementById('excel-file-input').click()">
      <svg class="w-12 h-12 text-wavestone/60 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"/>
      </svg>
      <p class="text-gray-500 text-sm">${t.dropZone}</p>
      <p class="text-gray-400 text-xs mt-1">.xlsx, .xls</p>
    </div>
    <input type="file" id="excel-file-input" accept=".xlsx,.xls" class="hidden" onchange="handleFileInput(event)"/>

    <div id="mapping-panel" class="hidden mt-6">
      <h3 class="text-lg font-semibold text-wavestone-dark mb-4">${t.columnMapping}</h3>
      <div id="preview-info" class="text-sm text-gray-500 mb-4"></div>
      <div id="mapping-grid" class="grid grid-cols-2 gap-3"></div>
      <div id="import-errors" class="hidden mt-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700"></div>
      <div class="flex gap-3 mt-6">
        <button onclick="validateAndImport()" 
          class="flex-1 bg-wavestone text-white py-3 rounded-xl font-semibold hover:bg-wavestone-dark transition-all">
          ${t.validate}
        </button>
        <button onclick="closeImporter()" 
          class="px-6 py-3 border border-gray-300 rounded-xl text-gray-600 hover:bg-gray-50 transition-all">
          ${t.cancel}
        </button>
      </div>
    </div>
  </div>
</div>
`
}

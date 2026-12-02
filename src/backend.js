/**
 * Party Wardrobe Manager (PWM) v1.5.4 — Lumiverse Spindle Backend (plain JS, no build step)
 * Responsibilities:
 *  - Persistent per-user state (wardrobes, imported shelves, language, injection toggle)
 *  - Depth-2 "Party Attire Sheet" prompt interceptor
 *  - {{party_attire}} macro
 *  - World Book import (dedicated shelves)
 *  - AI chat attire scanner (quiet generation + regex fallback)
 *  - Character detection from active chat
 */

const STATE_FILE = 'pwm_state_v1.json'
const EMBEDDED_CATALOG = __CATALOG__

const DEFAULT_STATE = {
  currentLang: 'en',
  enableInjection: true,
  activeCharacter: '',
  customPartyCharacters: [],
  wardrobes: {},
  importedBooks: {},
}

function normalizeState(raw) {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_STATE, customPartyCharacters: [], wardrobes: {}, importedBooks: {} }
  }
  return {
    currentLang: raw.currentLang === 'th' ? 'th' : 'en',
    activeCharacter: typeof raw.activeCharacter === 'string' ? raw.activeCharacter : '',
    customPartyCharacters: Array.isArray(raw.customPartyCharacters) ? raw.customPartyCharacters.filter((c) => typeof c === 'string' && c.trim()) : [],
    enableInjection: raw.enableInjection !== undefined ? Boolean(raw.enableInjection) : true,
    wardrobes: raw.wardrobes && typeof raw.wardrobes === 'object' ? raw.wardrobes : {},
    importedBooks:
      raw.importedBooks && typeof raw.importedBooks === 'object' ? raw.importedBooks : {},
  }
}

async function readUserState(userId) {
  try {
    // Hosted/multi-user sessions provide userId. Local/operator-scoped sessions
    // intentionally do not, so their state must use extension storage instead.
    const raw = userId
      ? await spindle.userStorage.getJson(STATE_FILE, { fallback: DEFAULT_STATE, userId })
      : await spindle.storage.getJson(STATE_FILE, { fallback: DEFAULT_STATE })
    return normalizeState(raw)
  } catch (err) {
    spindle.log.warn(`[PWM] Failed reading state: ${(err && err.message) || err}`)
    return { ...DEFAULT_STATE, customPartyCharacters: [], wardrobes: {}, importedBooks: {} }
  }
}

async function writeUserState(next, userId) {
  if (userId) await spindle.userStorage.setJson(STATE_FILE, next, { indent: 2, userId })
  else await spindle.storage.setJson(STATE_FILE, next, { indent: 2 })
}

function itemDetails(name, state) {
  const lower = String(name || '').trim().toLowerCase()
  const all = [...EMBEDDED_CATALOG, ...Object.values(state.importedBooks || {}).flat()]
  return all.find((it) => String(it.name).trim().toLowerCase() === lower || it.th_name === name)
}

function buildAttireSheet(wardrobes, state, allowedCharacters) {
  const allowed = new Set(allowedCharacters || [])
  const rich = ['[CURRENT PARTY ATTIRE & VISUAL OVERRIDE]', 'CRITICAL VISUAL DIRECTIVE: Strictly depict the following current attire. Override default character-card clothing unless the ongoing scene explicitly changes it:']
  const notes = []
  for (const charName of Object.keys(wardrobes || {})) {
    if (!allowed.has(charName)) continue
    const w = wardrobes[charName]
    if (!w) continue
    const pieces = []
    if (w.main) pieces.push({ slot: 'Main Attire', name: w.main })
    if (w.top) pieces.push({ slot: 'Top', name: w.top })
    if (w.bottom) pieces.push({ slot: 'Bottom', name: w.bottom })
    if (w.legwear) pieces.push({ slot: 'Legwear', name: w.legwear })
    if (Array.isArray(w.modifiers)) w.modifiers.forEach((name) => pieces.push({ slot: 'Accessory/Modifier', name }))
    if (!pieces.length) continue
    rich.push(`\n### ${charName}:`)
    for (const piece of pieces) {
      const item = itemDetails(piece.name, state)
      const desc = state.currentLang === 'th' && item && item.th_desc ? item.th_desc : item && item.desc
      rich.push(`- **${piece.name}** (${piece.slot})${desc ? `: ${desc}` : ''}`)
    }
    notes.push(`${charName} is wearing [${pieces.map((p) => p.name).join(' + ')}]`)
  }
  if (!notes.length) return { rich: '', note: '' }
  rich.push('\n[MANDATORY: Consistently describe physical, tactile, and visual interactions with these garments.]', '[End Current Party Attire]')
  return { rich: rich.join('\n'), note: `[OOC Scene Note: ${notes.join('; ')}. Reflect their appearance and clothing state immediately in the scene.]` }
}

function insertAtDepth(messages, injected, depth) {
  const out = messages.slice()
  const history = out.map((m, i) => m && m.__isChatHistory ? i : -1).filter((i) => i >= 0)
  const index = history.length ? history[Math.max(0, history.length - depth)] : Math.max(0, out.length - depth)
  out.splice(index, 0, injected)
  return { messages: out, insertedIndex: index }
}

async function activeCharacterNames(userId) {
  const names = new Set()
  try {
    if (spindle.permissions.has('chats')) {
      const chat = await spindle.chats.getActive()
      if (chat && chat.character_id && spindle.permissions.has('characters')) {
        const c = await spindle.characters.get(chat.character_id)
        if (c && c.name) names.add(c.name)
      }
      if (chat && spindle.permissions.has('chat_mutation')) {
        const recent = await spindle.chat.getMessages(chat.id, { tail: 30, light: true, includeExtra: false })
        for (const m of recent || []) if (m && m.role !== 'user' && m.role !== 'system' && m.name) names.add(m.name)
      }
    }
  } catch { /* injection can still use custom party members */ }
  const state = await readUserState(userId)
  for (const c of state.customPartyCharacters) names.add(c)
  const blocked = ['system', 'sillytavern system', 'you', 'user', 'assistant', 'narrator']
  return Array.from(names).filter((n) => !blocked.some((b) => n.toLowerCase().includes(b)))
}

spindle.registerInterceptor(async (messages, context) => {
  try {
    const userId = context && typeof context.userId === 'string' ? context.userId : undefined
    const state = await readUserState(userId)
    if (!state.enableInjection) return messages
    const active = await activeCharacterNames(userId)
    const sheet = buildAttireSheet(state.wardrobes, state, active)
    if (!sheet.note) return messages
    const result = insertAtDepth(messages, { role: 'user', content: sheet.note }, 2)
    const noteIndex = result.insertedIndex
    const richIndex = messages.length && messages[0].role === 'system' ? 1 : 0
    result.messages.splice(richIndex, 0, { role: 'system', content: sheet.rich })
    if (richIndex <= noteIndex) result.insertedIndex++
    return { messages: result.messages, breakdown: [
      { messageIndex: richIndex, name: 'Party Attire Visual Override' },
      { messageIndex: result.insertedIndex, name: 'Party Attire Scene Note (Depth 2)' },
    ] }
  } catch (err) {
    spindle.log.error(`[PWM] Interceptor error: ${(err && err.message) || err}`)
    return messages
  }
}, 95)

/* ------------------------------------------------------------------ */
/* Optional {{party_attire}} macro                                     */
/* ------------------------------------------------------------------ */

try {
  spindle.registerMacro({
    name: 'party_attire',
    category: 'extension:party_wardrobe_manager',
    description: 'Current Party Wardrobe Manager attire sheet',
    returnType: 'string',
    handler: '',
  })
} catch (err) {
  spindle.log.warn(`[PWM] Macro registration skipped: ${(err && err.message) || err}`)
}

async function refreshMacro(userId) {
  try {
    const state = await readUserState(userId)
    const active = await activeCharacterNames(userId)
    const sheet = state.enableInjection ? buildAttireSheet(state.wardrobes, state, active).rich : ''
    spindle.updateMacroValue('party_attire', sheet)
  } catch {
    /* ignore */
  }
}

/* ------------------------------------------------------------------ */
/* World book parsing                                                  */
/* ------------------------------------------------------------------ */

function parseWorldBookEntries(entries, bookName) {
  const results = []

  for (const e of entries) {
    if (!e) continue
    const name = String(e.comment || e.name || '').trim()
    const content = String(e.content || '').trim()
    const keys = Array.isArray(e.key)
      ? e.key.map(String)
      : Array.isArray(e.keys)
        ? e.keys.map(String)
        : []

    if (
      name.toLowerCase().includes('index') ||
      name.toLowerCase().includes('/costume') ||
      content.includes('/costume')
    ) {
      continue
    }
    if (!name && !content) continue

    let cat = 'Specialty Sets'
    if (content.includes('CATEGORY:')) {
      const match = content.match(/CATEGORY:\s*([^\n\]]+)/i)
      if (match) cat = match[1].trim()
    } else if (name.startsWith('Top_')) cat = 'Tops'
    else if (name.startsWith('Bottom_')) cat = 'Bottoms'
    else if (name.startsWith('Dress_')) cat = 'Dresses'
    else if (name.startsWith('Fullbody_')) cat = 'Full Body'
    else if (name.startsWith('Legwear_')) cat = 'Legwear'
    else if (name.startsWith('Misc_')) cat = 'Miscellaneous'
    else if (name.startsWith('State_')) cat = 'States & Situations'
    else if (name.startsWith('Addon_')) cat = 'Add-ons & Modifiers'

    cat = ({ 'Fullbody Suits': 'Full Body', 'Daywear & Misc': 'Miscellaneous', 'States & Conditions': 'States & Situations' })[cat] || cat

    let desc = content
    if (content.includes('[ITEM SPECIFICATION & SILHOUETTE]\n')) {
      desc = content.split('[ITEM SPECIFICATION & SILHOUETTE]\n')[1].split('\n[')[0].trim()
    }

    const displayName =
      name
        .replace(/^(Costume_|Top_|Bottom_|Dress_|Fullbody_|Legwear_|Misc_|State_|Addon_)/i, '')
        .replace(/_/g, ' ')
        .trim() || 'Unnamed Outfit'

    const thKey = keys.find((k) => /[\u0E00-\u0E7F]/.test(k)) || ''

    results.push({
      id: `Imported_${bookName}_${name || results.length}`,
      name: displayName,
      th_name: thKey || displayName,
      category: cat,
      desc: desc || displayName,
      th_desc: desc || displayName,
      source: 'imported',
      book: bookName,
      keys: keys.slice(0, 4),
    })
  }

  return results
}

/* ------------------------------------------------------------------ */
/* Character detection                                                 */
/* ------------------------------------------------------------------ */

async function detectContextCharacters(userId) {
  const chars = new Set()
  let primary = ''

  if (spindle.permissions.has('chats')) {
    try {
      const activeChat = await spindle.chats.getActive()
      if (activeChat) {
        if (activeChat.character_id && spindle.permissions.has('characters')) {
          try {
            const c = await spindle.characters.get(activeChat.character_id)
            if (c && c.name) {
              chars.add(c.name)
              primary = c.name
            }
          } catch {
            /* ignore */
          }
        }

        if (spindle.permissions.has('chat_mutation')) {
          try {
            const recent = await spindle.chat.getMessages(activeChat.id, {
              tail: 30,
              light: true,
              includeExtra: false,
            })
            for (const m of recent || []) {
              const role = m && m.role
              const mName = m && typeof m.name === 'string' ? m.name.trim() : ''
              if (mName && role !== 'user' && role !== 'system' && mName !== 'System' && mName.length < 35) {
                chars.add(mName)
              }
            }
          } catch {
            /* ignore */
          }
        }
      }
    } catch {
      /* ignore */
    }
  }

  if (spindle.permissions.has('characters')) {
    try {
      const listRes = await spindle.characters.list({ limit: 50, offset: 0 })
      for (const c of (listRes && listRes.data) || []) {
        if (c && c.name) chars.add(c.name)
      }
    } catch {
      /* ignore */
    }
  }

  const state = await readUserState(userId)
  for (const c of Object.keys(state.wardrobes)) chars.add(c)
  for (const c of state.customPartyCharacters) chars.add(c)

  chars.delete('System')
  chars.delete('You')
  chars.delete('User')

  const list = Array.from(chars)
  return { characters: list, activeCharacter: primary || list[0] || '' }
}

/* ------------------------------------------------------------------ */
/* AI attire scan                                                      */
/* ------------------------------------------------------------------ */

async function scanRecentChat(charNameInput, userId) {
  if (!spindle.permissions.has('chats') || !spindle.permissions.has('chat_mutation')) {
    throw new Error('Missing "chats" / "chat_mutation" permission to read chat messages.')
  }

  const activeChat = await spindle.chats.getActive()
  if (!activeChat) throw new Error('NO_ACTIVE_CHAT')

  const recent = await spindle.chat.getMessages(activeChat.id, {
    tail: 8,
    light: true,
    includeExtra: false,
  })
  if (!recent || recent.length === 0) throw new Error('NO_MESSAGES')

  let charName = charNameInput
  if (!charName && activeChat.character_id && spindle.permissions.has('characters')) {
    const c = await spindle.characters.get(activeChat.character_id)
    if (c && c.name) charName = c.name
  }
  charName = charName || 'the character'

  const recentMessages = (recent || [])
    .map((m) => `${m.name || (m.role === 'user' ? 'User' : 'Character')}: ${m.content || ''}`)
    .join('\n\n')

  let detectedAttire = ''

  if (spindle.permissions.has('generation')) {
    try {
      const aiInstruction = `Task: Carefully analyze the following recent roleplay dialogue. Identify what ${charName} is currently wearing.
Extract all specific clothing items, fabrics, colors, states (e.g. wet, torn, unbuttoned), and accessories mentioned for ${charName}.
Respond with ONLY a concise, comma-separated list of the outfit pieces (maximum 15 words). Do not include any conversational filler, explanations, or quotes.
Example format: Black leather jacket, white lace bra, torn denim cutoffs, high heels

Recent roleplay messages:
${recentMessages}

${charName}'s exact current clothing:`

      const res = await spindle.generate.quiet({
        messages: [{ role: 'user', content: aiInstruction }],
      })
      if (res && typeof res.content === 'string' && res.content.trim()) {
        detectedAttire = res.content
          .trim()
          .replace(/^["'[]+|["'\]]+$/g, '')
          .trim()
      }
    } catch (err) {
      spindle.log.warn(`[PWM] AI scan failed, using regex fallback: ${(err && err.message) || err}`)
    }
  }

  if (!detectedAttire) {
    const clothingRegex =
      /(?:wearing|wore|dressed in|dressed into|clad in|slips into|pulled on|changed into)\s+([^.,;\n]+)/gi
    let match
    const matches = []
    while ((match = clothingRegex.exec(recentMessages)) !== null) {
      const phrase = match[1].trim()
      if (phrase.length > 3 && phrase.length < 90) matches.push(phrase)
    }
    if (matches.length) detectedAttire = matches[matches.length - 1]
  }

  return { detectedAttire, charName }
}

/* ------------------------------------------------------------------ */
/* Frontend RPC                                                        */
/* ------------------------------------------------------------------ */

function sendReply(payload, userId, frontendSessionId) {
  const supportsRouting =
    spindle.host &&
    spindle.host.capabilities &&
    spindle.host.capabilities['frontend-session-routing-v1'] >= 1

  if (userId && frontendSessionId && supportsRouting) {
    spindle.sendToFrontend(payload, userId, { frontendSessionId })
  } else if (userId) {
    spindle.sendToFrontend(payload, userId)
  } else {
    // Operator-scoped Lumiverse builds route to the sole frontend session and
    // reject a userId argument rather than accepting undefined.
    spindle.sendToFrontend(payload)
  }
}

spindle.onFrontendMessage(async (payload, userId, frontendSessionId) => {
  const reqId = payload && payload.requestId
  const type = payload && payload.type

  try {
    switch (type) {
      case 'pwm_init': {
        const state = await readUserState(userId)
        const ctxChars = await detectContextCharacters(userId)
        await refreshMacro(userId)
        sendReply(
          {
            type: 'pwm_init_result',
            requestId: reqId,
            state,
            characters: ctxChars.characters,
            activeCharacter: ctxChars.activeCharacter,
          },
          userId,
          frontendSessionId,
        )
        break
      }

      case 'pwm_save_state': {
        const next = normalizeState(payload.state)
        await writeUserState(next, userId)
        await refreshMacro(userId)
        sendReply({ type: 'pwm_state_saved', requestId: reqId, state: next }, userId, frontendSessionId)
        break
      }

      case 'pwm_detect_characters': {
        const ctxChars = await detectContextCharacters(userId)
        sendReply(
          {
            type: 'pwm_characters_result',
            requestId: reqId,
            characters: ctxChars.characters,
            activeCharacter: ctxChars.activeCharacter,
          },
          userId,
          frontendSessionId,
        )
        break
      }

      case 'pwm_list_world_books': {
        if (!spindle.permissions.has('world_books')) {
          sendReply(
            {
              type: 'pwm_world_books_result',
              requestId: reqId,
              error: 'PERMISSION_DENIED:world_books',
              books: [],
            },
            userId,
            frontendSessionId,
          )
          break
        }
        const listRes = await spindle.world_books.list({ limit: 200, offset: 0 })
        const books = ((listRes && listRes.data) || []).map((b) => ({ id: b.id, name: b.name }))
        sendReply({ type: 'pwm_world_books_result', requestId: reqId, books }, userId, frontendSessionId)
        break
      }

      case 'pwm_import_world_book': {
        if (!spindle.permissions.has('world_books')) {
          sendReply(
            {
              type: 'pwm_import_world_book_result',
              requestId: reqId,
              error: 'PERMISSION_DENIED:world_books',
            },
            userId,
            frontendSessionId,
          )
          break
        }
        const bookId = String(payload.bookId || '')
        const bookName = String(payload.bookName || 'World Book')
        const allEntries = []
        let offset = 0
        const limit = 200
        for (let guard = 0; guard < 50; guard++) {
          const page = await spindle.world_books.entries.list(bookId, { limit, offset })
          const batch = (page && page.data) || []
          allEntries.push(...batch)
          const total = (page && page.total) || 0
          if (batch.length < limit || allEntries.length >= total) break
          offset += limit
        }
        const parsed = parseWorldBookEntries(allEntries, bookName)
        const state = await readUserState(userId)
        state.importedBooks[bookName] = parsed
        await writeUserState(state, userId)
        sendReply(
          {
            type: 'pwm_import_world_book_result',
            requestId: reqId,
            bookName,
            items: parsed,
            state,
          },
          userId,
          frontendSessionId,
        )
        break
      }

      case 'pwm_scan_chat': {
        const result = await scanRecentChat(String(payload.charName || ''), userId)
        sendReply(
          {
            type: 'pwm_scan_chat_result',
            requestId: reqId,
            detectedAttire: result.detectedAttire,
            charName: result.charName,
          },
          userId,
          frontendSessionId,
        )
        break
      }

      case 'pwm_toast': {
        const level = payload.level
        const msg = String(payload.message || '')
        if (msg && spindle.toast && typeof spindle.toast[level] === 'function') {
          spindle.toast[level](msg)
        }
        break
      }

      default:
        break
    }
  } catch (err) {
    sendReply(
      {
        type: 'pwm_error',
        requestId: reqId,
        sourceType: type,
        error: (err && err.message) || String(err),
      },
      userId,
      frontendSessionId,
    )
  }
})

spindle.permissions.onDenied(({ permission, operation }) => {
  spindle.log.warn(`[PWM] Permission "${permission}" denied for ${operation}`)
})

spindle.log.info('[Party Wardrobe Manager] v1.5.4 backend ready.')

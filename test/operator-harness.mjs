/**
 * Backend harness: mock the `spindle` global, load dist/backend.js,
 * and exercise the interceptor, storage, world-book import and scan RPCs.
 */

const store = new Map()
const operatorStore = new Map()
const sentToFrontend = []
let interceptor = null
let frontendHandler = null
let deniedHandler = null
let macroValue = null

const granted = new Set([
  'interceptor',
  'chats',
  'characters',
  'chat_mutation',
  'generation',
  'world_books',
])

const worldBooks = [{ id: 'wb1', name: 'Sensual Costumes' }]
const worldEntries = [
  {
    id: 'e1',
    comment: 'Costume_Latex_Maid',
    content:
      'CATEGORY: Specialty Sets\nA glossy latex maid dress with frilled trim.',
    key: ['latex maid', 'ชุดเมดลาเท็กซ์'],
  },
  { id: 'e2', comment: 'Costume_Index', content: '/costume list', key: ['index'] },
  {
    id: 'e3',
    comment: 'Top_Corset',
    content: '[ITEM SPECIFICATION & SILHOUETTE]\nA boned satin corset.',
    key: ['corset'],
  },
]

globalThis.spindle = {
  log: { info() {}, warn() {}, error() {} },
  host: { capabilities: { 'frontend-session-routing-v1': 1 } },
  permissions: {
    has: (p) => granted.has(p),
    onDenied: (fn) => {
      deniedHandler = fn
    },
  },
  storage: {
    async getJson(path, opts) {
      if (operatorStore.has(path)) return JSON.parse(operatorStore.get(path))
      return (opts && opts.fallback) || {}
    },
    async setJson(path, value) {
      operatorStore.set(path, JSON.stringify(value))
    },
  },
  userStorage: {
    async getJson(path, opts) {
      if (store.has(path)) return JSON.parse(store.get(path))
      return (opts && opts.fallback) || {}
    },
    async setJson(path, value) {
      store.set(path, JSON.stringify(value))
    },
  },
  registerInterceptor(fn, priority) {
    interceptor = fn
    globalThis.__priority = priority
  },
  registerMacro() {},
  updateMacroValue(name, value) {
    macroValue = { name, value }
  },
  on() {
    return () => {}
  },
  onFrontendMessage(fn) {
    frontendHandler = fn
  },
  sendToFrontend(payload, userId, opts) {
    sentToFrontend.push({ payload, userId, opts })
  },
  toast: {
    success() {},
    info() {},
    warning() {},
    error() {},
  },
  chats: {
    async getActive() {
      return { id: 'chat1', character_id: 'char1', name: 'Test Chat' }
    },
  },
  characters: {
    async get(id) {
      return { id, name: 'Rem' }
    },
    async list() {
      return { data: [{ id: 'char1', name: 'Rem' }, { id: 'char2', name: 'Ram' }], total: 2 }
    },
  },
  chat: {
    async getMessages(chatId, opts) {
      return [
        { role: 'user', name: 'Subaru', content: 'You look nice.' },
        {
          role: 'assistant',
          name: 'Rem',
          content: 'She is wearing a black latex maid dress with a white frilled apron.',
        },
      ]
    },
  },
  generate: {
    async quiet() {
      return { content: 'Black latex maid dress, white frilled apron' }
    },
  },
  world_books: {
    async list() {
      return { data: worldBooks, total: worldBooks.length }
    },
    entries: {
      async list(bookId, opts) {
        const offset = (opts && opts.offset) || 0
        const limit = (opts && opts.limit) || 50
        return { data: worldEntries.slice(offset, offset + limit), total: worldEntries.length }
      },
    },
  },
}

export async function run() {
  await import('../dist/backend.js')
  const results = []
  const check = (name, cond, extra) => results.push({ name, ok: !!cond, extra })

  check('interceptor registered', typeof interceptor === 'function')
  check('interceptor priority set', globalThis.__priority === 95, String(globalThis.__priority))
  check('frontend handler registered', typeof frontendHandler === 'function')

  const rpc = (payload) =>
    new Promise((resolve) => {
      const requestId = 'test_' + Math.random()
      frontendHandler(Object.assign({ requestId }, payload), undefined, undefined)
      const wait = setInterval(() => {
        const found = sentToFrontend.find((s) => s.payload.requestId === requestId)
        if (found) {
          clearInterval(wait)
          resolve(found.payload)
        }
      }, 5)
      setTimeout(() => {
        clearInterval(wait)
        resolve(null)
      }, 2000)
    })

  // ---- init ----
  const init = await rpc({ type: 'pwm_init' })
  check('init returned state', init && init.state && init.state.enableInjection === true)
  check('init detected characters', init && init.characters.includes('Rem'), JSON.stringify(init && init.characters))
  check('init active character is Rem', init && init.activeCharacter === 'Rem', init && init.activeCharacter)

  // ---- save state with wardrobes ----
  const saveRes = await rpc({
    type: 'pwm_save_state',
    state: {
      currentLang: 'en',
      enableInjection: true,
      wardrobes: {
        Rem: { main: 'Heart Nurse Dress', top: '', bottom: '', legwear: '', modifiers: ['Sheer'] },
        Ram: { main: '', top: 'Corset', bottom: '', legwear: 'Stockings', modifiers: [] },
      },
      importedBooks: {},
    },
  })
  check('save acked', saveRes && saveRes.type === 'pwm_state_saved')

  // ---- interceptor injects depth-2 sheet ----
  const messages = [
    { role: 'system', content: 'SYSTEM PROMPT' },
    { role: 'user', content: 'm1', __isChatHistory: true },
    { role: 'assistant', content: 'm2', __isChatHistory: true },
    { role: 'user', content: 'm3', __isChatHistory: true },
    { role: 'assistant', content: 'm4', __isChatHistory: true },
  ]
  const out = await interceptor(messages, { chatId: 'chat1' })
  const outMessages = out.messages || out
  const injectedIdx = outMessages.findIndex((m) => String(m.content).includes('PARTY ATTIRE'))
  const noteIdx = outMessages.findIndex((m) => String(m.content).includes('OOC Scene Note'))
  check('interceptor injected attire sheet', injectedIdx > -1, JSON.stringify(outMessages.map((m) => String(m.content).slice(0, 24))))
  check('rich sheet contains Rem entry', injectedIdx > -1 && outMessages[injectedIdx].content.includes('### Rem:'))
  check('rich sheet includes catalog description', injectedIdx > -1 && outMessages[injectedIdx].content.includes('Heart Nurse Dress'))
  check('out-of-chat Ram is excluded', !outMessages.some((m) => String(m.content).includes('Ram:')))
  check('sheet ends with closing tag', injectedIdx > -1 && outMessages[injectedIdx].content.includes('[End Current Party Attire]'))
  const after = outMessages.length - 1 - noteIdx
  check('scene note has 2 messages after it (depth 2)', after === 2, `messagesAfter=${after} idx=${noteIdx}`)
  check('both breakdown blocks reported', out.breakdown && out.breakdown.length === 2, JSON.stringify(out.breakdown))

  // ---- injection off ----
  await rpc({
    type: 'pwm_save_state',
    state: {
      currentLang: 'en',
      enableInjection: false,
      wardrobes: { Rem: { main: 'X', top: '', bottom: '', legwear: '', modifiers: [] } },
      importedBooks: {},
    },
  })
  const out2 = await interceptor(messages, {})
  const out2Messages = out2.messages || out2
  check('injection toggle respected', !out2Messages.some((m) => String(m.content).includes('PARTY ATTIRE')))

  // restore
  await rpc({
    type: 'pwm_save_state',
    state: {
      currentLang: 'en',
      enableInjection: true,
      wardrobes: { Rem: { main: 'Heart Nurse Dress', top: '', bottom: '', legwear: '', modifiers: [] } },
      importedBooks: {},
    },
  })

  // ---- world book list ----
  const wbList = await rpc({ type: 'pwm_list_world_books' })
  check('world books listed', wbList && wbList.books && wbList.books.length === 1, JSON.stringify(wbList && wbList.books))

  // ---- world book import ----
  const importRes = await rpc({ type: 'pwm_import_world_book', bookId: 'wb1', bookName: 'Sensual Costumes' })
  check('import returned items', importRes && importRes.items && importRes.items.length === 2, `n=${importRes && importRes.items && importRes.items.length}`)
  const latexItem = importRes && importRes.items && importRes.items.find((i) => i.name.includes('Latex Maid'))
  check('imported item has thai name', latexItem && latexItem.th_name === 'ชุดเมดลาเท็กซ์', latexItem && latexItem.th_name)
  check('index entry skipped', importRes && !importRes.items.some((i) => i.name.toLowerCase().includes('index')))
  check('Top_ prefix maps to Tops', importRes && importRes.items.some((i) => i.category === 'Tops'))
  check('import persisted to storage', operatorStore.has('pwm_state_v1.json') && operatorStore.get('pwm_state_v1.json').includes('Sensual Costumes'))

  // ---- scan chat ----
  const scan = await rpc({ type: 'pwm_scan_chat', charName: 'Rem' })
  check('scan returned attire', scan && scan.detectedAttire === 'Black latex maid dress, white frilled apron', scan && scan.detectedAttire)
  check('scan returned char name', scan && scan.charName === 'Rem')

  // ---- toast passthrough ----
  const toastRes = await rpc({ type: 'pwm_toast', level: 'success', message: 'hi' })
  check('toast does not error', toastRes === null || toastRes.type !== 'pwm_error')

  return results
}

/**
 * Minimal DOM + ctx harness to smoke-test the PWM Lumiverse frontend bundle.
 * Not a browser — just enough fidelity to execute setup(), renders, and actions.
 */

class El {
  constructor(tag, id) {
    this.tagName = tag
    this.id = id || ''
    this._innerHTML = ''
    this.textContent = ''
    this.value = ''
    this.placeholder = ''
    this.disabled = false
    this.checked = false
    this.style = {}
    this.dataset = {}
    this._listeners = new Map()
    this.children = []
    this.classList = {
      _s: new Set(),
      add: (c) => this.classList._s.add(c),
      remove: (c) => this.classList._s.delete(c),
      toggle: (c) => (this.classList._s.has(c) ? this.classList._s.delete(c) : this.classList._s.add(c)),
      contains: (c) => this.classList._s.has(c),
    }
  }

  get innerHTML() {
    return this._innerHTML
  }

  set innerHTML(v) {
    this._innerHTML = String(v)
    // Auto-register any ids found in the HTML so querySelector('#id') works.
    const re = /id="([a-zA-Z0-9\-_]+)"/g
    let m
    while ((m = re.exec(this._innerHTML)) !== null) {
      if (!this._registry) this._registry = new Map()
      if (!this._registry.has(m[1])) {
        const child = new El('div', m[1])
        child._registry = this._registry
        this._registry.set(m[1], child)
      }
    }
  }

  addEventListener(type, fn) {
    if (!this._listeners.has(type)) this._listeners.set(type, [])
    this._listeners.get(type).push(fn)
  }

  removeEventListener() {}

  fire(type, evt) {
    const arr = this._listeners.get(type) || []
    for (const fn of arr) fn(Object.assign({ type, preventDefault() {}, target: this }, evt || {}))
  }

  querySelector(sel) {
    if (sel.startsWith('#')) {
      const id = sel.slice(1)
      if (this._registry && this._registry.has(id)) return this._registry.get(id)
      return null
    }
    return null
  }

  querySelectorAll() {
    return []
  }

  appendChild(c) {
    this.children.push(c)
    return c
  }

  closest() {
    return null
  }

  focus() {}
  remove() {}
}

const created = []

function makeCtx() {
  const backendMessages = []
  let backendHandler = null
  const sent = []

  const tabRoot = new El('div', 'tab-root')
  tabRoot._registry = new Map()

  const tab = {
    root: tabRoot,
    tabId: 'scoped_wardrobe',
    activate() {},
    setBadge() {},
    setTitle() {},
    setShortName() {},
    onActivate() {
      return () => {}
    },
    destroy() {},
  }

  const ctx = {
    host: { capabilities: { 'composer-v1': 1 } },
    dom: {
      addStyle() {
        return () => {}
      },
      cleanup() {},
      query() {
        return null
      },
    },
    onBackendMessage(fn) {
      backendHandler = fn
      return () => {}
    },
    sendToBackend(payload) {
      sent.push(payload)
      // Fake backend replies
      const reply = (obj) => setTimeout(() => backendHandler && backendHandler(obj), 0)
      switch (payload.type) {
        case 'pwm_init':
          reply({
            type: 'pwm_init_result',
            requestId: payload.requestId,
            state: {
              currentLang: 'en',
              enableInjection: true,
              wardrobes: { Rem: { main: 'Heart Nurse Dress', top: '', bottom: '', legwear: '', modifiers: ['Sheer'] } },
              importedBooks: {},
            },
            characters: ['Rem', 'Ram'],
            activeCharacter: 'Rem',
          })
          break
        case 'pwm_save_state':
          reply({ type: 'pwm_state_saved', requestId: payload.requestId, state: payload.state })
          break
        case 'pwm_detect_characters':
          reply({
            type: 'pwm_characters_result',
            requestId: payload.requestId,
            characters: ['Rem', 'Ram', 'Subaru'],
            activeCharacter: 'Rem',
          })
          break
        case 'pwm_list_world_books':
          reply({
            type: 'pwm_world_books_result',
            requestId: payload.requestId,
            books: [{ id: 'wb1', name: 'Sensual Costumes' }],
          })
          break
        case 'pwm_import_world_book':
          reply({
            type: 'pwm_import_world_book_result',
            requestId: payload.requestId,
            bookName: payload.bookName,
            items: [
              {
                id: 'Imported_Sensual Costumes_Costume_Test',
                name: 'Test Outfit',
                th_name: 'ชุดทดสอบ',
                category: 'Specialty Sets',
                desc: 'A test outfit.',
                th_desc: 'ชุดทดสอบ',
                source: 'imported',
                book: payload.bookName,
                keys: ['test outfit'],
              },
            ],
            state: null,
          })
          break
        case 'pwm_scan_chat':
          reply({
            type: 'pwm_scan_chat_result',
            requestId: payload.requestId,
            detectedAttire: 'Black latex maid dress, white frilled apron',
            charName: 'Rem',
          })
          break
        default:
          break
      }
    },
    ui: {
      registerDrawerTab() {
        return tab
      },
      registerInputBarAction() {
        return { onClick() {}, destroy() {} }
      },
      showModal() {
        const root = new El('div', 'modal-root')
        root._registry = new Map()
        return { root, dismiss() {}, setTitle() {}, onDismiss() { return () => {} } }
      },
      async showConfirm() {
        return { confirmed: true }
      },
    },
    composer: {
      getState() {
        return { mounted: true, chatId: 'c1', text: 'Hello there.' }
      },
      setText(v) {
        this._text = v
      },
      insertText(v) {
        this._text = v
      },
      focus() {},
    },
    uploads: {
      async pickFile() {
        return []
      },
    },
    events: {
      on() {
        return () => {}
      },
    },
  }

  return { ctx, sent, tabRoot }
}

export async function run() {
  const { ctx, sent, tabRoot } = makeCtx()
  const mod = await import('../dist/frontend.js')
  const teardown = mod.setup(ctx)

  await new Promise((r) => setTimeout(r, 50))

  const results = []
  const check = (name, cond, extra) => results.push({ name, ok: !!cond, extra })

  const grid = tabRoot.querySelector('#pwm-grid')
  const tabs = tabRoot.querySelector('#pwm-tabs')
  const sources = tabRoot.querySelector('#pwm-sources')
  const preview = tabRoot.querySelector('#pwm-preview')
  const party = tabRoot.querySelector('#pwm-party')
  const chars = tabRoot.querySelector('#pwm-char')
  const shelf = tabRoot.querySelector('#pwm-shelf')

  check('grid rendered cards', (grid.innerHTML.match(/pwm-item-card/g) || []).length > 50, `cards=${(grid.innerHTML.match(/pwm-item-card/g) || []).length}`)
  check('all 10 category tabs', (tabs.innerHTML.match(/pwm-tab /g) || []).length === 10)
  check('source buttons rendered', (sources.innerHTML.match(/pwm-source-btn/g) || []).length === 3)
  check('char select has Rem', chars.innerHTML.includes('Rem'))
  check('shelf select has All Imported', shelf.innerHTML.includes('All Imported Shelves'))
  check('preview shows loaded attire', preview.innerHTML.includes('Heart Nurse Dress'), preview.innerHTML.slice(0, 200))
  check('party summary shows Rem', party.innerHTML.includes('Rem'), party.innerHTML.slice(0, 200))
  check('init rpc was sent', sent.some((s) => s.type === 'pwm_init'))

  // --- simulate selecting an outfit card (delegated click on grid) ---
  const cardId = 'Costume_School_Swimsuit'
  const fakeCard = { dataset: { id: cardId } }
  const fakeEvent = { target: { closest: (selector) => selector === '.pwm-item-card' ? fakeCard : null } }
  grid.fire('click', fakeEvent)
  check('card selection updates preview', preview.innerHTML.includes('School Swimsuit'), preview.innerHTML.slice(0, 200))

  // --- save attire ---
  tabRoot.querySelector('#pwm-save').fire('click')
  await new Promise((r) => setTimeout(r, 20))
  const saveMsg = sent.filter((s) => s.type === 'pwm_save_state').pop()
  check('save persisted wardrobes', saveMsg && saveMsg.state.wardrobes['Rem'], JSON.stringify(saveMsg && saveMsg.state.wardrobes).slice(0, 200))
  check('party summary updated', party.innerHTML.includes('School Swimsuit'), party.innerHTML.slice(0, 300))

  // --- apply to composer ---
  tabRoot.querySelector('#pwm-apply').fire('click')
  await new Promise((r) => setTimeout(r, 20))
  check('composer got outfit tag', typeof ctx.composer._text === 'string' && ctx.composer._text.includes('is wearing [Outfit:'), ctx.composer._text)

  // --- search filter ---
  const search = tabRoot.querySelector('#pwm-search')
  search.value = 'latex'
  search.fire('input', { target: search })
  const latexCards = (grid.innerHTML.match(/pwm-item-card/g) || []).length
  check('search filters grid', latexCards > 0 && latexCards < 50, `latex cards=${latexCards}`)

  // --- language switch ---
  const lang = tabRoot.querySelector('#pwm-lang')
  lang.value = 'th'
  lang.fire('change', { target: lang })
  check('thai titles rendered', grid.innerHTML.includes('ชุด'), 'thai grid ok')
  check('thai tab labels', tabs.innerHTML.includes('ทั้งหมด'))

  // back to english
  lang.value = 'en'
  lang.fire('change', { target: lang })

  // --- AI scan flow ---
  tabRoot.querySelector('#pwm-scan').fire('click')
  await new Promise((r) => setTimeout(r, 60))
  const scanSave = sent.filter((s) => s.type === 'pwm_save_state').pop()
  check(
    'AI scan created RP shelf',
    scanSave && Object.keys(scanSave.state.importedBooks || {}).some((k) => k.includes('RP Captured')),
    JSON.stringify(Object.keys((scanSave && scanSave.state.importedBooks) || {})),
  )

  // --- world book import ---
  tabRoot.querySelector('#pwm-pick-world').fire('click')
  await new Promise((r) => setTimeout(r, 60))
  check('world book list requested', sent.some((s) => s.type === 'pwm_list_world_books'))

  // --- clear attire ---
  tabRoot.querySelector('#pwm-clear').fire('click')
  await new Promise((r) => setTimeout(r, 20))
  const clearSave = sent.filter((s) => s.type === 'pwm_save_state').pop()
  check('clear removed character', clearSave && !clearSave.state.wardrobes['Rem'], JSON.stringify(clearSave && clearSave.state.wardrobes))

  // --- teardown ---
  let teardownOk = false
  try {
    if (typeof teardown === 'function') teardown()
    teardownOk = true
  } catch (e) {
    teardownOk = false
  }
  check('teardown ran without throwing', teardownOk)

  return results
}

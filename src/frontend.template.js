/**
 * Party Wardrobe Manager (PWM) v1.5.3 — Lumiverse Spindle Frontend (plain JS, no build step)
 * Drawer tab UI + input bar launcher + composer integration.
 */

const PWM_STYLES = __STYLES__;

const EMBEDDED_CATALOG = __CATALOG__;

const UI_STRINGS = {
  en: {
    title: 'Party Wardrobe & Costume Manager',
    targetChar: 'Target Character:',
    addChar: '+ Add Char',
    searchPlaceholder: 'Search outfits, latex, sheer...',
    pickFromST: 'Pick from World Books',
    pickFromSTDesc: 'Import a Lumiverse world book as its own wardrobe shelf',
    uploadJson: 'Upload JSON',
    uploadJsonDesc: 'Upload a lorebook .json file from this device',
    aiScan: 'AI Scan Chat',
    aiScanning: 'AI Scanning...',
    sourceAll: 'All Items',
    sourceDefault: 'Default Sets (224)',
    sourceImported: 'Custom / Imported',
    bookFilter: 'Lorebook Shelf',
    allBooks: 'All Imported Shelves',
    deleteBook: 'Delete Shelf',
    deleteBookConfirm: 'Remove the lorebook shelf "{book}" and all its outfits?',
    stModalTitle: 'Pick from World Books',
    stModalDesc: 'Choose a world book to import as a dedicated wardrobe shelf:',
    noStBooks: 'No world books found. Create one in the World Book panel first.',
    importSuccess: 'Imported {n} outfits from "{book}" into its own shelf.',
    alreadyImported: 'Already imported',
    importBtn: 'Import to Shelf',
    reimportBtn: 'Re-sync Shelf',
    customAddedBook: 'RP Captured / Custom',
    applyChat: 'Apply to Chat Input',
    saveParty: 'Save to Character Attire Sheet',
    clearChar: 'Clear Attire',
    noOutfit: 'No outfit selected',
    partySummary: 'Party Attire Sheet (injected at Depth 2):',
    close: 'Close',
    catAll: 'All',
    catSpecialty: 'Specialty Sets',
    catTops: 'Tops',
    catBottoms: 'Bottoms',
    catDresses: 'Dresses',
    catFullbody: 'Full Body',
    catLegwear: 'Legwear',
    catDaywear: 'Miscellaneous',
    catStates: 'States & Situations',
    catAddons: 'Add-ons & Modifiers',
    injection: 'Depth-2 Attire Injection',
    noItems: 'No outfits found in this category or search.',
    scanEmpty: 'The AI found no specific clothing described for {char} in recent messages.',
    scanConfirm: 'AI detected attire for [{char}]:\n\n"{outfit}"\n\nSave it to the [{book}] shelf and equip it?',
    scanNeedChat: 'Open a chat first, then scan.',
    saved: 'Saved {char}\'s attire. The AI will remember it in the party sheet.',
    applied: 'Outfit tag inserted into the chat input.',
    copied: 'Outfit tag copied to clipboard.',
    needSelection: 'Select at least one outfit piece first.',
    saveChangePrompt: 'Saved. Insert the outfit-change action into chat now?',
    unequipPrompt: 'Attire cleared. Insert an unequip action into chat now?',
    removeCustomPrompt: 'Also remove {char} from the saved party member list?',
    unequipped: 'Unequipped {char}.',
    details: 'Outfit Details',
    selectItem: 'Select / Deselect',
    keywords: 'Keywords',
    invalidJson: 'Invalid lorebook JSON: {msg}',
    permWorldBooks: 'The "world_books" permission is not granted. Grant it in the Extensions panel.',
    permChat: 'The "chats" / "chat_mutation" permission is not granted.',
    permGen: 'The "generation" permission is not granted, so AI scan uses keyword fallback only.',
    addCharPrompt: 'New party character name:',
    deleteBookShort: 'Delete',
    loading: 'Loading...',
  },
  th: {
    title: 'ระบบตู้เสื้อผ้าและคอสตูมปาร์ตี้',
    targetChar: 'ตัวละครเป้าหมาย:',
    addChar: '+ เพิ่มตัวละคร',
    searchPlaceholder: 'ค้นหาชุด เช่น ลาเท็กซ์, ลูกไม้...',
    pickFromST: 'เลือกจากสมุดเวิลด์',
    pickFromSTDesc: 'นำเข้าสมุดเวิลด์เป็นชั้นวางชุดแยกเล่ม',
    uploadJson: 'อัปโหลด JSON',
    uploadJsonDesc: 'นำเข้าไฟล์ Lorebook .json จากเครื่องนี้',
    aiScan: 'AI สแกนชุดจากแชท',
    aiScanning: 'AI กำลังวิเคราะห์...',
    sourceAll: 'ทั้งหมด',
    sourceDefault: 'ชุดมาตรฐาน (224)',
    sourceImported: 'นำเข้า/แต่งเอง',
    bookFilter: 'ชั้นวางสมุดคอสตูม',
    allBooks: 'สมุดนำเข้าทั้งหมด',
    deleteBook: 'ลบชั้นวางนี้',
    deleteBookConfirm: 'ต้องการลบชั้นวางสมุด "{book}" พร้อมชุดทั้งหมดหรือไม่?',
    stModalTitle: 'เลือกสมุดเวิลด์',
    stModalDesc: 'เลือกสมุดเวิลด์เพื่อนำเข้าเป็นชั้นวางชุดเฉพาะเล่ม:',
    noStBooks: 'ไม่พบสมุดเวิลด์ กรุณาสร้างในแท็บ World Book ก่อน',
    importSuccess: 'นำเข้า {n} ชุดจาก "{book}" เข้าชั้นวางแยกสำเร็จ',
    alreadyImported: 'นำเข้าแล้ว',
    importBtn: 'นำเข้าสู่ตู้เสื้อผ้า',
    reimportBtn: 'ซิงค์ใหม่',
    customAddedBook: 'ชุดที่ AI สแกน / แต่งเอง',
    applyChat: 'ใส่ในช่องพิมพ์แชท',
    saveParty: 'บันทึกเป็นชุดประจำตัวละคร',
    clearChar: 'ล้างชุดออก',
    noOutfit: 'ยังไม่ได้เลือกชุด',
    partySummary: 'ตารางบันทึกชุดปาร์ตี้ (ฉีดเข้า Prompt ที่ Depth 2):',
    close: 'ปิด',
    catAll: 'ทั้งหมด',
    catSpecialty: 'ชุดพิเศษ/คอสเพลย์',
    catTops: 'ท่อนบน',
    catBottoms: 'ท่อนล่าง',
    catDresses: 'เดรส',
    catFullbody: 'บอดี้สูท',
    catLegwear: 'ถุงน่อง/ถุงเท้า',
    catDaywear: 'อื่น ๆ',
    catStates: 'สถานะ/สภาพ',
    catAddons: 'ส่วนเสริม/ตกแต่ง',
    injection: 'ฉีดชุดเข้า Prompt ที่ Depth 2',
    noItems: 'ไม่พบชุดในหมวดนี้',
    scanEmpty: 'AI ไม่พบการระบุเสื้อผ้าของ {char} ในข้อความล่าสุด',
    scanConfirm: 'AI ตรวจพบชุดของ [{char}]:\n\n"{outfit}"\n\nบันทึกเข้าชั้นวาง [{book}] และสวมใส่หรือไม่?',
    scanNeedChat: 'เปิดแชทก่อนแล้วค่อยสแกน',
    saved: 'บันทึกชุดของ {char} แล้ว AI จะจดจำชุดนี้ในตารางปาร์ตี้',
    applied: 'ใส่แท็กชุดลงในช่องพิมพ์แล้ว',
    copied: 'คัดลอกแท็กชุดไปยังคลิปบอร์ดแล้ว',
    needSelection: 'เลือกชุดอย่างน้อยหนึ่งชิ้นก่อน',
    saveChangePrompt: 'บันทึกแล้ว ต้องการใส่แอ็กชันเปลี่ยนชุดลงในแชทตอนนี้หรือไม่?',
    unequipPrompt: 'ล้างชุดแล้ว ต้องการใส่แอ็กชันถอดชุดลงในแชทหรือไม่?',
    removeCustomPrompt: 'ต้องการลบ {char} ออกจากรายชื่อปาร์ตี้ด้วยหรือไม่?',
    unequipped: 'ถอดชุดของ {char} แล้ว',
    details: 'รายละเอียดชุด',
    selectItem: 'เลือก / ยกเลิก',
    keywords: 'คำสำคัญ',
    invalidJson: 'ไฟล์ Lorebook JSON ไม่ถูกต้อง: {msg}',
    permWorldBooks: 'ยังไม่ได้อนุญาตสิทธิ์ "world_books" กรุณาอนุญาตในแผง Extensions',
    permChat: 'ยังไม่ได้อนุญาตสิทธิ์ "chats" / "chat_mutation"',
    permGen: 'ยังไม่ได้อนุญาตสิทธิ์ "generation" การสแกนจะใช้การค้นหาคำแทน',
    addCharPrompt: 'ชื่อตัวละครใหม่ในปาร์ตี้:',
    deleteBookShort: 'ลบ',
    loading: 'กำลังโหลด...',
  },
};

const CATEGORIES = [
  { id: 'All', key: 'catAll' },
  { id: 'Specialty Sets', key: 'catSpecialty' },
  { id: 'Tops', key: 'catTops' },
  { id: 'Bottoms', key: 'catBottoms' },
  { id: 'Dresses', key: 'catDresses' },
  { id: 'Full Body', key: 'catFullbody' },
  { id: 'Legwear', key: 'catLegwear' },
  { id: 'Miscellaneous', key: 'catDaywear' },
  { id: 'States & Situations', key: 'catStates' },
  { id: 'Add-ons & Modifiers', key: 'catAddons' },
];

const SHIRT_ICON =
  '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3 4 6v5l2 1v9h12v-9l2-1V6l-4-3-2 2h-4L8 3Z"/></svg>';

function esc(str) {
  if (str === null || str === undefined) return '';
  return String(str).replace(/[&<>"']/g, (m) => {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m];
  });
}

function parseLorebookEntriesClient(data, bookName) {
  const rawEntries = (data && (data.entries || data)) || {};
  const entriesList = Array.isArray(rawEntries) ? rawEntries : Object.values(rawEntries);
  const results = [];

  for (const e of entriesList) {
    if (!e) continue;
    const name = String(e.comment || e.name || '').trim();
    const content = String(e.content || '').trim();
    const keys = Array.isArray(e.key) ? e.key.map(String) : Array.isArray(e.keys) ? e.keys.map(String) : [];

    if (
      name.toLowerCase().includes('index') ||
      name.toLowerCase().includes('/costume') ||
      content.includes('/costume')
    ) {
      continue;
    }
    if (!name && !content) continue;

    let cat = 'Specialty Sets';
    if (content.includes('CATEGORY:')) {
      const match = content.match(/CATEGORY:\s*([^\n\]]+)/i);
      if (match) cat = match[1].trim();
    } else if (name.startsWith('Top_')) cat = 'Tops';
    else if (name.startsWith('Bottom_')) cat = 'Bottoms';
    else if (name.startsWith('Dress_')) cat = 'Dresses';
    else if (name.startsWith('Fullbody_')) cat = 'Full Body';
    else if (name.startsWith('Legwear_')) cat = 'Legwear';
    else if (name.startsWith('Misc_')) cat = 'Miscellaneous';
    else if (name.startsWith('State_')) cat = 'States & Situations';
    else if (name.startsWith('Addon_')) cat = 'Add-ons & Modifiers';

    cat = ({ 'Fullbody Suits': 'Full Body', 'Daywear & Misc': 'Miscellaneous', 'States & Conditions': 'States & Situations' })[cat] || cat

    let desc = content;
    if (content.includes('[ITEM SPECIFICATION & SILHOUETTE]\n')) {
      desc = content.split('[ITEM SPECIFICATION & SILHOUETTE]\n')[1].split('\n[')[0].trim();
    }

    const displayName =
      name
        .replace(/^(Costume_|Top_|Bottom_|Dress_|Fullbody_|Legwear_|Misc_|State_|Addon_)/i, '')
        .replace(/_/g, ' ')
        .trim() || 'Unnamed Outfit';

    const thKey = keys.find((k) => /[\u0E00-\u0E7F]/.test(k)) || '';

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
    });
  }

  return results;
}

export function setup(ctx) {
  const removeStyle = ctx.dom.addStyle(PWM_STYLES);

  const state = {
    currentLang: 'en',
    enableInjection: true,
    sourceFilter: 'default',
    activeBookFilter: 'all',
    activeCategory: 'All',
    searchQuery: '',
    activeCharacter: '',
    customPartyCharacters: [],
    characters: [],
    wardrobes: {},
    importedBooks: {},
    selectedMain: null,
    selectedTop: null,
    selectedBottom: null,
    selectedLegwear: null,
    selectedModifiers: new Set(),
  };

  /* ---------------------------------------------------------------- */
  /* Backend RPC                                                       */
  /* ---------------------------------------------------------------- */

  const pending = new Map();
  const listeners = new Map();

  function rpc(type, extra, timeoutMs) {
    return new Promise((resolve, reject) => {
      const requestId = `pwm_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
      const timer = setTimeout(() => {
        if (pending.has(requestId)) {
          pending.delete(requestId);
          reject(new Error('TIMEOUT'));
        }
      }, timeoutMs || 60000);

      pending.set(requestId, { resolve, reject, timer });
      try {
        ctx.sendToBackend(Object.assign({ type, requestId }, extra || {}));
      } catch (err) {
        clearTimeout(timer);
        pending.delete(requestId);
        reject(err);
      }
    });
  }

  function toast(level, message) {
    try {
      ctx.sendToBackend({ type: 'pwm_toast', level, message });
    } catch {
      /* ignore */
    }
  }

  function t(key, vars) {
    const lang = state.currentLang === 'th' ? 'th' : 'en';
    let text = (UI_STRINGS[lang] && UI_STRINGS[lang][key]) || UI_STRINGS.en[key] || key;
    if (vars) {
      for (const [k, v] of Object.entries(vars)) {
        text = text.split(`{${k}}`).join(String(v));
      }
    }
    return text;
  }

  /* ---------------------------------------------------------------- */
  /* State helpers                                                     */
  /* ---------------------------------------------------------------- */

  function serialize() {
    return {
      currentLang: state.currentLang,
      activeCharacter: state.activeCharacter,
      customPartyCharacters: state.customPartyCharacters,
      enableInjection: state.enableInjection,
      wardrobes: state.wardrobes,
      importedBooks: state.importedBooks,
    };
  }

  function persist() {
    rpc('pwm_save_state', { state: serialize() }).catch((err) => {
      if (err && err.message !== 'TIMEOUT') {
        toast('error', `Save failed: ${err.message}`);
      }
    });
  }

  function applyServerState(next) {
    if (!next) return;
    state.currentLang = next.currentLang === 'th' ? 'th' : 'en';
    state.enableInjection = next.enableInjection !== false;
    state.wardrobes = next.wardrobes || {};
    state.customPartyCharacters = Array.isArray(next.customPartyCharacters) ? next.customPartyCharacters : [];
    state.importedBooks = next.importedBooks || {};
  }

  function allOutfits() {
    const shelfKeys = Object.keys(state.importedBooks);

    if (state.sourceFilter === 'default') return EMBEDDED_CATALOG.slice();

    if (state.sourceFilter === 'imported') {
      if (state.activeBookFilter === 'all' || !shelfKeys.includes(state.activeBookFilter)) {
        const list = [];
        for (const key of shelfKeys) list.push(...(state.importedBooks[key] || []));
        return list;
      }
      return (state.importedBooks[state.activeBookFilter] || []).slice();
    }

    const combined = EMBEDDED_CATALOG.slice();
    if (state.activeBookFilter === 'all' || !shelfKeys.includes(state.activeBookFilter)) {
      for (const key of shelfKeys) combined.push(...(state.importedBooks[key] || []));
    } else {
      combined.push(...(state.importedBooks[state.activeBookFilter] || []));
    }
    return combined;
  }

  function isModifierCategory(cat) {
    return (
      cat === 'Add-ons & Modifiers' || cat === 'States & Situations' || cat === 'States & Conditions'
    );
  }

  function isSelected(item) {
    const cat = item.category;
    if (cat === 'Tops') return state.selectedTop === item.name;
    if (cat === 'Bottoms') return state.selectedBottom === item.name;
    if (cat === 'Legwear') return state.selectedLegwear === item.name;
    if (isModifierCategory(cat)) return state.selectedModifiers.has(item.name);
    return state.selectedMain === item.name;
  }

  function toggleItem(itemId) {
    const item = allOutfits().find((it) => it.id === itemId);
    if (!item) return;

    const name = item.name;
    const cat = item.category;

    if (cat === 'Tops') {
      state.selectedTop = state.selectedTop === name ? null : name;
      if (state.selectedTop) state.selectedMain = null;
    } else if (cat === 'Bottoms') {
      state.selectedBottom = state.selectedBottom === name ? null : name;
      if (state.selectedBottom) state.selectedMain = null;
    } else if (cat === 'Legwear') {
      state.selectedLegwear = state.selectedLegwear === name ? null : name;
    } else if (isModifierCategory(cat)) {
      if (state.selectedModifiers.has(name)) state.selectedModifiers.delete(name);
      else state.selectedModifiers.add(name);
    } else {
      state.selectedMain = state.selectedMain === name ? null : name;
      if (state.selectedMain) {
        state.selectedTop = null;
        state.selectedBottom = null;
      }
    }

    renderItems();
    renderPreview();
  }

  function selectedList() {
    const list = [];
    if (state.selectedMain) list.push(state.selectedMain);
    if (state.selectedTop) list.push(state.selectedTop);
    if (state.selectedBottom) list.push(state.selectedBottom);
    if (state.selectedLegwear) list.push(state.selectedLegwear);
    for (const m of state.selectedModifiers) list.push(m);
    return list;
  }

  function loadAttireIntoSelection(charName) {
    state.selectedMain = null;
    state.selectedTop = null;
    state.selectedBottom = null;
    state.selectedLegwear = null;
    state.selectedModifiers.clear();

    const w = state.wardrobes[charName];
    if (!w) return;
    state.selectedMain = w.main || null;
    state.selectedTop = w.top || null;
    state.selectedBottom = w.bottom || null;
    state.selectedLegwear = w.legwear || null;
    if (Array.isArray(w.modifiers)) w.modifiers.forEach((m) => state.selectedModifiers.add(m));
  }

  function mergeCharacters(detected) {
    const blocked = ['system', 'sillytavern system', 'you', 'user', 'assistant', 'narrator'];
    return Array.from(new Set([...(detected || []), ...state.customPartyCharacters, ...Object.keys(state.wardrobes)]))
      .filter((name) => name && !blocked.some((b) => name.toLowerCase().includes(b)));
  }

  /* ---------------------------------------------------------------- */
  /* DOM shell                                                         */
  /* ---------------------------------------------------------------- */

  let root = null;

  function shellHtml() {
    return `
      <div class="pwm-drawer-host">
        <div class="pwm-settings-bar">
          <label>
            <input type="checkbox" id="pwm-injection">
            <b id="pwm-injection-label"></b>
          </label>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
            <select id="pwm-lang" class="pwm-lang-switch">
              <option value="en">EN</option>
              <option value="th">ไทย</option>
            </select>
            <button type="button" class="pwm-btn pwm-btn-ai" id="pwm-scan"></button>
          </div>
        </div>

        <div class="pwm-source-bar">
          <div class="pwm-source-switch" id="pwm-sources"></div>
        </div>

        <div class="pwm-book-shelf-bar" id="pwm-shelf-bar">
          <div class="pwm-book-select-group">
            <label for="pwm-shelf"><b id="pwm-shelf-label"></b></label>
            <select id="pwm-shelf" class="pwm-book-select"></select>
          </div>
          <div class="pwm-book-btn-group">
            <button type="button" class="pwm-btn pwm-btn-sm pwm-btn-primary" id="pwm-pick-world"></button>
            <button type="button" class="pwm-btn pwm-btn-sm pwm-btn-secondary" id="pwm-upload"></button>
            <button type="button" class="pwm-btn pwm-btn-sm pwm-btn-danger" id="pwm-delete-shelf"></button>
          </div>
        </div>

        <div class="pwm-target-bar">
          <div class="pwm-char-select-wrap">
            <label for="pwm-char"><b id="pwm-char-label"></b></label>
            <select id="pwm-char" class="pwm-select"></select>
            <button type="button" class="pwm-btn pwm-btn-sm" id="pwm-add-char"></button>
          </div>
          <div class="pwm-search-box">
            <input type="text" id="pwm-search">
          </div>
        </div>

        <div class="pwm-inline-prompt" id="pwm-add-char-row" style="display:none">
          <input type="text" id="pwm-new-char" class="pwm-input" style="flex:1;min-width:140px">
          <button type="button" class="pwm-btn pwm-btn-sm pwm-btn-primary" id="pwm-new-char-ok"></button>
          <button type="button" class="pwm-btn pwm-btn-sm" id="pwm-new-char-cancel"></button>
        </div>

        <div class="pwm-tabs" id="pwm-tabs"></div>
        <div class="pwm-content" id="pwm-grid"></div>

        <div class="pwm-footer">
          <div class="pwm-preview-row" id="pwm-preview"></div>
          <div class="pwm-party-summary" id="pwm-party"></div>
          <div class="pwm-action-buttons">
            <button type="button" class="pwm-btn pwm-btn-secondary" id="pwm-clear"></button>
            <button type="button" class="pwm-btn pwm-btn-save" id="pwm-save"></button>
            <button type="button" class="pwm-btn pwm-btn-primary" id="pwm-apply"></button>
          </div>
        </div>
      </div>
    `;
  }

  function el(id) {
    return root ? root.querySelector(`#${id}`) : null;
  }

  function mount(target) {
    root = target;
    root.innerHTML = shellHtml();
    bindShell();
    renderAll();
  }

  function bindShell() {
    const langSel = el('pwm-lang');
    langSel.addEventListener('change', (e) => {
      state.currentLang = e.target.value === 'th' ? 'th' : 'en';
      persist();
      renderAll();
    });

    el('pwm-injection').addEventListener('change', (e) => {
      state.enableInjection = e.target.checked;
      persist();
    });

    el('pwm-scan').addEventListener('click', runScan);

    el('pwm-sources').addEventListener('click', (e) => {
      const btn = e.target.closest('.pwm-source-btn');
      if (!btn) return;
      state.sourceFilter = btn.dataset.source;
      if (state.sourceFilter === 'default') state.activeBookFilter = 'all';
      renderAll();
    });

    el('pwm-shelf').addEventListener('change', (e) => {
      state.activeBookFilter = e.target.value;
      renderAll();
    });

    el('pwm-pick-world').addEventListener('click', openWorldBookPicker);
    el('pwm-upload').addEventListener('click', uploadJson);
    el('pwm-delete-shelf').addEventListener('click', deleteShelf);

    el('pwm-char').addEventListener('change', (e) => {
      state.activeCharacter = e.target.value;
      persist();
      loadAttireIntoSelection(state.activeCharacter);
      renderItems();
      renderPreview();
    });

    el('pwm-add-char').addEventListener('click', () => {
      const row = el('pwm-add-char-row');
      row.style.display = row.style.display === 'none' ? 'flex' : 'none';
      const input = el('pwm-new-char');
      input.value = '';
      input.placeholder = t('addCharPrompt');
      if (row.style.display !== 'none') input.focus();
    });

    el('pwm-new-char-ok').addEventListener('click', commitNewChar);
    el('pwm-new-char-cancel').addEventListener('click', () => {
      el('pwm-add-char-row').style.display = 'none';
    });
    el('pwm-new-char').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        commitNewChar();
      }
    });

    el('pwm-search').addEventListener('input', (e) => {
      state.searchQuery = e.target.value.toLowerCase().trim();
      renderItems();
    });

    el('pwm-tabs').addEventListener('click', (e) => {
      const tab = e.target.closest('.pwm-tab');
      if (!tab) return;
      state.activeCategory = tab.dataset.cat;
      renderTabs();
      renderItems();
    });

    el('pwm-grid').addEventListener('click', (e) => {
      const card = e.target.closest('.pwm-item-card');
      if (!card) return;
      if (e.target.closest('.pwm-item-info-btn') || e.target.closest('.pwm-item-desc')) {
        const item = allOutfits().find((it) => it.id === card.dataset.id);
        if (item) openItemDetails(item);
        return;
      }
      toggleItem(card.dataset.id);
    });

    el('pwm-clear').addEventListener('click', clearAttire);
    el('pwm-save').addEventListener('click', saveAttire);
    el('pwm-apply').addEventListener('click', applyToComposer);
  }

  function commitNewChar() {
    const input = el('pwm-new-char');
    const name = (input.value || '').trim();
    if (!name) return;
    const blocked = ['system', 'sillytavern system', 'you', 'user', 'assistant', 'narrator'];
    if (blocked.some((b) => name.toLowerCase().includes(b))) return;
    if (!state.customPartyCharacters.includes(name)) state.customPartyCharacters.push(name);
    if (!state.characters.includes(name)) state.characters.push(name);
    state.activeCharacter = name;
    persist();
    loadAttireIntoSelection(name);
    el('pwm-add-char-row').style.display = 'none';
    renderChars();
    renderItems();
    renderPreview();
  }

  /* ---------------------------------------------------------------- */
  /* Renderers                                                         */
  /* ---------------------------------------------------------------- */

  function renderAll() {
    if (!root) return;
    renderLabels();
    renderSources();
    renderShelves();
    renderChars();
    renderTabs();
    renderItems();
    renderPreview();
    renderParty();
  }

  function renderLabels() {
    el('pwm-injection-label').textContent = t('injection');
    el('pwm-injection').checked = state.enableInjection;
    el('pwm-lang').value = state.currentLang;
    el('pwm-scan').textContent = `✨ ${t('aiScan')}`;
    el('pwm-shelf-label').textContent = `📚 ${t('bookFilter')}:`;
    el('pwm-pick-world').textContent = `📖 ${t('pickFromST')}`;
    el('pwm-upload').textContent = `⬆ ${t('uploadJson')}`;
    el('pwm-delete-shelf').textContent = `🗑 ${t('deleteBook')}`;
    el('pwm-char-label').textContent = t('targetChar');
    el('pwm-add-char').textContent = t('addChar');
    el('pwm-search').placeholder = t('searchPlaceholder');
    el('pwm-new-char-ok').textContent = 'Add';
    el('pwm-new-char-cancel').textContent = t('close');
    el('pwm-clear').textContent = `↺ ${t('clearChar')}`;
    el('pwm-save').textContent = `💾 ${t('saveParty')}`;
    el('pwm-apply').textContent = `➤ ${t('applyChat')}`;
  }

  function renderSources() {
    const totalImported = Object.values(state.importedBooks).reduce(
      (acc, list) => acc + (list ? list.length : 0),
      0,
    );
    const items = [
      { id: 'default', label: t('sourceDefault') },
      { id: 'imported', label: `${t('sourceImported')} (${totalImported})` },
      { id: 'all', label: t('sourceAll') },
    ];
    el('pwm-sources').innerHTML = items
      .map(
        (it) =>
          `<button type="button" class="pwm-source-btn ${
            state.sourceFilter === it.id ? 'pwm-source-active' : ''
          }" data-source="${esc(it.id)}">${esc(it.label)}</button>`,
      )
      .join('');
  }

  function renderShelves() {
    const bar = el('pwm-shelf-bar');
    bar.style.display = state.sourceFilter === 'default' ? 'none' : 'flex';

    const shelfKeys = Object.keys(state.importedBooks);
    const totalImported = shelfKeys.reduce(
      (acc, k) => acc + ((state.importedBooks[k] || []).length || 0),
      0,
    );

    if (state.sourceFilter === 'default' || !shelfKeys.includes(state.activeBookFilter)) {
      if (state.sourceFilter === 'default') state.activeBookFilter = 'all';
      else if (state.activeBookFilter !== 'all') state.activeBookFilter = 'all';
    }

    const options = [
      `<option value="all">🌐 ${esc(t('allBooks'))} (${totalImported})</option>`,
    ].concat(
      shelfKeys.map(
        (k) =>
          `<option value="${esc(k)}">📖 ${esc(k)} (${(state.importedBooks[k] || []).length})</option>`,
      ),
    );

    const sel = el('pwm-shelf');
    sel.innerHTML = options.join('');
    sel.value = state.activeBookFilter;

    el('pwm-delete-shelf').disabled = state.activeBookFilter === 'all';
  }

  function renderChars() {
    const sel = el('pwm-char');
    const names = state.characters.length ? state.characters : [];
    sel.innerHTML = names
      .map(
        (c) =>
          `<option value="${esc(c)}" ${state.activeCharacter === c ? 'selected' : ''}>${esc(c)}</option>`,
      )
      .join('');
    if (state.activeCharacter && names.includes(state.activeCharacter)) {
      sel.value = state.activeCharacter;
    }
  }

  function renderTabs() {
    el('pwm-tabs').innerHTML = CATEGORIES.map(
      (c) =>
        `<button type="button" class="pwm-tab ${
          state.activeCategory === c.id ? 'pwm-tab-active' : ''
        }" data-cat="${esc(c.id)}">${esc(t(c.key))}</button>`,
    ).join('');
  }

  function renderItems() {
    const container = el('pwm-grid');
    if (!container) return;

    const isThai = state.currentLang === 'th';
    const q = state.searchQuery;

    const filtered = allOutfits().filter((item) => {
      if (state.activeCategory !== 'All' && item.category !== state.activeCategory) return false;
      if (!q) return true;
      const haystack = [
        item.name,
        item.th_name,
        item.desc,
        item.th_desc,
        (item.keys || []).join(' '),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });

    if (!filtered.length) {
      container.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:40px;color:#64748b;">${esc(
        t('noItems'),
      )}</div>`;
      return;
    }

    container.innerHTML = filtered
      .map((item) => {
        const selected = isSelected(item);
        const displayName = isThai && item.th_name ? item.th_name : item.name;
        const displayDesc = isThai && item.th_desc ? item.th_desc : item.desc;
        const subName = isThai && item.th_name && item.th_name !== item.name ? item.name : '';
        const badgeClass = item.source === 'imported' ? 'pwm-badge-imported' : 'pwm-badge-default';
        const badgeLabel = item.source === 'imported' ? item.book || 'Custom' : 'Default';

        return `
          <div class="pwm-item-card ${selected ? 'pwm-selected' : ''}" data-id="${esc(item.id)}">
            <div class="pwm-item-header">
              <span class="pwm-item-title">${selected ? '✓ ' : ''}${esc(displayName)}</span>
              <div class="pwm-item-header-actions">
                <button type="button" class="pwm-item-info-btn" title="${esc(t('details'))}">ⓘ ${esc(t('details'))}</button>
                <span class="pwm-item-badge ${badgeClass}">${esc(badgeLabel)}</span>
              </div>
            </div>
            ${subName ? `<div class="pwm-item-subname">${esc(subName)}</div>` : ''}
            <div class="pwm-item-desc" title="${esc(t('details'))}">${esc(displayDesc)}</div>
          </div>
        `;
      })
      .join('');
  }

  function renderPreview() {
    const preview = el('pwm-preview');
    if (!preview) return;
    const list = selectedList();
    const charName = state.activeCharacter || 'Target';

    if (!list.length) {
      preview.innerHTML = `<span><b>${esc(charName)}:</b> <i>${esc(t('noOutfit'))}</i></span>`;
      return;
    }

    preview.innerHTML =
      `<span><b>${esc(charName)}:</b></span>` +
      list.map((p) => `<span class="pwm-preview-tag">${esc(p)}</span>`).join('');
  }

  function renderParty() {
    const box = el('pwm-party');
    if (!box) return;
    const chars = Object.keys(state.wardrobes);

    if (!chars.length) {
      box.innerHTML = `<span>👥 <b>${esc(t('partySummary'))}</b> —</span>`;
      return;
    }

    box.innerHTML =
      `<span style="font-weight:600;color:#cbd5e1;">👥 ${esc(t('partySummary'))}</span>` +
      chars
        .map((c) => {
          const w = state.wardrobes[c] || {};
          const pieces = [];
          if (w.main) pieces.push(w.main);
          if (w.top) pieces.push(w.top);
          if (w.bottom) pieces.push(w.bottom);
          if (w.legwear) pieces.push(w.legwear);
          if (Array.isArray(w.modifiers) && w.modifiers.length) pieces.push(...w.modifiers);
          const str = pieces.length ? pieces.join(' + ') : 'Default';
          return `<span class="pwm-party-item"><b>${esc(c)}:</b> [${esc(str)}]</span>`;
        })
        .join(' ');
  }

  /* ---------------------------------------------------------------- */
  /* Actions                                                           */
  /* ---------------------------------------------------------------- */

  async function saveAttire() {
    const char = state.activeCharacter;
    if (!char) return;
    const list = selectedList();
    if (!list.length) {
      delete state.wardrobes[char];
      persist();
      renderParty();
      toast('success', t('unequipped', { char }));
      await offerUnequip(char);
      return;
    }

    state.wardrobes[char] = {
      main: state.selectedMain || '', top: state.selectedTop || '', bottom: state.selectedBottom || '',
      legwear: state.selectedLegwear || '', modifiers: Array.from(state.selectedModifiers),
    };
    persist();
    renderParty();
    toast('success', t('saved', { char }));
    const { confirmed } = await ctx.ui.showConfirm({ title: t('saveParty'), message: t('saveChangePrompt'), variant: 'info' });
    if (confirmed) applyToComposer();
  }

  function insertComposerTag(tag) {
    if (composerAvailable()) {
      try {
        const current = ctx.composer.getState();
        if (current && current.mounted) {
          ctx.composer.setText(current.text && !current.text.includes(tag.trim()) ? tag + current.text : current.text || tag);
          ctx.composer.focus();
          toast('success', t('applied'));
          return true;
        }
      } catch { /* use clipboard */ }
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(tag).then(() => toast('info', t('copied')), () => toast('error', 'Clipboard write failed.'));
      return true;
    }
    toast('warning', t('scanNeedChat'));
    return false;
  }

  async function offerUnequip(char) {
    const { confirmed } = await ctx.ui.showConfirm({ title: t('clearChar'), message: t('unequipPrompt'), variant: 'info' });
    if (confirmed) insertComposerTag(`*[${char} takes off the outfit and changes back to normal clothes]*\n`);
  }

  async function clearAttire() {
    const char = state.activeCharacter;
    if (!char) return;
    delete state.wardrobes[char];
    state.selectedMain = null; state.selectedTop = null; state.selectedBottom = null; state.selectedLegwear = null;
    state.selectedModifiers.clear();
    if (state.customPartyCharacters.includes(char)) {
      const { confirmed } = await ctx.ui.showConfirm({ title: t('clearChar'), message: t('removeCustomPrompt', { char }), variant: 'danger' });
      if (confirmed) {
        state.customPartyCharacters = state.customPartyCharacters.filter((c) => c !== char);
        state.characters = state.characters.filter((c) => c !== char);
        state.activeCharacter = state.characters[0] || '';
        loadAttireIntoSelection(state.activeCharacter);
      }
    }
    persist();
    renderAll();
    await offerUnequip(char);
  }

  function openItemDetails(item) {
    const thai = state.currentLang === 'th';
    const name = thai && item.th_name ? item.th_name : item.name;
    const desc = thai && item.th_desc ? item.th_desc : item.desc;
    const modal = ctx.ui.showModal({ title: `${t('details')}: ${name}`, width: 620, maxHeight: 680 });
    modal.root.innerHTML = `<div class="pwm-detail-body">
      <div class="pwm-detail-meta"><span class="pwm-detail-tag">${esc(item.category)}</span><span class="pwm-detail-tag">${esc(item.book || 'Default')}</span></div>
      <div class="pwm-detail-text">${esc(desc).replace(/\n/g, '<br>')}</div>
      ${(item.keys || []).length ? `<div class="pwm-detail-keywords"><b>${esc(t('keywords'))}:</b> ${(item.keys || []).map((k) => `<span class="pwm-detail-kw-chip">${esc(k)}</span>`).join('')}</div>` : ''}
      <div class="pwm-detail-actions"><button type="button" class="pwm-btn pwm-btn-save" id="pwm-detail-select">${esc(t('selectItem'))}</button><button type="button" class="pwm-btn pwm-btn-primary" id="pwm-detail-apply">${esc(t('applyChat'))}</button></div>
    </div>`;
    modal.root.querySelector('#pwm-detail-select').addEventListener('click', () => { toggleItem(item.id); modal.dismiss(); });
    modal.root.querySelector('#pwm-detail-apply').addEventListener('click', () => { if (!isSelected(item)) toggleItem(item.id); applyToComposer(); modal.dismiss(); });
  }

  function composerAvailable() {
    const composer = ctx.composer;
    const caps = (ctx.host && ctx.host.capabilities) || {};
    return Boolean(composer) && Number(caps['composer-v1'] || 0) >= 1;
  }

  function applyToComposer() {
    const char = state.activeCharacter || 'She';
    const list = selectedList();
    if (!list.length) { toast('warning', t('needSelection')); return; }
    insertComposerTag(`*[${char}] is wearing [Outfit: ${list.join(' + ')}]*\n`);
  }

  async function runScan() {
    const btn = el('pwm-scan');
    const original = btn.textContent;
    btn.disabled = true;
    btn.textContent = `⏳ ${t('aiScanning')}`;

    try {
      const res = await rpc('pwm_scan_chat', { charName: state.activeCharacter || '' }, 120000);
      const detected = (res.detectedAttire || '').trim();

      if (!detected) {
        toast('warning', t('scanEmpty', { char: res.charName || state.activeCharacter }));
        return;
      }

      const shelfName = t('customAddedBook');
      const { confirmed } = await ctx.ui.showConfirm({
        title: t('aiScan'),
        message: t('scanConfirm', { char: res.charName, outfit: detected, book: shelfName }),
        variant: 'info',
        confirmLabel: t('importBtn'),
      });

      if (!confirmed) return;

      if (!state.importedBooks[shelfName]) state.importedBooks[shelfName] = [];
      const newItem = {
        id: `RP_${Date.now()}`,
        name: detected,
        th_name: detected,
        category: 'Specialty Sets',
        desc: `Captured dynamically from roleplay dialogue: "${detected}"`,
        th_desc: `บันทึกชุดอัตโนมัติจากบทสนทนา: "${detected}"`,
        source: 'imported',
        book: shelfName,
        keys: [detected.toLowerCase()],
      };
      state.importedBooks[shelfName].push(newItem);

      state.sourceFilter = 'imported';
      state.activeBookFilter = shelfName;
      state.activeCharacter = res.charName || state.activeCharacter;
      state.selectedMain = detected;
      state.selectedTop = null;
      state.selectedBottom = null;
      state.selectedLegwear = null;
      state.selectedModifiers.clear();

      state.wardrobes[state.activeCharacter] = {
        main: detected,
        top: '',
        bottom: '',
        legwear: '',
        modifiers: [],
      };

      persist();
      renderAll();
      toast('success', t('saved', { char: state.activeCharacter }));
    } catch (err) {
      const msg = (err && err.message) || 'Scan failed';
      if (msg === 'NO_ACTIVE_CHAT') toast('warning', t('scanNeedChat'));
      else if (msg === 'NO_MESSAGES') toast('warning', t('scanNeedChat'));
      else if (msg.indexOf('PERMISSION_DENIED') === 0) toast('error', t('permChat'));
      else toast('error', msg);
    } finally {
      btn.disabled = false;
      btn.textContent = original;
    }
  }

  async function openWorldBookPicker() {
    const modal = ctx.ui.showModal({ title: t('stModalTitle'), width: 560, maxHeight: 620 });
    modal.root.innerHTML = `
      <div style="display:flex;flex-direction:column;gap:10px;">
        <p style="margin:0;font-size:12px;color:var(--lumiverse-text-muted);">${esc(t('stModalDesc'))}</p>
        <div id="pwm-wb-list" style="display:flex;flex-direction:column;gap:8px;max-height:440px;overflow-y:auto;">
          <div style="text-align:center;padding:20px;color:var(--lumiverse-text-muted);">${esc(t('loading'))}</div>
        </div>
      </div>
    `;

    const listEl = modal.root.querySelector('#pwm-wb-list');

    try {
      const res = await rpc('pwm_list_world_books', {}, 30000);
      if (res.error === 'PERMISSION_DENIED:world_books') {
        listEl.innerHTML = `<div style="padding:16px;color:#f87171;">${esc(t('permWorldBooks'))}</div>`;
        return;
      }

      const books = res.books || [];
      if (!books.length) {
        listEl.innerHTML = `<div style="text-align:center;padding:20px;color:var(--lumiverse-text-muted);">${esc(
          t('noStBooks'),
        )}</div>`;
        return;
      }

      listEl.innerHTML = books
        .map((b) => {
          const imported = Boolean(state.importedBooks[b.name]);
          const count = imported ? state.importedBooks[b.name].length : 0;
          return `
            <div class="pwm-st-book-row">
              <div class="pwm-st-book-info">
                <span class="pwm-st-book-title">📖 ${esc(b.name)}</span>
                ${
                  imported
                    ? `<span class="pwm-st-book-badge">${esc(t('alreadyImported'))} (${count})</span>`
                    : ''
                }
              </div>
              <button type="button" class="pwm-btn pwm-btn-sm ${
                imported ? 'pwm-btn-secondary' : 'pwm-btn-primary'
              }" data-book-id="${esc(b.id)}" data-book-name="${esc(b.name)}">
                ${esc(imported ? t('reimportBtn') : t('importBtn'))}
              </button>
            </div>
          `;
        })
        .join('');

      listEl.addEventListener('click', async (e) => {
        const btn = e.target.closest('button[data-book-id]');
        if (!btn) return;

        const bookId = btn.dataset.bookId;
        const bookName = btn.dataset.bookName;
        const prev = btn.textContent;
        btn.disabled = true;
        btn.textContent = t('loading');

        try {
          const res2 = await rpc('pwm_import_world_book', { bookId, bookName }, 120000);
          if (res2.error) {
            toast('error', res2.error);
            btn.disabled = false;
            btn.textContent = prev;
            return;
          }

          state.importedBooks[bookName] = res2.items || [];
          if (res2.state) applyServerState(res2.state);
          state.sourceFilter = 'imported';
          state.activeBookFilter = bookName;

          renderAll();
          modal.dismiss();
          toast('success', t('importSuccess', { n: (res2.items || []).length, book: bookName }));
        } catch (err) {
          toast('error', (err && err.message) || 'Import failed');
          btn.disabled = false;
          btn.textContent = prev;
        }
      });
    } catch (err) {
      listEl.innerHTML = `<div style="padding:16px;color:#f87171;">${esc(
        (err && err.message) || 'Failed to load world books',
      )}</div>`;
    }
  }

  async function uploadJson() {
    if (!ctx.uploads || typeof ctx.uploads.pickFile !== 'function') {
      toast('error', 'File picker unavailable on this host.');
      return;
    }

    let files;
    try {
      files = await ctx.uploads.pickFile({
        accept: ['.json', 'application/json'],
        multiple: false,
        maxSizeBytes: 25 * 1024 * 1024,
      });
    } catch (err) {
      toast('error', (err && err.message) || 'File read failed');
      return;
    }

    const file = files && files[0];
    if (!file) return;

    try {
      const text = new TextDecoder().decode(file.bytes);
      const data = JSON.parse(text);
      const bookName = file.name.replace(/\.json$/i, '');
      const parsed = parseLorebookEntriesClient(data, bookName);

      if (!parsed.length) {
        toast('warning', 'No outfit entries found in that file.');
        return;
      }

      state.importedBooks[bookName] = parsed;
      state.sourceFilter = 'imported';
      state.activeBookFilter = bookName;

      persist();
      renderAll();
      toast('success', t('importSuccess', { n: parsed.length, book: bookName }));
    } catch (err) {
      toast('error', t('invalidJson', { msg: (err && err.message) || 'parse error' }));
    }
  }

  async function deleteShelf() {
    if (state.activeBookFilter === 'all') return;
    const book = state.activeBookFilter;

    const { confirmed } = await ctx.ui.showConfirm({
      title: t('deleteBook'),
      message: t('deleteBookConfirm', { book }),
      variant: 'danger',
      confirmLabel: t('deleteBookShort'),
    });

    if (!confirmed) return;

    delete state.importedBooks[book];
    state.activeBookFilter = 'all';
    persist();
    renderAll();
  }

  /* ---------------------------------------------------------------- */
  /* Backend messages                                                  */
  /* ---------------------------------------------------------------- */

  const unsubBackend = ctx.onBackendMessage((payload) => {
    if (!payload) return;

    if (payload.requestId) {
      const entry = pending.get(payload.requestId);
      if (entry) {
        clearTimeout(entry.timer);
        pending.delete(payload.requestId);
        if (payload.type === 'pwm_error') {
          entry.reject(new Error(payload.error || 'Backend error'));
        } else {
          entry.resolve(payload);
        }
      }
      return;
    }

    if (payload.type === 'pwm_state_saved' && payload.state) {
      applyServerState(payload.state);
    }
  });

  /* ---------------------------------------------------------------- */
  /* Placement registration                                            */
  /* ---------------------------------------------------------------- */

  const tab = ctx.ui.registerDrawerTab({
    id: 'wardrobe',
    title: 'Party Wardrobe Manager',
    shortName: 'Wardrobe',
    description: 'Manage character outfits, lorebook shelves, and the party attire sheet',
    keywords: ['wardrobe', 'outfit', 'costume', 'clothes', 'attire', 'party'],
    headerTitle: 'Wardrobe',
    iconSvg: SHIRT_ICON,
  });

  mount(tab.root);

  let inputAction = null;
  try {
    inputAction = ctx.ui.registerInputBarAction({
      id: 'open-wardrobe',
      label: 'Open Wardrobe Manager',
      iconSvg:
        '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3 4 6v5l2 1v9h12v-9l2-1V6l-4-3-2 2h-4L8 3Z"/></svg>',
    });
    inputAction.onClick(() => {
      try {
        tab.activate();
      } catch {
        /* ignore */
      }
    });
  } catch {
    /* input bar actions unavailable on older hosts */
  }

  const unsubActivate = tab.onActivate(() => {
    rpc('pwm_detect_characters', {}, 20000)
      .then((res) => {
        if (res.characters) {
          state.characters = mergeCharacters(res.characters);
          if (!state.activeCharacter && res.activeCharacter) {
            state.activeCharacter = res.activeCharacter;
            loadAttireIntoSelection(state.activeCharacter);
          }
          renderChars();
          renderItems();
          renderPreview();
        }
      })
      .catch(() => {});
  });

  // Initial load
  rpc('pwm_init', {}, 30000)
    .then((res) => {
      applyServerState(res.state);
      state.characters = mergeCharacters(res.characters || []);
      const saved = res.state && res.state.activeCharacter;
      state.activeCharacter = (saved && state.characters.includes(saved)) ? saved : (state.activeCharacter || res.activeCharacter || state.characters[0] || '');
      loadAttireIntoSelection(state.activeCharacter);
      renderAll();
    })
    .catch((err) => {
      if (err && err.message === 'TIMEOUT') {
        toast('warning', 'Wardrobe backend did not respond. Check that the extension is enabled.');
      }
    });

  return () => {
    try {
      unsubBackend();
    } catch {
      /* ignore */
    }
    try {
      unsubActivate();
    } catch {
      /* ignore */
    }
    try {
      if (inputAction) inputAction.destroy();
    } catch {
      /* ignore */
    }
    try {
      tab.destroy();
    } catch {
      /* ignore */
    }
    try {
      removeStyle();
    } catch {
      /* ignore */
    }
    try {
      ctx.dom.cleanup();
    } catch {
      /* ignore */
    }
  };
}

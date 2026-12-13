/* Module Ville des Maths 3D :
 * 1) Moteur déterministe de Duel + encodage/décodage des codes de résultat à distance (R-...)
 * 2) Transfert de progression entre appareils par code (LABO-...), 100 % statique, zéro donnée personnelle.
 */
(function (root) {
  'use strict';

  const DUEL_ROUNDS = 3;
  const DUEL_ABC = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
  const DUEL_DL = { all: 'A', maths: 'M', physique: 'P', chimie: 'C' };
  const DUEL_LD = { A: 'all', M: 'maths', P: 'physique', C: 'chimie' };

  function mulberry(a) {
    return () => {
      a |= 0;
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function hashStr(t) {
    let h = 2166136261;
    const s = String(t || '');
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function withSeed(seed, fn) {
    const R = Math.random;
    Math.random = mulberry(seed);
    try { return fn(); } finally { Math.random = R; }
  }

  function newDuelCode(dept, level) {
    let c = '';
    for (let i = 0; i < 4; i++) c += DUEL_ABC[Math.floor(Math.random() * DUEL_ABC.length)];
    return `${DUEL_DL[dept] || 'A'}${level}-${c}`;
  }

  function parseDuelCode(t) {
    const m = String(t || '').toUpperCase().replace(/[^A-Z0-9]/g, '').match(/^([AMPC])([1-5])([2-9A-HJKMNP-Z]{4})$/);
    if (!m) return null;
    return { code: `${m[1]}${m[2]}-${m[3]}`, dept: DUEL_LD[m[1]], level: +m[2] };
  }

  function b64uEnc(str) {
    const bytes = new TextEncoder().encode(str);
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function b64uDec(b64u) {
    let b64 = String(b64u || '').replace(/-/g, '+').replace(/_/g, '/');
    while (b64.length % 4) b64 += '=';
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }

  function chk2(str) {
    return (hashStr('labo:' + str) % 1296).toString(36).toUpperCase().padStart(2, '0');
  }

  function chk4(str) {
    return (hashStr('save:' + str) % 1679616).toString(36).toUpperCase().padStart(4, '0');
  }

  /* ---- Codes de résultat pour Duel sur deux appareils (R-...) ---- */
  function cleanPseudo(name) {
    return String(name || '').replace(/[|~\r\n\t]/g, ' ').trim().slice(0, 14);
  }

  function encodeResultCode(code, name, scores) {
    const pc = parseDuelCode(code);
    if (!pc || !Array.isArray(scores) || scores.length < 1) return '';
    const sc = scores.slice(0, DUEL_ROUNDS).map(v => Math.max(0, Math.min(9999, Math.round(+v || 0))));
    const core = `${pc.code}|${cleanPseudo(name)}|${sc.join(',')}`;
    return 'R-' + b64uEnc(`${core}|${chk2(core)}`);
  }

  function decodeResultCode(raw) {
    if (!raw || typeof raw !== 'string') return null;
    const clean = raw.trim().replace(/\s+/g, '');
    if (!clean.startsWith('R-') || clean.length > 160) return null;
    try {
      const text = b64uDec(clean.slice(2));
      const parts = text.split('|');
      if (parts.length !== 4) return null;
      const core = parts.slice(0, 3).join('|');
      if (parts[3] !== chk2(core)) return null;
      const pc = parseDuelCode(parts[0]);
      if (!pc) return null;
      const sc = parts[2].split(',').map(x => Number(x));
      if (sc.length < 1 || sc.length > DUEL_ROUNDS || !sc.every(n => Number.isInteger(n) && n >= 0 && n <= 9999)) return null;
      return {
        code: pc.code,
        dept: pc.dept,
        level: pc.level,
        name: cleanPseudo(parts[1]),
        scores: sc,
        total: sc.reduce((a, b) => a + b, 0)
      };
    } catch (_) {
      return null;
    }
  }

  /* ---- Codes de transfert de progression entre appareils (LABO-...) ----
   * Aucune donnée personnelle : uniquement étoiles, scores, étoiles du savoir, fiches lues et records. */
  function exportSave(save) {
    if (!save || typeof save !== 'object') return '';
    const st = [];
    const stars = save.stars || {};
    const pts = save.pts || {};
    for (const id of Object.keys(stars)) {
      const s = Math.max(0, Math.min(3, Math.round(+stars[id] || 0)));
      if (s > 0) st.push([String(id).slice(0, 12), s, Math.max(0, Math.min(9999, Math.round(+pts[id] || 0)))]);
    }
    const kn = Array.isArray(save.know)
      ? Array.from(new Set(save.know.map(n => Math.round(+n)).filter(n => Number.isInteger(n) && n >= 0 && n < 50)))
      : [];
    const rd = save.read && typeof save.read === 'object'
      ? Object.keys(save.read).filter(k => save.read[k]).map(k => String(k).slice(0, 12))
      : [];
    const payload = {
      v: 1,
      st,
      kn,
      rd,
      in: [
        Math.max(0, Math.round(+save.infBest || 0)),
        Math.max(0, Math.round(+save.infCount || 0)),
        Math.max(0, Math.round(+save.infPts || 0)),
        Math.max(0, Math.round(+save.infStreak || 0))
      ],
      dy: Math.max(0, Math.round((save.daily && +save.daily.totalDays) || 0)),
      vh: ['taxi', 'bus', 'ev', 'labo'].includes(save.veh) ? save.veh : 'taxi'
    };
    const b64 = b64uEnc(JSON.stringify(payload));
    return `LABO-${b64}.${chk4(b64)}`;
  }

  function importSave(raw, validIds) {
    if (!raw || typeof raw !== 'string') return null;
    const clean = raw.trim().replace(/\s+/g, '');
    if (!clean.startsWith('LABO-') || clean.length > 8000) return null;
    const dot = clean.lastIndexOf('.');
    if (dot < 8) return null;
    const b64 = clean.slice(5, dot);
    const sig = clean.slice(dot + 1).toUpperCase();
    if (sig !== chk4(b64)) return null;
    try {
      const obj = JSON.parse(b64uDec(b64));
      if (!obj || obj.v !== 1 || !Array.isArray(obj.st)) return null;
      const allow = validIds ? new Set(validIds) : null;
      const stars = {}, pts = {};
      for (const row of obj.st) {
        if (!Array.isArray(row) || row.length < 2) continue;
        const id = String(row[0]);
        if (allow && !allow.has(id)) continue;
        const s = Math.round(+row[1]);
        const p = Math.max(0, Math.min(9999, Math.round(+row[2] || 0)));
        if (s >= 1 && s <= 3) { stars[id] = s; pts[id] = p; }
      }
      const know = Array.isArray(obj.kn)
        ? Array.from(new Set(obj.kn.map(n => Math.round(+n)).filter(n => Number.isInteger(n) && n >= 0 && n < 50)))
        : [];
      const read = {};
      if (Array.isArray(obj.rd)) {
        for (const k of obj.rd) if (typeof k === 'string' && k.length <= 16) read[k] = 1;
      }
      const inf = Array.isArray(obj.in) ? obj.in.map(v => Math.max(0, Math.round(+v || 0))) : [0, 0, 0, 0];
      return {
        stars,
        pts,
        know,
        read,
        infBest: inf[0] || 0,
        infCount: inf[1] || 0,
        infPts: inf[2] || 0,
        infStreak: inf[3] || 0,
        dailyTotal: Math.max(0, Math.round(+obj.dy || 0)),
        veh: ['taxi', 'bus', 'ev', 'labo'].includes(obj.vh) ? obj.vh : 'taxi'
      };
    } catch (_) {
      return null;
    }
  }

  function mergeSave(save, imp) {
    if (!save || !imp) return 0;
    let gainedStars = 0;
    for (const id of Object.keys(imp.stars)) {
      const prev = save.stars[id] || 0;
      const next = Math.max(prev, imp.stars[id]);
      if (next > prev) gainedStars += (next - prev);
      save.stars[id] = next;
      save.pts[id] = Math.max(save.pts[id] || 0, imp.pts[id] || 0);
    }
    const knowSet = new Set(Array.isArray(save.know) ? save.know : []);
    for (const k of imp.know) knowSet.add(k);
    save.know = Array.from(knowSet).sort((a, b) => a - b);
    if (!save.read || typeof save.read !== 'object') save.read = {};
    for (const k of Object.keys(imp.read)) save.read[k] = 1;
    save.infBest = Math.max(save.infBest || 0, imp.infBest || 0);
    save.infCount = Math.max(save.infCount || 0, imp.infCount || 0);
    save.infPts = Math.max(save.infPts || 0, imp.infPts || 0);
    save.infStreak = Math.max(save.infStreak || 0, imp.infStreak || 0);
    if (!save.daily || typeof save.daily !== 'object') save.daily = { date: '', done: [], totalDays: 0 };
    save.daily.totalDays = Math.max(save.daily.totalDays || 0, imp.dailyTotal || 0);
    return gainedStars;
  }

  const duelApi = {
    DUEL_ROUNDS, DUEL_ABC, DUEL_DL, DUEL_LD,
    mulberry, hashStr, withSeed, newDuelCode, parseDuelCode,
    encodeResultCode, decodeResultCode
  };
  const saveApi = { exportSave, importSave, mergeSave };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { VilleDuelCodes: duelApi, VilleSaveCode: saveApi };
  } else {
    root.VilleDuelCodes = duelApi;
    root.VilleSaveCode = saveApi;
  }
})(typeof self !== 'undefined' ? self : this);

// Gmail y Google Calendar en solo lectura, directamente entre este teléfono y Google, con la librería oficial de acceso.
// Cada pase dura una hora, vive solo mientras la app está abierta y no se escribe en la base de datos ni en las copias.
// Con servidor propio, el pase nuevo lo pide sola la app; sin él, hace falta un toque. El correo nunca pasa por el servidor.
// Guías: developers.google.com/identity/oauth2/web/guides/use-token-model · /workspace/gmail/api · /workspace/calendar/api
(() => {
  const GMAIL = 'https://www.googleapis.com/auth/gmail.readonly', CAL = 'https://www.googleapis.com/auth/calendar.readonly', KEY = 'norte-google';
  let tok = null; try { tok = JSON.parse(sessionStorage.getItem(KEY)); } catch { /* sin permiso guardado */ }
  const live = () => tok && tok.until > Date.now() + 3e4 ? tok : null;
  const drop = () => { tok = null; sessionStorage.removeItem(KEY); };

  /* ---------- Pase desde el servidor propio ---------- */
  const AUTO = 'norte:google'; let asking = null, lost = false;
  const auto = () => localStorage.getItem(AUTO) === '1' && !lost, box = () => { try { return JSON.parse(localStorage.getItem('norte:whoop')) || {}; } catch { return {}; } };
  const keep = o => { tok = o; sessionStorage.setItem(KEY, JSON.stringify(tok)); return { mail: tok.scope.includes(GMAIL), cal: tok.scope.includes(CAL) }; };
  async function ask(method = 'GET', q = '') {
    const { url, key } = box(); if (!url || !key) throw { code: 'sin_servidor' };
    let r; try { r = await fetch(url + '/google/pase' + q, { method, headers: { Authorization: 'Bearer ' + key }, cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(20000) }); } catch { throw { code: 'upstream_error' }; }
    const o = await r.json().catch(() => null); if (r.ok) return o; throw { code: ['sin_conectar', 'reconectar', 'clave', 'config', 'sin_montar'].includes(o?.error) ? o.error : 'upstream_error' };
  }
  /** Pide un pase al servidor. Si funciona, a partir de ahora se renueva solo. */
  const server = q => asking ||= ask('GET', q).then(o => { if (!o?.t) throw { code: 'upstream_error' }; localStorage.setItem(AUTO, '1'); lost = false; return keep({ t: o.t, until: +o.until || 0, scope: String(o.scope || '') }); }, e => { if (e.code !== 'upstream_error') lost = true; throw e; }).finally(() => { asking = null; });
  const pass = async fresh => { if ((fresh || !live()) && auto()) try { await server(fresh ? '?nuevo' : ''); } catch (e) { throw { code: e.code === 'upstream_error' ? e.code : 'needs_reauth' }; } return live(); };

  /* ---------- Permiso ---------- */
  let lib = null;
  const load = () => lib ||= new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.async = true; s.onload = () => window.google?.accounts?.oauth2 ? ok(window.google.accounts.oauth2) : no({ code: 'offline' }); s.onerror = () => { lib = null; s.remove(); no({ code: 'offline' }); }; document.head.append(s); });
  /** Abre la ventana de Google. Hay que llamarla desde un toque del usuario. */
  async function connect(id) {
    const o = await load();
    return new Promise((ok, no) => o.initTokenClient({
      client_id: id, scope: `${GMAIL} ${CAL}`,
      callback: r => { if (r.error || !r.access_token) return no({ code: r.error === 'access_denied' ? 'not_granted' : 'login', detail: r.error }); ok(keep({ t: r.access_token, until: Date.now() + (+r.expires_in || 3600) * 1000, scope: r.scope || '' })); },
      error_callback: e => no({ code: e?.type === 'popup_failed_to_open' ? 'popup' : e?.type === 'popup_closed' ? 'closed' : 'login' })
    }).requestAccessToken({ prompt: '' }));
  }
  /** Retira el permiso también en Google cuando sigue vigente. */
  async function revoke() { const t = live()?.t, mine = localStorage.getItem(AUTO) === '1'; drop(); localStorage.removeItem(AUTO); lost = false; if (mine) { try { return !!(await ask('DELETE'))?.retirado; } catch { return false; } } if (t) try { const o = await load(); o.revoke(t, () => {}); } catch { /* sin conexión: caduca solo */ } return true; }

  /* ---------- Lectura ---------- */
  async function get(url, params, scope, again) {
    const t = await pass(again); if (!t) { drop(); throw { code: 'needs_reauth' }; } if (!t.scope.includes(scope)) throw { code: 'not_granted' };
    const q = new URLSearchParams(); for (const [k, v] of Object.entries(params || {})) for (const x of [v].flat()) if (x != null && x !== '') q.append(k, x);
    let r; try { r = await fetch(`${url}?${q}`, { headers: { Authorization: 'Bearer ' + t.t }, cache: 'no-store', referrerPolicy: 'no-referrer' }); } catch { throw { code: 'upstream_error' }; }
    if (r.ok) return r.json();
    const e = (await r.json().catch(() => null))?.error, why = [...(e?.errors || []).map(x => x.reason), ...(e?.details || []).map(x => x.reason)].join(' ');
    if (r.status === 401 && auto() && !again) return get(url, params, scope, true);
    if (r.status === 401) { drop(); throw { code: 'needs_reauth' }; }
    if (r.status === 429 || /rateLimit/i.test(why)) throw { code: 'rate_limited', retryable: true, retryAfterMs: 2500 };
    if (/accessNotConfigured|SERVICE_DISABLED/i.test(why)) throw { code: 'api_off' };
    if (r.status === 403) throw { code: 'not_granted' };
    throw r.status >= 500 ? { code: 'upstream_error', retryable: true } : { code: 'tool_error' };
  }
  const pool = async (L, n, f) => { const out = Array(L.length); let i = 0; await Promise.all(Array.from({ length: Math.min(n, L.length) }, async () => { while (i < L.length) { const k = i++; out[k] = await f(L[k]); } })); return out; };
  /** «Nombre <a@b.c>» en sus dos partes. */
  const who = s => { const m = String(s || '').match(/^\s*"?([^"<]*?)"?\s*<([^>]+)>\s*$/); return m ? { emailAddress: m[2].trim(), displayName: m[1].trim() } : { emailAddress: String(s || '').trim(), displayName: '' }; };
  const zone = (d, tz) => (new Intl.DateTimeFormat('en', { timeZone: tz, timeZoneName: 'longOffset' }).formatToParts(new Date(d + 'Z')).find(x => x.type === 'timeZoneName')?.value.replace('GMT', '') || '') || 'Z';
  const TYPE = { DEFAULT: 'default', OUT_OF_OFFICE: 'outOfOffice', FOCUS_TIME: 'focusTime', FROM_GMAIL: 'fromGmail', BIRTHDAY: 'birthday' };
  const G = 'https://gmail.googleapis.com/gmail/v1/users/me/threads', C = 'https://www.googleapis.com/calendar/v3/';
  const TOOLS = {
    async search_threads({ query, pageSize, pageToken }) {
      const l = await get(G, { q: query, maxResults: pageSize, pageToken }, GMAIL);
      const T = await pool(l.threads || [], 6, t => get(`${G}/${encodeURIComponent(t.id)}`, { format: 'METADATA', metadataHeaders: ['From', 'Subject'], fields: 'id,messages(id,labelIds,snippet,internalDate,payload/headers)' }, GMAIL));
      const txt = document.createElement('textarea'), plain = s => { txt.innerHTML = s || ''; return txt.value; };
      return { nextPageToken: l.nextPageToken, threads: T.map(t => ({ id: t.id, messageCount: t.messages?.length, viewUrl: `https://mail.google.com/mail/#all/${t.id}`, messages: (t.messages || []).map(m => { const h = n => (m.payload?.headers || []).find(x => x.name.toLowerCase() === n)?.value, f = who(h('from')); return { sender: f.emailAddress, addressDisplayNames: [f], date: new Date(+m.internalDate || 0).toISOString(), labelIds: m.labelIds, subject: h('subject'), snippet: plain(m.snippet) }; }) })) };
    },
    async list_calendars({ pageSize, pageToken }) { const r = await get(C + 'users/me/calendarList', { maxResults: pageSize, pageToken }, CAL); return { calendars: (r.items || []).map(c => ({ id: c.id, summary: c.summaryOverride || c.summary })), nextPageToken: r.nextPageToken }; },
    async list_events(i) {
      const r = await get(`${C}calendars/${encodeURIComponent(i.calendarId)}/events`, { timeMin: i.startTime + zone(i.startTime, i.timeZone), timeMax: i.endTime + zone(i.endTime, i.timeZone), timeZone: i.timeZone, singleEvents: 'true', orderBy: 'startTime', maxResults: i.pageSize, eventTypes: (i.eventType || []).map(x => TYPE[x]), pageToken: i.pageToken }, CAL);
      return { events: (r.items || []).map(e => ({ ...e, eventType: e.eventType === 'birthday' ? 'BIRTHDAY' : e.eventType })), nextPageToken: r.nextPageToken };
    }
  };
  window.claude.google = { connect, server: () => server(), revoke, auto, on: () => !!live() || auto() };
  window.claude.kit.mcp = () => ({ callTool: async (_, tool, input) => ({ payload: await TOOLS[tool](input) }) });
})();

/* Email list sign-up (Parham Dec 31): a line above every footer, and a small card in the corner of the shop.
   Sends the email to our Klaviyo list; Klaviyo then emails a confirm link (double opt-in), then the welcome emails. */
(() => {
  if (window.__lerusoSignup) return; window.__lerusoSignup = 1;
  const KEY = 'Uujmfx', LIST = 'SxPt8Y';
  const get = (s, k) => { try { return s.getItem(k); } catch { return null; } };
  const set = (s, k, v) => { try { s.setItem(k, v); } catch {} };
  const css = `.ck{position:fixed;left:16px;bottom:16px;z-index:60;max-width:min(360px,calc(100% - 32px));background:#14120e;color:#f5f0e6;padding:14px 16px;border-radius:10px;font:14px/1.45 inherit;box-shadow:0 6px 24px rgba(0,0,0,.25)}.ck a{color:inherit}.ck button{margin-left:10px;background:#c9a96e;color:#14120e;border:0;border-radius:6px;padding:6px 14px;font:inherit;cursor:pointer}
.su-band{background:#14120e;color:#f5f0e6;padding:34px 20px;text-align:center}
.su-band h3{font:500 clamp(24px,4vw,32px)/1.1 var(--serif,"Cormorant Garamond",Georgia,serif);margin:0 0 16px}
.su-form{display:flex;gap:8px;max-width:440px;margin:0 auto}
.su-form input{flex:1;min-width:0;height:46px;padding:0 14px;font:16px var(--sans,Manrope,system-ui,sans-serif);border:1px solid #5a5040;background:#0c0b09;color:#f5f0e6;border-radius:0}
.su-form button{height:46px;padding:0 22px;border:0;background:#c9a46a;color:#0c0b09;font:700 15px var(--sans,Manrope,system-ui,sans-serif);cursor:pointer}
.su-form button:disabled{opacity:.6;cursor:default}
.su-fine{font-size:12px;line-height:1.5;color:#a89c88;margin:10px auto 0;max-width:440px}.su-fine a{color:inherit}
.su-msg{min-height:1.4em;font-size:14px;margin:8px 0 0;color:#d9b67c}
.su-card{position:fixed;right:16px;bottom:16px;z-index:60;width:min(340px,calc(100% - 32px));background:#fff;color:#1d1a15;padding:22px 20px 16px;box-shadow:0 14px 44px rgba(0,0,0,.35);text-align:left}
.su-card h3{font:600 28px/1.08 var(--serif,"Cormorant Garamond",Georgia,serif);margin:0 30px 6px 0}
.su-card p{margin:0 0 12px;font-size:15px}
.su-card .su-form{flex-direction:column}.su-card .su-form input{background:#fff;color:#1d1a15;border-color:#d9ccb5}
.su-card .su-form button{background:#1d1a15;color:#fff}.su-card .su-fine{color:#6a6152;margin:8px 0 0}.su-card .su-msg{color:#86632a}
.su-x{position:absolute;top:6px;right:8px;width:40px;height:40px;border:0;background:none;font-size:26px;line-height:1;color:#777;cursor:pointer}
.su-form :focus-visible,.su-x:focus-visible{outline:3px solid #c9a46a;outline-offset:2px}
@media(prefers-reduced-motion:no-preference){.su-card{animation:su-in .35s ease-out}@keyframes su-in{from{opacity:0;transform:translateY(16px)}}}`;
  // CASL: who is asking, that they can unsubscribe, and where our contact details are (privacy page).
  const fine = '<p class="su-fine">Regular-price items only. Emails from Leruso Eyewear; unsubscribe any time. <a href="/policies/privacy/">Privacy</a></p>';
  const form = (id, btn) => `<form class="su-form" novalidate><label class="sr" for="${id}" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)">Your email</label><input id="${id}" type="email" autocomplete="email" placeholder="Your email" required><button type="submit">${btn}</button></form><p class="su-msg" role="status"></p>`;

  async function join(email, source) {
    const r = await fetch('https://a.klaviyo.com/client/subscriptions/?company_id=' + KEY, {
      method: 'POST', headers: { 'Content-Type': 'application/json', revision: '2024-10-15' },
      body: JSON.stringify({ data: { type: 'subscription', attributes: { custom_source: source, profile: { data: { type: 'profile', attributes: {
        email, subscriptions: { email: { marketing: { consent: 'SUBSCRIBED' } } } } } } },
        relationships: { list: { data: { type: 'list', id: LIST } } } } }) });
    if (!r.ok) throw new Error('signup ' + r.status);
  }
  function wire(root, source, done) {
    const f = root.querySelector('form'), input = f.querySelector('input'), btn = f.querySelector('button'), msg = root.querySelector('.su-msg');
    f.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = input.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { msg.textContent = 'Please check your email address.'; input.focus(); return; }
      btn.disabled = true; msg.textContent = '';
      try { await join(email, source); set(localStorage, 'leruso-su', 'joined'); f.hidden = true; msg.textContent = 'Thank you. Please check your inbox and confirm, then your offer is on its way.'; done && done(); }
      catch { btn.disabled = false; msg.textContent = 'That did not go through. Please try again, or call (905) 881-4123.'; }
    });
  }
  function start() {
    const st = document.createElement('style'); st.textContent = css; document.head.append(st);
    if (!get(localStorage, 'leruso-ck')) {
      const k = document.createElement('div'); k.className = 'ck'; k.setAttribute('role', 'region'); k.setAttribute('aria-label', 'Cookies');
      k.innerHTML = 'We use only necessary cookies to make this site work. <a href="/policies/privacy/">Privacy</a><button type="button">OK</button>';
      k.querySelector('button').addEventListener('click', () => { set(localStorage, 'leruso-ck', '1'); k.remove(); });
      document.body.append(k);
    }
    const foot = document.querySelector('footer');
    if (foot && !/^\/staff/.test(location.pathname)) {
      const b = document.createElement('section'); b.className = 'su-band'; b.setAttribute('aria-label', 'Join our list');
      b.innerHTML = `<h3>Join our list &amp; enjoy our exclusive offers</h3>${form('suFoot', 'Join')}${fine}`;
      foot.before(b); wire(b, 'Website footer');
    }
    // Corner card: shop pages only (not the bag/checkout), once, after 25 s, never in the same visit as the free-lens pop-up.
    const shop = /^\/shop\//.test(location.pathname) && !/^\/shop\/bag/.test(location.pathname);
    if (!shop || get(localStorage, 'leruso-su')) return;
    setTimeout(() => {
      if (get(sessionStorage, 'leruso-fl') || document.querySelector('dialog[open], .lightbox')) return;
      set(localStorage, 'leruso-su', 'seen');
      const c = document.createElement('aside'); c.className = 'su-card'; c.setAttribute('aria-label', 'Join our list');
      c.innerHTML = `<button class="su-x" type="button" aria-label="Close">×</button><h3>10% off your first pair</h3><p>Join our list &amp; enjoy our exclusive offers.</p>${form('suCard', 'Join')}${fine}`;
      document.body.append(c);
      const close = () => c.remove();
      c.querySelector('.su-x').addEventListener('click', close);
      document.addEventListener('keydown', function k(e) { if (e.key === 'Escape') { close(); document.removeEventListener('keydown', k); } });
      wire(c, 'Website card', () => setTimeout(close, 6000));
    }, 25000);
  }
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', start) : start();
})();

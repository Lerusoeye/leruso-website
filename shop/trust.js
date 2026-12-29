/* Trust blocks for the shop pages. Quotes are the same Google excerpts as the home page. */
window.Trust = (() => {
  const TEL = '<a href="tel:+19058814123">(905) 881-4123</a>';
  const STARS = '<a class="trust__stars" href="https://www.google.com/maps/search/?api=1&query=Leruso+Eyewear+Thornhill" target="_blank" rel="noopener"><span aria-hidden="true">★★★★★</span> 5.0 · 92 Google reviews</a>';
  // Returns: free only for a frame we have in store, without prescription lenses. Same limits as /policies/.
  const returnLine = ({ kind, rx, inStore, final }) => (kind === 'contacts' ? '' : final ? '<a href="/policies/">See the return rules</a> for this piece' : rx ? 'Lenses not right? If we made the error, we remake them free'
    : inStore ? 'Free returns within 14 days, unworn' : 'Exchange or store credit within 14 days, unworn');
  const list = (o) => `<div class="trust">${STARS}<ul>${[returnLine(o), o.kind !== 'contacts' && o.brand && `Authorized ${o.brand} retailer`, 'Checked by a licensed optician before it leaves us', `Questions? Call ${TEL}`]
    .filter(Boolean).map((t) => `<li>${t}</li>`).join('')}</ul></div>`;
  const who = `<section class="who"><img src="/assets/img/boutique.jpg" alt="Inside the Leruso Eyewear boutique" loading="lazy">
    <div><p class="eyebrow">Who is Leruso</p><h2>A real shop, with a real optician.</h2>
      <p>We are an independent eyewear boutique at Bathurst and Steeles. We do eye exams, we fit glasses by hand, and we answer our own phone. Order online and the same people look after you.</p>
      <blockquote>“Knowledgeable, patient and never rushed.”<cite>Google review</cite></blockquote>
      <blockquote>“Excellent service, quality designer glasses &amp; great atmosphere.”<cite>Google review</cite></blockquote></div></section>`;

  return { list, who, STARS };
})();

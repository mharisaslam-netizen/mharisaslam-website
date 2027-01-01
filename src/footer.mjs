// One compact footer shared by profile, archive and report pages.
export function compactFooter(site) {
  const year = new Intl.DateTimeFormat('en', { year: 'numeric', timeZone: 'Asia/Qatar' }).format(new Date());
  const links = [
    ['/gcc-executive-profile','Expertise'],['/track-record','Track Record'],
    ['/business-performance','Business Performance'],['/use-cases','Use Cases'],
    ['/insights','Insights'],['/expertise-index','Site Index']
  ];
  return `<footer class="ha-footer" aria-label="Site footer"><div class="ha-footer-shell"><div class="ha-footer-layout"><div class="ha-footer-brand"><a class="ha-footer-name" href="/" aria-label="Haris Aslam home"><svg viewBox="0 0 48 36" fill="none" stroke="currentColor" stroke-width="4" aria-hidden="true"><path d="M3 3v30M3 18h15M18 3v30l13-30 14 30M25 23h15"/></svg><span>Haris Aslam</span></a><p>Business building, growth<br>and transformation.</p></div><nav class="ha-footer-explore" aria-label="Footer navigation">${links.map(([url,label])=>`<a href="${url}">${label}</a>`).join('')}</nav><nav class="ha-footer-connect" aria-label="Contact channels"><a class="ha-footer-email" href="mailto:${site.email}">${site.email}</a><div><a href="/contact">Contact</a><a href="${site.linkedin}" rel="me noopener">LinkedIn</a><a href="${site.whatsapp}" rel="noopener">WhatsApp</a></div></nav></div><div class="ha-footer-meta"><span>© ${year} Muhammad Haris Aslam</span><div><span>Views are my own.</span><a href="/privacy">Privacy</a></div></div></div></footer>`;
}

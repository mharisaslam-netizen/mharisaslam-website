const placements = new Map([
  ["/family-business-turnaround", {
    topic: "family",
    before: '<section class="wrap on-section on-grid" id="questions">',
    note: "Which decision is proving hardest for the owners? You can ask about one issue without sharing your assessment answers.",
    example: "For example, how should we decide which branch needs attention first?"
  }],
  ["/insights/gcc-omnichannel-retail-operating-model", {
    topic: "retail",
    before: '<section class="section "><div class="section-heading"><h2>Related work',
    note: "Which part of your retail operation would you like to understand better? One example from a store or online order is enough.",
    example: "For example, what should we ask a software vendor to demonstrate before we switch?"
  }]
]);

export function addReaderQuestion(html, path, version) {
  const config = placements.get(path);
  if (!config) return html;
  const {topic, before, note, example} = config;
  if (html.split(before).length !== 2) throw new Error("Check enquiry placement on " + path);
  const section = `<section class="reader-q" id="ask-haris" aria-labelledby="reader-title" data-topic="${topic}">
  <div class="reader-intro">
    <span class="reader-label">Reader questions</span>
    <h2 id="reader-title">Ask Haris a question</h2>
    <p>${note}</p>
    <p class="reader-fine">Please leave out confidential information. Your details go to Haris so he can respond by email.</p>
    <a class="reader-direct" href="mailto:haris@mharisaslam.com?subject=${topic === 'retail' ? 'Retail%20operations' : 'Family%20business'}%20question">haris@mharisaslam.com</a>
  </div>
  <div class="reader-panel">
    <form id="reader-form" hidden method="post" action="/api/enquiry">
      <div class="reader-pair">
        <label>Name<input id="reader-name" autocomplete="name" required maxlength="90" dir="auto"></label>
        <label>Business email<input id="reader-email" type="email" autocomplete="email" inputmode="email" required maxlength="254"></label>
      </div>
      <label>Your question<textarea id="reader-question" rows="4" dir="auto" required minlength="10" maxlength="1600" placeholder="${example}"></textarea></label>
      <label class="reader-trap" aria-hidden="true">Leave this empty<input tabindex="-1" id="reader-fax" autocomplete="off"></label>
      <label hidden class="reader-opt"><input type="checkbox" id="reader-consent" autocomplete="off"><span>Optional. Allow OpenAI to use cookies and ad click identifiers on the confirmation screen to measure this submission for ChatGPT ads. Your name, email and question are excluded. Leave this unchecked to send without ad measurement.</span></label>
      <button type="submit">Send question</button>
    </form>
    <p role="status" tabindex="-1" aria-live="polite" class="reader-status">You can email Haris directly or <a href="/contact">choose another contact method</a>.</p>
  </div>
</section>`;
  return html.replace(before, () => section + before)
    .replace("</head>", `<link rel="stylesheet" href="/assets/reader-question.css?v=${version}"></head>`)
    .replace("</body>", `<script defer src="/assets/reader-question.js?v=${version}-receipt"></script></body>`);
}

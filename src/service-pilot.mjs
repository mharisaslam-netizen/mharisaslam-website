// The worked comparison is visible without JS. The controls enhance it in place.
const words = (en,ar) => `<span lang="en">${en}</span><span lang="ar" dir="rtl">${ar}</span>`;
const field = (id,en,ar,value,count=false) =>
  `<label for="sp-${id}">${words(en,ar)}
    <input id="sp-${id}" type="text" dir="ltr" maxlength="16" required inputmode="${count?'numeric':'decimal'}" value="${value}">
  </label>`;

export const servicePilot = `<div class="sp" id="service-test" lang="en" dir="ltr" role="region" aria-labelledby="sp-title">
  <div class="sp-top">
    <b id="sp-title">${words('Service desk pilot','تجربة الدعم الفني')}</b>
    <button type="button" id="sp-lang" hidden><span lang="en"><bdi lang="ar">العربية</bdi></span><span lang="ar"><bdi lang="en">English</bdi></span></button>
  </div>
  <div class="sp-help">${words('Illustrative inputs. Compare equal groups of similar requests after seven days of follow-up. Count cases closed with no repeat contact about the same issue.', 'أرقام افتراضية. قارن مجموعتين متساويتين من الطلبات المتشابهة بعد سبعة أيام من المتابعة. احسب الحالات التي أُغلقت دون تكرار التواصل بشأن المشكلة نفسها.')}</div>
  <div id="sp-controls" hidden>
    <div class="sp-count">
      ${field('volume','Requests in each group','الطلبات في كل مجموعة',1000,true)}
      <label for="sp-unit">${words('Currency','العملة')}
        <select id="sp-unit" dir="ltr"><option>AED</option><option>OMR</option><option>QAR</option><option>SAR</option><option>USD</option></select>
      </label>
    </div>
    <div class="sp-pair">
      <fieldset><legend>${words('Current process','الوضع الحالي')}</legend>
        ${field('before','Total cost','التكلفة الإجمالية',9600)}
        ${field('resolved','Lasting resolutions','الحالات المحلولة',800,true)}
      </fieldset>
      <fieldset><legend>${words('AI pilot','التجربة')}</legend>
        ${field('after','Total cost','التكلفة الإجمالية',8640)}
        ${field('success','Lasting resolutions','الحالات المحلولة',700,true)}
      </fieldset>
    </div>
    <div class="sp-help">${words('Include staff, software, supervision, rework and a share of setup costs. Switching currency changes units only.', 'أدرج تكلفة الفريق والبرمجيات والإشراف وإعادة العمل ونصيب المجموعة من تكلفة التنفيذ. تغيير العملة يغيّر الوحدة فقط.')}</div>
    <div class="sp-actions">
      <button type="button" id="sp-match">${words('Try break-even','جرّب نقطة التعادل')}</button>
      <button type="button" id="sp-strong">${words('Stronger pilot','تجربة أفضل')}</button>
      <button type="button" id="sp-reset">${words('Reset','إعادة الضبط')}</button>
    </div>
  </div>
  <div class="sp-result" aria-live="polite" aria-atomic="true">
    <div id="sp-error" hidden>${words('Enter positive amounts without thousands separators. Use whole counts and one or more resolutions per group, up to the number of requests.', 'أدخل مبالغ موجبة دون فواصل الآلاف وأعدادًا صحيحة للحالات. يجب أن يتراوح عدد الحالات المحلولة بين واحد وعدد الطلبات.')}</div>
    <div id="sp-values">
      <div>${words('Cost per lasting resolution','التكلفة لكل حالة بقيت محلولة')}</div>
      <strong id="sp-change">2.9% higher</strong>
      <div class="sp-line">${words('Current','حاليًا')}<bdi dir="ltr" id="sp-current">AED 12.00</bdi></div>
      <div class="sp-line">${words('Pilot','التجربة')}<bdi dir="ltr" id="sp-pilot">AED 12.34</bdi></div>
      <div id="sp-goal">At AED 8,640 the pilot needs 720 lasting resolutions to match or beat the current cost. It falls short by 20.</div>
      <div id="sp-limit">At 700 lasting resolutions the spending limit is AED 8,400.</div>
    </div>
  </div>
  <details><summary>${words('How the test works','طريقة الحساب')}</summary>
    ${words('Divide total spend by lasting resolutions. Divide pilot spend by current cost per lasting resolution and round up to a whole case. The spending limit is the current unit cost times pilot resolutions. Check accuracy, security and escalation separately before expanding.', 'اقسم إجمالي الإنفاق على عدد الحالات التي بقيت محلولة. اقسم إنفاق التجربة على تكلفة الحالة الحالية وقرّب إلى العدد الصحيح الأعلى. سقف الإنفاق يساوي تكلفة الحالة الحالية مضروبة في عدد الحالات التي بقيت محلولة في التجربة. افحص الدقة والأمن والتصعيد قبل التوسع.')}
  </details>
</div>`;

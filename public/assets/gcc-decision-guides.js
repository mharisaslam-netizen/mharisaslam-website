// Calculations are local to the browser. No network or tracking calls.
(() => {
 const fmt=(v,d=2)=>v.toLocaleString('en-GB',{maximumFractionDigits:d});
 const signed=v=>(v>0?'+':'')+fmt(v);
 const status=(value,rows,note)=>({value,rows,note});
 function older(key,[a,b,c,d,e,f]) {
  switch(key) {
   case 'buying': {
    const units=Math.min(a,Math.max(0,b-c)),unit=28*d/100-f,net=units?units*unit-e:0;
    return status(signed(net)+' SAR',[['Transfer capacity',fmt(units)+' units'],['Shortage after transfer',fmt(a-units)+' units'],['Minimum for a gain',unit>0?fmt(Math.floor(e/unit+1e-9)+1)+' units':'No gain possible']],units===0?'No eligible transfer. No trip cost applies.':net>0?'Confirm arrival and sending-store service level.':'Recheck route and purchase timing.');
   }
   case 'cost': {
    const sets=a*10,mugs=1000-sets,sales=20*mugs+d*sets,actual=b*mugs+c*sets,old=12*mugs+36*sets;
    return status(signed(actual-16800)+' QAR',[['Mix effect · QAR',signed(old-16800)],['Unit cost effect · QAR',signed(actual-old)],['Gross margin',fmt((sales-actual)/sales*100,1)+'%']], 'Gross profit is QAR '+fmt(sales-actual)+' against QAR 11,200 last month.');
   }
   case 'ai': {
    const buildFixed=f+540000,buyFixed=330000,buildUnit=.6+c*e/100,buyUnit=b+d*e/100;
    const build=buildFixed+3*a*buildUnit,buy=buyFixed+3*a*buyUnit,delta=buy-build,gap=buyUnit-buildUnit;
    const cross=gap>0?(buildFixed-buyFixed)/(3*gap):null;
    return status(Math.abs(delta)<.005?'Equal cost':(delta>0?'Build':'Buy')+' · AED '+fmt(Math.abs(delta)),[['Build · AED',fmt(build)],['Buy · AED',fmt(buy)],['Build cheaper from',cross===null?'No crossover':fmt(Math.floor(cross+1e-8)+1)+' cases/yr']],'Compare the same accuracy, review workload and contract scope.');
   }
   case 'store': {
    const lost=a*(1-c/100),net=b*(12-f)-12*(lost+e)-d,retain=a?100*(12*(a+e)+d-b*(12-f))/(12*a):null;
    return status(signed(net)+' OMR',[['After savings · OMR/mo',signed(b-lost-e)],['Retained · OMR/mo',fmt(a*c/100)],['Break-even retention',retain===null?'No contribution':retain>100.000001?'Over 100%':fmt(Math.max(0,retain),2)+'%']],net>0?'Closing improves the first-year result under these assumptions.':'Closing does not improve the first-year result under these assumptions.');
   }
   case 'family': {
    if(b>a||f>b)return status('Check inputs',[],b>a?'Eligible requests cannot exceed all weekly requests.':'Escalations cannot exceed eligible requests.');
    const sample=Math.ceil((b-f)*d/100),n=a-b+f+sample,time=n*c+e,save=a*c-time;
    return status(signed(save)+' min',[['Routine items sampled',fmt(sample)],['Founder decisions',fmt(n)],['Founder time',fmt(time)+' min']],save>0?'Review the manager workload, waiting times and exceptions before expanding.':'The new procedure does not save founder time.');
   }
  }
 }
 function newer(key,[a,b,c,d,e]) {
  switch(key) {
   case 'lease':return 30*a*(c-b*d/100)-e;
   case 'backup':return a*b*c*d/10000-e;
   case 'swap':return a+b>100?null:a*c-100*d-b*e;
   case 'pallet':return (100*a+(60-a)*b)*(c-e)-d;
   case 'gateway':return (b-a)*c-b*d-e;
  }
 }
 function fields(box){return [...box.querySelectorAll('input')];}
 function valid(list){return list.every(x=>x.validity.valid&&Number.isFinite(x.valueAsNumber));}
 function addRows(box,rows) {
  const target=box.querySelector('.kpis');target.replaceChildren();
  rows.forEach(([k,v])=>{const row=document.createElement('div'), a=document.createElement('span'), b=document.createElement('strong');a.textContent=k;b.textContent=v;row.append(a,b);target.append(row)});
 }
 for (const box of document.querySelectorAll('[data-calc25]')) {
  const list=fields(box);
  const render=()=>{const result=valid(list)?older(box.dataset.calc25,list.map(x=>x.valueAsNumber)):status('Check inputs',[],'Enter valid numbers within the displayed limits.');box.querySelector('.value').textContent=result.value;addRows(box,result.rows);box.querySelector('.decision').textContent=result.note;};
  box.addEventListener('input',render);
  for(const btn of box.querySelectorAll('button[data-values]'))btn.addEventListener('click',()=>{JSON.parse(btn.dataset.values).forEach((v,i)=>list[i].value=v);render();});
  render();
 }
 for (const box of document.querySelectorAll('[data-calc26]')) {
  const list=fields(box), out=box.querySelector('output'),data=box.dataset;
  const render=()=>{if(!valid(list)){out.textContent='Check each input for its allowed range and precision.';return;}const n=newer(data.calc26,list.map(x=>x.valueAsNumber));if(n===null){out.textContent='Kept and reversed lines together cannot exceed 100.';return;}const digits=data.unit==='OMR'?3:2;out.textContent=data.metric+' · '+data.unit+' '+(Math.abs(n)<1e-5?0:n).toLocaleString('en-GB',{minimumFractionDigits:digits,maximumFractionDigits:digits});};
  box.addEventListener('input',render);
  for(const btn of box.querySelectorAll('button[data-mode]'))btn.addEventListener('click',()=>{list.forEach((x,i)=>x.value=btn.dataset.mode==='alt'?data.alt.split(',')[i]:x.defaultValue);render();});
  render();
 }
})();

// Decision tests published on 27 December. Keep the worked result readable without JS.
(() => {
 const f=(n,d=2)=>Number(n).toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d});const num=x=>Number.isFinite(x);
 function calc(id,v){const tie=(a,b)=>Math.abs(a-b)<1e-8;switch(id){
   case 'qatar-minimum-order':{if(v.old>v.n||v.nc>v.n)return 'Counts cannot exceed eligible checkouts.';const a=v.old*v.oldm,b=v.nc*v.newm,delta=b-a;let threshold=v.newm>0?Math.max(0,Math.floor((a+1e-8)/v.newm)+1):null;
    return `Current QAR ${f(a)} · Candidate QAR ${f(b)} · Change QAR ${f(delta)} (${f(delta/v.n)} per eligible checkout). ${threshold===null?'No ordinary positive-margin threshold.':threshold>v.n?'Required count exceeds eligible checkouts.':`First count that strictly beats current: ${threshold} (${f(100*threshold/v.n,1)}%).`} ${delta>1e-8?'Candidate wins economically.':delta< -1e-8?'Candidate loses economically.':'Economically tied.'} Check service and repeat-purchase guardrails.`}
   case 'qatar-checkout-queues':{if(v.recovered>v.ab)return 'Retained purchases cannot exceed abandonment candidates.';const delta=v.recovered*v.margin-v.staff;const need=v.margin>0?Math.floor((v.staff+1e-8)/v.margin)+1:null;
    return `Net QAR ${f(delta)} per block. ${need===null?'No positive-margin break-even.':`First count that strictly wins: ${need}${need>v.ab?' (above candidate pool)':''}.`} ${delta>1e-8?'Positive estimated contribution.':delta< -1e-8?'Below cost.':'Tied.'} Verify actual incremental purchases.`}
   case 'oman-supplier-credit':{const dis=v.invoice*v.discount/100,pay=v.invoice-dis,fin=pay*v.rate/100*v.days/365,net=dis-fin,low=v.cash-pay,frac=v.rate/100*v.days/365;
    return `Discount OMR ${f(dis,3)} · Payment OMR ${f(pay,3)} · Cost OMR ${f(fin,3)} · Net OMR ${f(net,3)}. Projected low OMR ${f(low,3)}. Discount tie ${f(100*frac/(1+frac),3)}%. ${low+1e-8<v.floor?'STOP: cash floor breached.':net<=1e-8?'No positive saving.':'Economic and cash gates pass under these assumptions.'}`}
   case 'uae-bilingual-ai':{if(v.ec>v.en||v.ac>v.ar||v.critical>v.en+v.ar)return 'Correct resolutions and critical-failure count must fit the suites.';const e=v.ec/v.en*100,a=v.ac/v.ar*100,c=(v.ec+v.ac)/(v.en+v.ar)*100;const ok=e+1e-8>=v.gate&&a+1e-8>=v.gate&&v.critical===0;
    return `English ${f(e,1)}% · Arabic ${f(a,1)}% · Combined ${f(c,1)}%. Minimum correct: English ${Math.ceil(v.en*v.gate/100-1e-9)}, Arabic ${Math.ceil(v.ar*v.gate/100-1e-9)}. Critical failures: ${v.critical}. ${ok?'Numerical gates pass; coverage and human approval still required.':'STOP: at least one gate fails.'}`}
   case 'saudi-pos-cutover':{const saved=v.loss*(v.p1-v.p2)/100,net=saved-v.cost;
    return `Avoidable expected loss SAR ${f(saved)} · Net SAR ${f(net)}. ${v.loss>0?`Probability reduction to tie: ${f(v.cost/v.loss*100,3)} percentage points.`:'No positive loss pool.'} ${v.mismatch>0?'STOP: unresolved critical mismatches.':net>1e-8?'Rehearsal has positive expected value under the inputs.':net< -1e-8?'Rehearsal does not pay on these assumptions; hard controls still apply.':'Economic tie; hard controls still apply.'}`}default:return 'Unknown calculator.'}}

 function show(form){let v={};for(const x of form.querySelectorAll('input')){if(x.value.trim()===''||!x.checkValidity()||!num(Number(x.value))){form.querySelector('.result').textContent='Enter valid figures within the stated bounds.';return}v[x.name]=Number(x.value)}form.querySelector('.result').textContent=calc(form.dataset.id,v)}

 for (const box of document.querySelectorAll('.gcc-guide [data-calc27]')) {
   const inputs = [...box.querySelectorAll('input')];
   const alternative = box.dataset.alt.split(',');
   box.addEventListener('input', () => show(box));
   for (const button of box.querySelectorAll('button[data-mode]')) {
     button.addEventListener('click', () => {
       inputs.forEach((input,i) => input.value = button.dataset.mode === 'alt' ? alternative[i] : input.defaultValue);
       show(box);
     });
   }
   show(box);
 }
})();

// Five local decision calculators prepared on 28 December 2026.

(function(){
const number=(n,d=2)=>Number(n).toLocaleString('en-US',{maximumFractionDigits:d});
const money=(c,n)=>c+' '+number(n);
const roundTol=1e-7;
function cross(num,den,unit){
 if(Math.abs(den)<roundTol)return Math.abs(num)<roundTol?'Equal at every volume in this model.':'No volume crossover; compare the fixed values.';
 let z=num/den;
 if(z<0)return 'No non-negative crossover in this model.';
 return 'Crossover: '+number(z,2)+' '+unit+'.';
}
function solve(model,x){
 let A,B,D,t,detail;
 if(model==='rebate'){
 let [base,n,c,p,r,h]=x;
 if(n<=base)throw Error('Offer units must exceed base units.');
 let extra=n-base, rebate=n*c*p/100, purchase=extra*c; D=rebate-purchase+extra*r-h;
 return [money('QAR',D)+' incremental benefit', 'Rebate '+money('QAR',rebate)+' · extra upfront stock '+money('QAR',purchase)+' · net recovery needed '+money('QAR',(purchase+h-rebate)/extra)+'/extra unit. A nonpositive threshold means no positive recovery is needed under these assumptions.'];
 } else if(model==='lease'){
 let [f,b,p,s,h]=x; A=f+h;B=b+p*s/100+h;D=A-B;
 return ['Fixed '+money('QAR',A)+' · turnover '+money('QAR',B), (D>=0?'Turnover ':'Fixed ')+money('QAR',Math.abs(D))+' lower. '+cross(f-b,p/100,'QAR eligible sales/year')];
 } else if(model==='consign'){
 let [n,s,p,b,c,r,h,k]=x;
 if(s>n)throw Error('Units sold cannot exceed the offered lot.');
 A=s*p+(n-s)*r-n*b-h;B=s*(p-c)-k;D=A-B;
 let denom=c-r, numerator=n*(b-r)+h-k;
 let z=Math.abs(denom)<roundTol?null:numerator/denom;
 detail=(z===null||z<0||z>n)?'No feasible crossover inside this lot (compare both totals).': 'Crossover: '+number(z,2)+' sold units ('+number(100*z/n,1)+'%). '+(denom>0?'Buy improves relative to consignment above this point.':'Consignment improves relative to buying above this point.');
 return ['Buy '+money('OMR',A)+' · consignment '+money('OMR',B),(D>=0?'Buy ':'Consignment ')+money('OMR',Math.abs(D))+' higher. Upfront buy '+money('OMR',n*b)+'. '+detail];
 } else if(model==='return'){
 let [quick,win,loss,c,p]=x; A=quick; B=(p/100)*win+(1-p/100)*loss-c;D=B-A;
 let den=win-loss,z=Math.abs(den)<roundTol?null:(quick+c-loss)/den;
 detail=z===null?'Resale probability makes no difference to expected recovery.':z<0||z>1?'No crossover within 0–100% probability.':'Success threshold: '+number(z*100,2)+'%. '+(den>0?'Restoration improves above threshold.':'Restoration improves below threshold.');
 return ['Restoration '+money('AED',B)+' · immediate '+money('AED',A),(D>=0?'Restoration ':'Immediate ')+money('AED',Math.abs(D))+' higher. '+detail];
 } else if(model==='software'){
 let [n,s,f,u,b,p,q]=x; A=f+3*n*s;B=u+3*(b+p*q);D=A-B;
 return ['Per store '+money('SAR',A)+' · usage '+money('SAR',B),(D>=0?'Usage ':'Store pricing ')+money('SAR',Math.abs(D))+' lower. '+cross(A-u-3*b,3*p,'billable sales/year')];
 } throw Error('Unknown model');
}
document.querySelectorAll('.gcc-guide [data-calc28]').forEach(el=>{
 const inputs=[...el.querySelectorAll('input')], output=el.querySelector('.result');
 function update(){
 try{
  const vals=inputs.map(n=>{if(n.value===''||!n.checkValidity()||!Number.isFinite(n.valueAsNumber))throw Error('Enter values within the permitted range.');return n.valueAsNumber;});
  const res=solve(el.dataset.model,vals); output.classList.remove('err');output.textContent=res[0];let s=document.createElement('small');s.textContent=res[1];output.append(s);
 }catch(err){output.textContent=err.message;output.classList.add('err');}}
 inputs.forEach(i=>i.addEventListener('input',update));el.querySelector('button').addEventListener('click',()=>{inputs.forEach(i=>i.value=i.defaultValue);update();});update();
});
})();

// 29 December decision guides: no inputs leave the browser.
(() => {
 const fmt=(n,d=2)=>Number(n).toLocaleString('en-GB',{minimumFractionDigits:d,maximumFractionDigits:d});
 const first=(fixed,unit)=>unit>0?Math.floor(fixed/unit+1e-9)+1:null;
 const strict=(n,label)=>n===null?'No positive threshold at these unit values.':label+' '+fmt(n,0)+'.';
 function solve(key,x){
  let [a,b,c,d,e,f]=x;
  if(key==='pickup-hold'){
   if(b>a)throw Error('Additional collections cannot exceed eligible late orders.');
   let need=first(a*d,c),net=b*c-a*d;
   return 'QAR '+fmt(net)+' net change. '+strict(need,'First positive result:')+(need!==null&&need>a?' Above the eligible pool.':'')+' Check staging and customer commitments.';
  }
  if(key==='cold-tote'){
   let reusable=c/d+e+f,delta=(b-reusable)*a,den=b-e-f,need=den>0?first(c,den):null;
   return 'Reusable QAR '+fmt(reusable)+'/trip; disposable QAR '+fmt(b)+'/trip; QAR '+fmt(delta)+' net saving. '+strict(need,'First positive completed uses:')+' Food safety is a separate mandatory gate.';
  }
  if(key==='route-consolidation'){
   let direct=a*b,consolidated=c+a*d,net=direct-consolidated,need=first(c,b-d);
   return 'Direct OMR '+fmt(direct,3)+'; consolidated OMR '+fmt(consolidated,3)+'; OMR '+fmt(net,3)+' net saving. '+strict(need,'First positive parcel count:')+' Check delivery promise.';
  }
  if(key==='stock-buffer'){
   let cost=c*d+e,net=a*b-cost,need=first(cost,b);
   return 'AED '+fmt(net)+' net change. '+strict(need,'First positive saved-order count:')+' Check availability in both channels.';
  }
  if(key==='cycle-count'){
   let cost=a*b*c,benefit=d*e,net=benefit-cost,need=first(cost,e);
   return 'SAR '+fmt(cost)+' extra count cost; SAR '+fmt(benefit)+' avoided loss; SAR '+fmt(net)+' net change. '+strict(need,'First positive avoided-event count:')+' Verify actual prevented loss.';
  }
  throw Error('Unknown model.');
 }
 for(const box of document.querySelectorAll('[data-calc29]')){
  const inputs=[...box.querySelectorAll('input')],out=box.querySelector('output');
  function update(){
   try{
    const vals=inputs.map(x=>{if(!x.checkValidity()||!Number.isFinite(x.valueAsNumber))throw Error('Enter valid figures within the stated bounds.');return x.valueAsNumber;});
    out.textContent=solve(box.dataset.calc29,vals);
   }catch(e){out.textContent=e.message;}
  }
  box.addEventListener('input',update);
  for(const button of box.querySelectorAll('button[data-mode]'))button.addEventListener('click',()=>{let alt=box.dataset.alt.split(',');inputs.forEach((x,i)=>x.value=button.dataset.mode==='stress'?alt[i]:x.defaultValue);update();});
  update();
 }
})();

// 30 December decision guides. All inputs remain in the browser.
(() => {
 const fmt=(n,d=2)=>Number(n).toLocaleString('en-GB',{minimumFractionDigits:d,maximumFractionDigits:d});
 const first=(fixed,unit)=>unit>0?Math.max(0,Math.floor(fixed/unit+1e-9)+1):null;
 const lower=(n,label)=>n===null?'No positive volume threshold at these unit values.':label+' '+fmt(n,0)+'.';
 function solve(key,x){
  if(key==='promotion-increment'){
   let [n,p,c,q,s,f]=x;
   if(q>p)throw Error('Campaign price cannot exceed regular price for a discount test.');
   let normal=n*(p-c),campaign=s*(q-c)-f,net=campaign-normal;
   return 'Normal QAR '+fmt(normal)+'; campaign QAR '+fmt(campaign)+'; incremental QAR '+fmt(net)+'. '+lower(first(normal+f,q-c),'First positive campaign volume:')+' Check cannibalisation and returns.';
  }
  if(key==='invoice-mismatch'){
   let [n,r,v,c,f]=x;if(r>n)throw Error('Corrections cannot exceed reviewed exceptions.');
   let cost=n*c+f,net=r*v-cost,need=first(cost,v);
   return 'QAR '+fmt(net)+' net benefit. '+lower(need,'First positive correction count:')+(need!==null&&need>n?' Above the reviewed pool.':'')+' Mandatory controls remain in place.';
  }
  if(key==='moq'){
   let [q,s,c,p,r,h]=x;if(s>q)throw Error('Demand cannot exceed the offered lot in this model.');
   let big=q*c+h-(q-s)*r,small=s*p,net=small-big;
   let den=p-r,num=q*(c-r)+h,need=first(num,den);
   let detail=need!==null&&need<=q?'First positive demand: '+fmt(need,0)+' units.':'No feasible increasing-demand threshold; compare the totals.';
   if(den<=0)detail='Increasing demand does not improve the large lot relative to exact-demand buying; compare the totals.';
   return 'Large lot OMR '+fmt(big,3)+'; exact demand OMR '+fmt(small,3)+'; OMR '+fmt(net,3)+' net saving. '+detail+' Upfront large-lot cost OMR '+fmt(q*c,3)+'.';
  }
  if(key==='catalogue-qa'){
   let [n,m,w,a,nr,mr,f,e,k]=x;
   if(nr>n||e>n)throw Error('Reviewed and erroneous counts cannot exceed total records.');
   let manual=n*m*w/60,cost=n*a+nr*mr*w/60+f,net=manual-cost-e*k,cap=manual-cost;
   let detail=cap<=0?'No positive saving before residual error cost.':k===0?'No economic error threshold at zero correction cost; quality gates still apply.':'Maximum residual errors for positive saving: '+fmt(Math.min(n,Math.max(0,Math.ceil(cap/k-1e-9)-1)),0)+'.';
   return 'Manual AED '+fmt(manual)+'; AI workflow AED '+fmt(cost+e*k)+'; AED '+fmt(net)+' net saving. '+detail+' Critical fields require verification.';
  }
  if(key==='refund-recon'){
   let [h,w,f,n,v]=x;let cost=h*w+f,net=n*v-cost;
   return 'SAR '+fmt(net)+' net benefit. '+lower(first(cost,v),'First positive avoided-event count:')+' Legitimate refunds and required controls remain unaffected.';
  }
  throw Error('Unknown model.');
 }
 for(const box of document.querySelectorAll('[data-calc30]')){
  const inputs=[...box.querySelectorAll('input')],out=box.querySelector('output');
  function update(){
   try{
    const vals=inputs.map(x=>{if(!x.checkValidity()||!Number.isFinite(x.valueAsNumber))throw Error('Enter valid figures within the stated bounds.');return x.valueAsNumber;});
    out.textContent=solve(box.dataset.calc30,vals);
   }catch(e){out.textContent=e.message;}
  }
  box.addEventListener('input',update);
  for(const button of box.querySelectorAll('button[data-mode]'))button.addEventListener('click',()=>{let alt=box.dataset.alt.split(',');inputs.forEach((x,i)=>x.value=button.dataset.mode==='stress'?alt[i]:x.defaultValue);update();});
  update();
 }
})();

// 31 December guides. Incremental comparisons; figures remain in the browser.
(() => {
 const fmt=(n,d=2)=>Number(n).toLocaleString('en-GB',{minimumFractionDigits:d,maximumFractionDigits:d});
 const first=(cost,unit)=>unit>0?Math.floor(cost/unit+1e-9)+1:null;
 const threshold=(n,unit)=>n===null?'No positive threshold at these inputs.':'First positive '+unit+': '+fmt(n,0)+'.';
 function solve(key,x){
  if(key==='shelf-space'){
   const [n,m,l,v,f]=x,cost=l*v+f;
   return 'QAR '+fmt(n*m-cost)+' net contribution. '+threshold(first(cost,m),'additional units');
  }
  if(key==='shortage-expedite'){
   const [n,m,f,h]=x,cost=f+h;
   return 'QAR '+fmt(n*m-cost)+' net contribution. '+threshold(first(cost,m),'saved sales');
  }
  if(key==='receivable-discount'){
   const [face,discount,days,rate,admin]=x,cut=face*discount/100,cash=face-cut,perDay=cash*rate/100/365,cost=cut+admin,need=first(cost,perDay);
   return 'Early cash OMR '+fmt(cash)+'; timing value OMR '+fmt(days*perDay)+'; OMR '+fmt(days*perDay-cost)+' net benefit. '+threshold(need,'days earlier')+(need!==null&&need>365?' Above the model horizon.':'')+' Check actual recoverability and financing.';
  }
  if(key==='field-triage'){
   const [n,avoid,v,c,f]=x;if(avoid>n)throw Error('Avoided visits cannot exceed eligible cases.');
   const cost=n*c+f,need=first(cost,v);
   return 'AED '+fmt(avoid*v-cost)+' net benefit. '+threshold(need,'avoided visits')+(need!==null&&need>n?' Above the eligible pool.':'')+' Safety and oversight remain mandatory.';
  }
  if(key==='trading-hours'){
   const [n,shift,m,w,f]=x;if(shift>n)throw Error('Shifted transactions cannot exceed transactions in the added hours.');
   return 'SAR '+fmt((n-shift)*m-w-f)+' net benefit. '+threshold(first(w+f,m),'incremental baskets');
  }
  throw Error('Unknown model.');
 }
 for(const box of document.querySelectorAll('[data-calc31]')){
  const inputs=[...box.querySelectorAll('input')],out=box.querySelector('output');
  const update=()=>{try{const vals=inputs.map(x=>{if(!x.checkValidity()||!Number.isFinite(x.valueAsNumber))throw Error('Enter valid figures within the stated bounds.');return x.valueAsNumber;});out.textContent=solve(box.dataset.calc31,vals);}catch(e){out.textContent=e.message;}};
  box.addEventListener('input',update);
  for(const button of box.querySelectorAll('button[data-mode]'))button.addEventListener('click',()=>{const alt=box.dataset.alt.split(',');inputs.forEach((x,i)=>x.value=button.dataset.mode==='stress'?alt[i]:x.defaultValue);update();});
  update();
 }
})();

// 1 January decision guides. Illustrative operating comparisons; no data is transmitted.
(() => {
 const fmt=(n,d=2)=>Number(n).toLocaleString('en-GB',{minimumFractionDigits:d,maximumFractionDigits:d});
 const first=(cost,unit)=>unit>0?Math.floor(cost/unit+1e-9)+1:null;
 const positive=(n,label)=>n===null?'No positive threshold at these inputs.':'First positive '+label+': '+fmt(n,0)+'.';
 const maximum=(available,unit,limit,label)=>available<=0?'No positive saving before '+label+'.':unit===0?'No economic '+label+' threshold at zero marginal cost; quality gates remain mandatory.':'Maximum '+label+' for positive saving: '+fmt(Math.min(limit,Math.max(0,Math.ceil(available/unit-1e-9)-1)),0)+'.';
 function solve(key,x){
  if(key==='pick-batch'){
   const [n,m,w,f,e,c]=x;
   if(e>n)throw Error('Wrong-order incidents cannot exceed completed orders.');
   const capacity=n*m*w/60,available=capacity-f;
   return 'QAR '+fmt(available-e*c)+' net value. '+maximum(available,c,n,'additional incidents')+' Realise capacity value and check accuracy.';
  }
  if(key==='supplier-return'){
   const [n,c,r,f,p,l]=x,ret=n*c-r-f,clear=n*p-l,eq=(clear+r+f)/n,next=Math.max(0,(Math.floor(eq*100+1e-8)+1)/100);
   return 'Return QAR '+fmt(ret)+'; clearance QAR '+fmt(clear)+'; QAR '+fmt(ret-clear)+' return advantage. First higher usable credit: QAR '+fmt(next)+'/unit. Check credit timing.';
  }
  if(key==='dispatch-shift'){
   const [h,w,f,n,m]=x,cost=h*w+f;
   return 'OMR '+fmt(n*m-cost,3)+' net benefit. '+positive(first(cost,m),'saved orders')+' Confirm transport and safe staffing.';
  }
  if(key==='model-routing'){
   const [n,p,l,e,o,f,r,c]=x;
   if(e>n||r>n)throw Error('Escalations and additional corrections cannot exceed eligible requests.');
   const base=n*p,minimum=n*l+n*o+f+r*c,cost=minimum+e*p;
   return 'All-strong AED '+fmt(base)+'; routed AED '+fmt(cost)+'; AED '+fmt(base-cost)+' saving. '+maximum(base-minimum,p,n,'escalations')+' Risk and quality gates remain mandatory.';
  }
  if(key==='pos-resilience'){
   const [n,m,f,r]=x,cost=f+r;
   return 'SAR '+fmt(n*m-cost)+' net benefit. '+positive(first(cost,m),'prevented abandoned baskets')+' Required controls remain mandatory.';
  }
  throw Error('Unknown model.');
 }
 for(const box of document.querySelectorAll('[data-calc01]')){
  const inputs=[...box.querySelectorAll('input')],out=box.querySelector('output');
  const update=()=>{try{const vals=inputs.map(x=>{if(!x.checkValidity()||!Number.isFinite(x.valueAsNumber))throw Error('Enter valid figures within the stated bounds.');return x.valueAsNumber;});out.textContent=solve(box.dataset.calc01,vals);}catch(e){out.textContent=e.message;}};
  box.addEventListener('input',update);
  for(const button of box.querySelectorAll('button[data-mode]'))button.addEventListener('click',()=>{const alt=box.dataset.alt.split(',');inputs.forEach((x,i)=>x.value=button.dataset.mode==='stress'?alt[i]:x.defaultValue);update();});
  update();
 }
})();

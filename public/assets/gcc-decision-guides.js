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

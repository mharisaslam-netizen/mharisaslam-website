(()=>{
 'use strict';
 const by=id=>document.getElementById(id);
 if(by('order-test')){
   const price=by('order-disc'), count=by('order-sold'), costs=by('order-cost');
   const money=new Intl.NumberFormat('en-GB',{maximumFractionDigits:2});
   function update(){
     const units=Number(count.value),discount=Number(price.value),cost=80*(100-discount)/100;
     const spend=cost*800,extra=spend-40000,gain=(80-cost)*units,stock=extra+gain;
     by('pct').textContent=discount+'%';by('sold').textContent=units;
     price.setAttribute('aria-valuetext',discount+' percent');count.setAttribute('aria-valuetext',units+' units');
     const extraCosts = Number(costs.value);
     const costLabel = 'AED ' + money.format(extraCosts);
     by('extra-cost').textContent=costLabel;
     costs.setAttribute('aria-valuetext',costLabel);
     const savedFils = 80 * discount;
     const netFils = savedFils * units - extraCosts * 100;
     by('net-gain').textContent = netFils === 0 ? 'Break-even after extra costs' :
       'AED ' + money.format(Math.abs(netFils)/100) + (netFils > 0 ? ' ahead' : ' behind') + ' after extra costs';
     const needed = savedFils ? Math.ceil(extraCosts * 100 / savedFils) : Infinity;
     by('cost-recovery').textContent = !extraCosts ? 'No extra costs entered.' :
       !savedFils ? 'There is no unit saving to absorb those costs.' :
       needed > 500 ? 'Even 500 sales would not cover these costs at this discount.' :
       'At AED ' + money.format(savedFils/100) + ' saved per unit, ' + needed + ' sales cover the extra costs.';
     for(const input of [price,count,costs])input.style.setProperty('--level',input.value/input.max*100+'%');
     for(const [id,value] of Object.entries({uc:cost,oc:spend,basecost:80*units,bigcost:units*cost,leftA:(500-units)*80,leftB:(800-units)*cost}))by(id).textContent=money.format(value);
     const compare=(amt,noun)=>Math.abs(amt)<0.005?'the same '+noun:'AED '+money.format(Math.abs(amt))+(amt<0?' less ':' more ')+noun;
     by('gain').textContent=gain>0?compare(gain,'gross profit'):'No gross profit difference';
     by('cash').textContent='The larger order takes '+compare(extra,'cash up front')+' and leaves '+compare(stock,'in stock at cost').replace('the same in stock','the same amount in stock')+'.';
   }
   price.oninput=count.oninput=costs.oninput=update;
   by('order-reset').onclick=()=>{price.value=10;count.value=400;costs.value=2000;update()};
   update();
 }
 if(!by('health-check'))return;
 const step=by('health-step'), summary=by('health-summary'), result=by('health-results'), boxes=[...step.querySelectorAll('fieldset')],prev=by('health-prev'),next=by('health-next'),reset=by('health-reset');
 let pos=0;
 const choice=b=>b.querySelector(':checked');
 function focusAt(el){
   el.focus({preventScroll:true});
   const rect=by('health-check').getBoundingClientRect();
   if(rect.top<75||rect.bottom>innerHeight)by('health-check').scrollIntoView({block:'start'});
 }
 function show(n,focus=true){
   pos=n;
   summary.hidden=true;step.hidden=false;
   boxes.forEach((b,i)=>b.hidden=i!==n);
   const current=boxes[n];
   by('health-theme').textContent=current.dataset.topic;
   by('health-count').textContent=(n+1)+' of '+boxes.length;
   step.querySelector('progress').value=n+1;
   prev.disabled=n===0;next.disabled=!choice(current);reset.hidden=!boxes.some(choice);
   next.textContent=n===boxes.length-1?'See summary':'Next question';
   if(focus)focusAt(current.querySelector('legend'));
 }
 const node=(parent,kind,t)=>{const el=document.createElement(kind);el.textContent=t;parent.append(el);return el};
 function finish(){
   if(boxes.some(b=>!choice(b)))return show(boxes.findIndex(b=>!choice(b)));
   step.hidden=true;summary.hidden=false;result.replaceChildren();
   const data=boxes.map((b,i)=>({...b.dataset,i,v:+choice(b).value}));
   const open=data.filter(row=>row.v!==0).sort((a,b)=>(a.i===2?-1:b.i===2?1:([0,3,1,2][a.v]-[0,3,1,2][b.v])||a.i-b.i));
   const h=node(result,'h3',open.length?'Your meeting agenda':'A check on consistency');h.tabIndex=-1;
   node(result,'p',open.length?(boxes.length-open.length)+' of 8 practices are consistent. '+(open.length>3?'Start with these three. ':'')+'Any cash gap comes first, followed by missing, uncertain and partial practices. Ties follow the question order.':'You marked all eight practices consistent. Test one assumption this month. Have a second manager rebuild the cash forecast and compare the two versions.');
   for (const d of open.slice(0,3)) {
     const area=node(result,'article','');node(area,'h4',d.topic);node(area,'p',d.task);
     const link=node(area,'a',d.label);link.href=d.link;
   }
   const detail=node(result,'details','');node(detail,'summary','All eight answers');
   const dl=node(detail,'dl','');
   for(const d of data){
     let row=node(dl,'div','');node(row,'dt',d.topic);
     const dd=node(row,'dd',['Consistent','Partial','No','Unsure'][d.v]);const b=node(dd,'button','Edit');b.type='button';b.setAttribute('aria-label','Edit '+d.topic);b.onclick=()=>show(d.i)
   }
   node(result,'p','This is a discussion guide based on your answers. It does not measure financial health or predict performance.').className='on-small';
   focusAt(h);
 }
 step.onchange=()=>{next.disabled=!choice(boxes[pos]);reset.hidden=false};
 prev.onclick=()=>{if(pos)show(pos-1)};
 next.onclick=()=>{if(choice(boxes[pos]))pos<boxes.length-1?show(pos+1):finish()};
 by('health-edit').onclick=()=>show(0);
 by('health-print').onclick=()=>window.print();
 reset.onclick=()=>{for(const el of step.querySelectorAll('input'))el.checked=false;result.replaceChildren();show(0)};
 for(const el of step.querySelectorAll('input')){el.autocomplete='off';el.checked=false}
 show(0,false);
})();

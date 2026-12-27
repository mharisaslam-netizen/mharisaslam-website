// Install only in the owner's private Apps Script project. Send-only MailApp.
// Configure ENQUIRY_TOKEN_SHA256 in Script Properties. Never store the token here.
function digest_(value) {
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, value, Utilities.Charset.UTF_8)
    .map(function(b){return ('0'+(b&255).toString(16)).slice(-2);}).join('');
}
function doPost(e) {
  function send(result) {
    return ContentService.createTextOutput(JSON.stringify(result)).setMimeType(ContentService.MimeType.JSON);
  }
  const blocked = {accepted:false};
  const lock = LockService.getScriptLock();
  try {
    if (!e || !e.postData || e.postData.length > 12500) return send(blocked);
    const m = JSON.parse(e.postData.contents);
    const props = PropertiesService.getScriptProperties();
    const fingerprint = props.getProperty('ENQUIRY_TOKEN_SHA256');
    if (!fingerprint || !/^[a-f0-9]{64}$/.test(m.token) || digest_(m.token)!==fingerprint) return send(blocked);
    const label = m.topic==='family'?'Family business assessment':m.topic==='retail'?'Retail software decisions':'';
    if (!label || !/^[a-f0-9-]{36}$/.test(m.id) || !/^[\w.+%-]{1,64}@[a-z\d-]+(?:\.[a-z\d-]+)+$/i.test(m.email)) return send(blocked);
    if (typeof m.name!=='string'||m.name.length>90||/[\r\n]/.test(m.name)||typeof m.question!=='string'||m.question.length>1600) return send(blocked);
    if (!lock.tryLock(4000)) return send(blocked);
    const now=Date.now();
    const recent=JSON.parse(props.getProperty('RECENT')||'[]').filter(function(r){return now-r.time<86400000;});
    const old=recent.find(function(r){return r.id===m.id;});
    if(old) return send({accepted:old.done===true,fresh:false,id:m.id});
    if(recent.length>=40 || recent.filter(function(r){return now-r.time<600000;}).length>=8 || MailApp.getRemainingDailyQuota()<1) return send(blocked);
    const entry={id:m.id,time:now,done:false};
    recent.push(entry);
    props.setProperty('RECENT',JSON.stringify(recent));
    MailApp.sendEmail({
      to:'haris@mharisaslam.com',replyTo:m.email,name:'Website questions',
      subject:'[mharisaslam.com] '+label+' · '+m.id.slice(0,8),
      body:['Reader question from '+label,'',m.name,m.email,'',m.question,'',
        m.paid?'Landing URL carried the Oman campaign tags.':'No matching Oman campaign tags.',
        'Reference '+m.id].join('\n')
    });
    entry.done=true;
    props.setProperty('RECENT',JSON.stringify(recent));
    return send({accepted:true,fresh:true,id:m.id});
  } catch(err) {return send(blocked);}
  finally {if(lock.hasLock()) lock.releaseLock();}
}

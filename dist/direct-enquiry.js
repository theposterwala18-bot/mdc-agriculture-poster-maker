const form=document.querySelector('[data-enquiry-kind]');
const submit=form.querySelector('button[type="submit"]');
const status=document.querySelector('#quoteStatus');
const endpoint='https://forms.theposterwala.in/api/enquiries';
const kind=form.dataset.enquiryKind;
const field=(id)=>document.getElementById(id)?.value.trim() || '';
let widget, pending=false, finished=false;
const punjabiErrors={
  spam_check:'ਸੁਰੱਖਿਆ ਜਾਂਚ ਦੁਬਾਰਾ ਪੂਰੀ ਕਰੋ। ਤੁਹਾਡੇ ਵੇਰਵੇ ਇੱਥੇ ਹੀ ਹਨ।',
  slow_down:'ਕੁਝ ਸਮਾਂ ਰੁਕ ਕੇ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।',
  invalid:'ਸਹੀ ਨਾਮ, ਸੰਪਰਕ ਅਤੇ ਬਾਕੀ ਲੋੜੀਂਦੇ ਵੇਰਵੇ ਭਰੋ।',
  not_sent:'ਸੁਨੇਹਾ ਭੇਜਣ ਦੀ ਪੁਸ਼ਟੀ ਨਹੀਂ ਹੋਈ। ਤੁਹਾਡੇ ਵੇਰਵੇ ਨਹੀਂ ਮਿਟੇ।'
};
const isQuote=kind==='quote';
const errors=isQuote?{
  spam_check:'Please complete the security check again. Your details are still here.',
  slow_down:'Please wait a moment and try again.',
  invalid:'Enter a valid name, contact and the other required details.',
  not_sent:'We couldn’t confirm delivery. Your details are still here.'
}:punjabiErrors;
const copy=(en,pa)=>isQuote?en:pa;
function loadTurnstile(){
  return new Promise((resolve,reject)=>{
    const script=document.createElement('script');
    script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    script.onload=resolve; script.onerror=reject;
    document.head.append(script);
  });
}
async function setup(){
  try{
    const res=await fetch(endpoint,{cache:'no-store'});
    if(!res.ok) throw Error();
    const {siteKey}=await res.json();
    if(!siteKey) throw Error();
    await loadTurnstile();
    widget=window.turnstile.render('#enquiryChallenge',{
      sitekey:siteKey,action:kind,
      callback:()=>{if(!pending&&!finished){submit.disabled=false;}},
      'expired-callback':()=>{submit.disabled=true;},
      'error-callback':()=>{submit.disabled=true;status.textContent=copy('The security check could not load. Refresh the page to try again.','ਸੁਰੱਖਿਆ ਜਾਂਚ ਲੋਡ ਨਹੀਂ ਹੋਈ। ਪੇਜ ਮੁੜ ਖੋਲ੍ਹ ਕੇ ਵੇਖੋ।');}
    });
  }catch{status.textContent=copy('The form is temporarily unavailable. Please use the email below.','ਫਾਰਮ ਹਾਲੇ ਉਪਲਬਧ ਨਹੀਂ। ਤੁਸੀਂ ਹੇਠਾਂ ਦਿੱਤੇ ਪਤੇ ’ਤੇ ਸੰਪਰਕ ਕਰ ਸਕਦੇ ਹੋ।');}
}
form.addEventListener('submit',async(event)=>{
  event.preventDefault();
  if(pending||finished||widget===undefined) return;
  const token=window.turnstile.getResponse(widget);
  if(!token){status.textContent=errors.spam_check;return;}
  pending=true;submit.disabled=true;
  status.textContent=copy('Sending…','ਭੇਜ ਰਹੇ ਹਾਂ…');
  try{
    const res=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({kind,type:field('quoteType'),name:field('quoteName'),contact:field('quoteContact'),note:field('quoteMessage'),token}),signal:AbortSignal.timeout(20000)});
    const response=await res.json();
    if(res.status===202 && response.reference){
      finished=true;
      status.textContent=copy('Your quote request was sent. Reference: ','ਸੁਨੇਹਾ ਭੇਜ ਦਿੱਤਾ ਗਿਆ। ਤੁਹਾਡਾ ਰੈਫਰੈਂਸ: ')+response.reference;
      form.reset();
      return;
    }
    status.textContent=errors[response.code]||errors.not_sent;
  }catch{status.textContent=errors.not_sent;}
  finally{
    pending=false;
    if(!finished) window.turnstile.reset(widget);
  }
});
setup();

// Stage-based progress, not a guessed completion time. 100% is reserved for a ready result.
export function formatElapsed(seconds){
 const n=Math.max(0,Math.floor(seconds));return Math.floor(n/60)+":"+String(n%60).padStart(2,"0");
}
export function processingProgress(anchor){
 const box=document.createElement("div");box.className="tpw-processing";box.hidden=true;
 box.innerHTML='<div class="tpw-processing-title"><span data-phase aria-live="polite"></span><strong data-percent></strong></div><progress max="100" value="0" aria-label="Step progress"></progress><small data-elapsed></small>';
 anchor.before(box);
 const phase=box.querySelector("[data-phase]"),percent=box.querySelector("[data-percent]"),bar=box.querySelector("progress"),elapsed=box.querySelector("[data-elapsed]");
 let started=0,timer=null,value=0,running=false;
 const stop=()=>{if(timer!==null)clearInterval(timer);timer=null;running=false;box.classList.remove("running")};
 const tick=()=>{elapsed.textContent="Elapsed "+formatElapsed((Date.now()-started)/1000)+" · Step progress"};
 function set(n,label){value=Math.max(value,Math.min(100,Math.round(n)));bar.value=value;percent.textContent=value+"%";phase.textContent=label;tick()}
 return {
  start(label="Preparing photo…"){stop();value=0;started=Date.now();box.hidden=false;box.classList.add("running");running=true;set(5,label);timer=setInterval(tick,1000)},
  step(n,label){if(running)set(Math.min(99,n),label)},
  complete(label="Photo ready"){if(!running)return;set(100,label);stop()},
  reset(){stop();box.hidden=true;value=0},
 };
}
// Translate engine updates into customer-facing steps. No raw technical loading messages.
export function progressPhase(message,percentage){
 if(Number.isFinite(percentage))return {value:percentage,label:percentage<70?"Preparing photo…":percentage<93?"Processing photo…":"Finishing photo…"};
 if(/removing background|processing locally/i.test(message))return {value:76,label:"Processing photo…"};
 if(/finishing/i.test(message))return {value:94,label:"Finishing photo…"};
 return {value:15,label:"Preparing photo…"};
}
export function friendlyProcessingError(message){
 const m=String(message||"");
 if(/integrity|incomplete model|model download|model could not download|AI could not load|engine did not load/i.test(m))return "Could not prepare the photo. Check your connection and try again.";
 if(/unexpected AI mask|unexpected mask|unknown model|AI could not run|could not run the model/i.test(m))return "Could not process this photo. Try Mobile quality or use the original.";
 return m||"Could not process this photo. Please try again.";
}

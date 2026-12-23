let active=null,epoch=0,raf=0,engine=null;
export function stopGalleryMotion(){epoch++;if(raf)cancelAnimationFrame(raf);raf=0;if(active){active.canvas.hidden=true;active.button?.setAttribute("aria-pressed","false");if(active.button)active.button.textContent="▶ Preview";active=null}}
export async function startGalleryMotion(style,canvas,button){
 if(active?.canvas===canvas){stopGalleryMotion();return}
 stopGalleryMotion();const token=++epoch;active={canvas,button};if(button){button.textContent="Loading…";button.setAttribute("aria-pressed","true")}
 try{
  engine??=Promise.all([import("./wedding-scenes.js?v=19"),import("./wedding-collection.js?v=11")]);
  const [scene,collection]=await engine;
  const tradition=collection.traditionFor(style),bank=scene.sampleBanks[tradition]||scene.samples,language=tradition==="sikh"?"pa":"en";
  const state={...bank[language],language,style,jaggo:true,reception:true,opening:"auto",photos:{}};
  await scene.loadArt(style);
  await Promise.all([document.fonts?.load('400 24px "Invite Punjabi"'),document.fonts?.load('700 24px "Invite Punjabi"')]);
  if(token!==epoch||!canvas.isConnected)return;
  if(button)button.textContent="■ Stop";canvas.hidden=false;
  const start=performance.now(),end=scene.duration(state);let last=-100;
  const tick=now=>{
   if(token!==epoch||document.hidden||!canvas.isConnected){stopGalleryMotion();return}
   const t=(now-start)/1000;
   if(t>=end){stopGalleryMotion();return}
   if(now-last>=75){last=now;scene.render(canvas.getContext("2d"),t,state)}
   raf=requestAnimationFrame(tick);
  };raf=requestAnimationFrame(tick);
 }catch{if(token===epoch){stopGalleryMotion();if(button){button.textContent="Retry Preview";button.setAttribute("aria-pressed","false")}}}
}
document.addEventListener("visibilitychange",()=>{if(document.hidden)stopGalleryMotion()});

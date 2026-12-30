// Keep the legacy editor unchanged for every original route. Rich designs
// explicitly opt in, and invalid rich IDs/modules fail closed, never entering
// a cheaper/different billing route.
const params=new URLSearchParams(location.search);
if(!params.has("rich")){
  await import("./universal-poster.js?v=5.13.4");
}else{
  const fail=(message)=>{
    for(const id of ["universalDownloadButton","universalZoomButton","universalResetButton","universalTemplateButton","universalSmartFillButton"]){
      const item=document.getElementById(id);if(item)item.disabled=true;
    }
    const title=document.getElementById("editorModuleTitle"),desc=document.getElementById("moduleDescription");
    if(title)title.textContent="Design unavailable";
    if(desc){desc.textContent=message;desc.setAttribute("role","alert");}
    const panel=document.querySelector(".universal-editor");
    if(panel)for(const d of panel.querySelectorAll("details"))d.hidden=true;
    const c=document.getElementById("universalCanvas");if(c)c.hidden=true;
    const note=document.querySelector(".universal-preview .preview-note");if(note)note.textContent="Please return to Templates and choose the design again.";
    document.body.dataset.richState="error";
  };
  try{
    const {byRichId}=await import("./rich-approved-data-20261230.js");
    const design=byRichId.get(params.get("rich"));
    if(!design||params.getAll("rich").length!==1||params.getAll("module").length!==1||params.get("module")!==design.billingModule){
      fail("This approved design and its module do not match. Open it from the template gallery.");
    }else{
      const {startRichApproved}=await import("./rich-approved-adapter-20261230.js");
      await startRichApproved(design);
    }
  }catch(error){console.error("Rich design initialization failed",error);fail("The design did not load. Refresh or return to Templates.");}
}

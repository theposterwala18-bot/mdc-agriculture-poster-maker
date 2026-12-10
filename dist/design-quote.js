const form=document.getElementById("quickQuoteForm");
form.addEventListener("submit",event=>{
 event.preventDefault();
 const type=document.getElementById("quoteType").value.trim(),name=document.getElementById("quoteName").value.trim(),contact=document.getElementById("quoteContact").value.trim(),note=document.getElementById("quoteMessage").value.trim();
 const status=document.getElementById("quoteStatus");
 if(!type||name.length<2||contact.length<5){status.textContent="Design Type, Name ਅਤੇ ਸਹੀ Contact Detail ਭਰੋ।";return}
 if(!(/[0-9]{7,}/.test(contact.replace(/[\s()+-]/g,""))||/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact))){status.textContent="ਸਹੀ Email ਜਾਂ Phone/WhatsApp ਦਿਓ।";return}
 const subject="The Poster Wala — Quick Design Quote: "+type;
 const body=["Hello The Poster Wala,","", "I would like a quote for a custom design.","", "Design: "+type,"Name: "+name,"Contact: "+contact,"Brief: "+(note||"Will share more details later."),"","Please reply with an estimate and next steps."].join("\n");
 status.textContent="Email App ਵਿੱਚ Draft ਖੁੱਲ੍ਹ ਰਿਹਾ ਹੈ। Enquiry ਭੇਜਣ ਲਈ Send ਦਬਾਓ।";
 window.location.href="mailto:theposterwala18@gmail.com?subject="+encodeURIComponent(subject)+"&body="+encodeURIComponent(body);
});
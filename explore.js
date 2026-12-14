import { db, doc, getDoc, collection, getDocs, query, orderBy, addDoc, serverTimestamp, auth } from "./firebase.js";
import { initLanguage, loadBrand, trackVisit, ensureGuest, currentLanguage, translations } from "./common.js";

initLanguage(); loadBrand(); trackVisit();

const appList=document.getElementById("appList");
const guide=document.getElementById("guidelineText");
const appCount=document.getElementById("appCount");

async function loadGuidelines(){
  try{
    const snap=await getDoc(doc(db,"site","guidelines"));
    const lang=currentLanguage();
    const data=snap.exists()?snap.data():{};
    guide.textContent=data[lang] || data.en || "Download only from official AVERASOFT links. Check the app name and version before installing.";
  }catch(e){guide.textContent="Download only from official AVERASOFT links. Check the app name and version before installing.";}
}
async function countDocs(path){
  const snap=await getDocs(collection(db,path));
  return snap.size;
}
async function rateApp(appId,star,buttons){
  try{
    await ensureGuest();
    const ratingRef=doc(db,"apps",appId,"ratings",auth.currentUser.uid);
    const old=await getDoc(ratingRef);
    if(old.exists()){alert("You have already rated this app from this browser identity.");return;}
    await import("./firebase.js").then(({setDoc})=>setDoc(ratingRef,{stars:star,createdAt:serverTimestamp()}));
    buttons.forEach(b=>b.disabled=true);
    alert("Thank you for your rating!");
    renderApps();
  }catch(e){alert("Rating could not be submitted. Check connection and Firebase Rules.");}
}
async function renderApps(){
  try{
    const snap=await getDocs(query(collection(db,"apps"),orderBy("createdAt","desc")));
    appCount.textContent=`${snap.size} ${snap.size===1?"app":"apps"}`;
    if(!snap.size){appList.innerHTML=`<div class="empty-state">${translations[currentLanguage()].noApps}</div>`;return;}
    const cards=[];
    for(const item of snap.docs){
      const app=item.data(), id=item.id;
      const [downloads,ratings]=await Promise.all([countDocs(`apps/${id}/downloads`),getDocs(collection(db,"apps",id,"ratings"))]);
      const avg=ratings.size ? (ratings.docs.reduce((s,d)=>s+(d.data().stars||0),0)/ratings.size).toFixed(1) : "—";
      const icon=app.iconUrl?`<img class="app-icon" src="${escapeAttr(app.iconUrl)}" alt="">`:`<div class="app-icon app-icon-fallback">${escapeHtml((app.name||"A").slice(0,1))}</div>`;
      const rateButtons=[1,2,3,4,5].map(n=>`<button type="button" data-star="${n}" aria-label="Rate ${n} stars">★</button>`).join("");
      cards.push(`<article class="app-card">
        ${icon}
        <div class="app-info"><h3>${escapeHtml(app.name||"Application")}</h3>
          <div class="app-meta"><span>Version ${escapeHtml(app.version||"—")}</span><span>${escapeHtml(app.category||"Application")}</span></div>
          ${app.description?`<p class="app-description">${escapeHtml(app.description)}</p>`:""}
          <div class="rating-line">★ ${avg} <span>· ${ratings.size} ${translations[currentLanguage()].ratings} · ${downloads} ${translations[currentLanguage()].downloads}</span></div>
          <div class="rate-box"><small>${translations[currentLanguage()].rate}:</small>${rateButtons}</div>
        </div>
        <a class="download-button" href="${escapeAttr(app.downloadUrl||"#")}" target="_blank" rel="noopener">↓ ${translations[currentLanguage()].download}</a>
      </article>`);
    }
    appList.innerHTML=cards.join("");
    appList.querySelectorAll(".app-card").forEach((card,index)=>{
      const appDoc=snap.docs[index];
      const buttons=[...card.querySelectorAll("[data-star]")];
      buttons.forEach(btn=>btn.addEventListener("click",()=>rateApp(appDoc.id,Number(btn.dataset.star),buttons)));
      card.querySelector(".download-button").addEventListener("click",async(event)=>{
        event.preventDefault();
        const target=event.currentTarget.href;
        try{await ensureGuest();await addDoc(collection(db,"apps",appDoc.id,"downloads"),{createdAt:serverTimestamp()});}
        catch(e){console.warn("Download event not counted",e);}
        window.location.href=target;
      });
    });
  }catch(e){console.error(e);appList.innerHTML='<div class="empty-state">Could not load applications. Check Firebase setup and Firestore Rules.</div>';}
}
function escapeHtml(v){return String(v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function escapeAttr(v){return escapeHtml(v);}
loadGuidelines();renderApps();

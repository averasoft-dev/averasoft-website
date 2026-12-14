import { auth, signInAnonymously, db, doc, getDoc, rtdb, ref, set, onDisconnect, runRTDBTransaction } from "./firebase.js";

export const translations = {
  en:{home:"Home",explore:"Explore",eyebrow:"INDEPENDENT TECHNOLOGY COMPANY",discover:"DISCOVER AVERASOFT",exploreTitle:"Explore",downloadGuide:"Download Guidelines",guideLoading:"Loading instructions…",ourApps:"Our Applications",download:"Download",downloads:"Downloads",ratings:"Ratings",rate:"Rate this app",noApps:"Applications will appear here when published."},
  bn:{home:"হোম",explore:"এক্সপ্লোর",eyebrow:"স্বতন্ত্র প্রযুক্তি প্রতিষ্ঠান",discover:"AVERASOFT আবিষ্কার করুন",exploreTitle:"এক্সপ্লোর",downloadGuide:"ডাউনলোড নির্দেশিকা",guideLoading:"নির্দেশিকা লোড হচ্ছে…",ourApps:"আমাদের অ্যাপ্লিকেশন",download:"ডাউনলোড",downloads:"ডাউনলোড",ratings:"রেটিং",rate:"এই অ্যাপ রেট করুন",noApps:"প্রকাশিত হলে অ্যাপ এখানে দেখা যাবে।"},
  ar:{home:"الرئيسية",explore:"استكشف",eyebrow:"شركة تقنية مستقلة",discover:"اكتشف AVERASOFT",exploreTitle:"استكشف",downloadGuide:"إرشادات التنزيل",guideLoading:"جارٍ تحميل التعليمات…",ourApps:"تطبيقاتنا",download:"تنزيل",downloads:"التنزيلات",ratings:"التقييمات",rate:"قيّم هذا التطبيق",noApps:"ستظهر التطبيقات هنا عند نشرها."}
};

export function currentLanguage(){
  return localStorage.getItem("avera_language") || "en";
}
export function applyLanguage(lang){
  const safe = translations[lang] ? lang : "en";
  localStorage.setItem("avera_language",safe);
  document.documentElement.lang = safe;
  document.documentElement.dir = safe === "ar" ? "rtl" : "ltr";
  document.querySelectorAll("[data-i18n]").forEach(el=>{
    const key=el.dataset.i18n;
    if(translations[safe][key]) el.textContent=translations[safe][key];
  });
  const selector=document.getElementById("languageSelect");
  if(selector) selector.value=safe;
}
export function initLanguage(){
  const selector=document.getElementById("languageSelect");
  applyLanguage(currentLanguage());
  selector?.addEventListener("change",()=>applyLanguage(selector.value));
}
export async function ensureGuest(){
  if(!auth.currentUser) await signInAnonymously(auth);
  return auth.currentUser;
}
export async function loadBrand(){
  try{
    const snap=await getDoc(doc(db,"site","settings"));
    if(!snap.exists()) return;
    const data=snap.data();
    const img=document.getElementById("companyLogo");
    const fallback=document.getElementById("logoFallback");
    if(data.logoDataUrl && img){
      img.src=data.logoDataUrl; img.hidden=false;
      if(fallback) fallback.hidden=true;
    }
    const name=document.getElementById("companyName");
    if(name && data.companyName) name.textContent=data.companyName;
  }catch(e){console.warn("Brand settings unavailable",e);}
}
export async function trackVisit(){
  try{
    const user=await ensureGuest();
    const visitorRef=ref(rtdb,`presence/${user.uid}`);
    const connectedRef=ref(rtdb,".info/connected");
    onValue(connectedRef,async snap=>{
      if(snap.val()===true){
        await onDisconnect(visitorRef).remove();
        await set(visitorRef,{connectedAt:Date.now()});
      }
    });
    // One total visit per anonymous browser identity per calendar day.
    const day=new Date().toISOString().slice(0,10);
    const key=`avera_visit_${day}`;
    if(!localStorage.getItem(key)){
      const totalRef=ref(rtdb,"stats/totalVisits");
      await runRTDBTransaction(totalRef,current=>(current||0)+1);
      localStorage.setItem(key,"1");
    }
  }catch(e){console.warn("Visitor tracking unavailable",e);}
}
export function friendlyError(error){
  const code=error?.code||"";
  if(code.includes("permission-denied")) return "Permission denied. Check Firebase Security Rules.";
  if(code.includes("auth/invalid-credential")) return "Email or password is incorrect.";
  if(code.includes("auth/unauthorized-domain")) return "Add this website domain in Firebase Authentication settings.";
  return error?.message || "Something went wrong.";
}

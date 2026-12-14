import {
  auth,db,rtdb,adminUid,signInWithEmailAndPassword,signOut,onAuthStateChanged,
  doc,getDoc,setDoc,collection,getDocs,addDoc,updateDoc,deleteDoc,serverTimestamp,
  ref,onValue
} from "./firebase.js";
import { friendlyError } from "./common.js";

const $=id=>document.getElementById(id);
const loginPanel=$("loginPanel"), dashboard=$("dashboard");
let editingId=null, allApps=[];

$("loginForm").addEventListener("submit",async e=>{
  e.preventDefault();$("loginMessage").textContent="Signing in…";
  try{await signInWithEmailAndPassword(auth,$("adminEmail").value.trim(),$("adminPassword").value);}
  catch(err){$("loginMessage").textContent=friendlyError(err);}
});
$("logoutButton").addEventListener("click",()=>signOut(auth));
onAuthStateChanged(auth,async user=>{
  if(!user || user.uid!==adminUid){
    if(user && user.uid!==adminUid) await signOut(auth);
    loginPanel.hidden=false;dashboard.hidden=true;
    if(user===null) $("loginMessage").textContent="";
    return;
  }
  loginPanel.hidden=true;dashboard.hidden=false;$("adminIdentity").textContent=user.email||"Administrator";
  await Promise.all([loadSettings(),loadApps(),watchStats()]);
});
function status(message){$("adminMessage").textContent=message;}
async function loadSettings(){
  const [settings,guides]=await Promise.all([getDoc(doc(db,"site","settings")),getDoc(doc(db,"site","guidelines"))]);
  if(settings.exists()&&settings.data().logoDataUrl){$("logoPreview").src=settings.data().logoDataUrl;$("logoPreview").hidden=false;$("logoPreviewFallback").hidden=true;}
  if(guides.exists()){const d=guides.data();$("guideEn").value=d.en||"";$("guideBn").value=d.bn||"";$("guideAr").value=d.ar||"";}
}
let compressedLogo="";
$("logoFile").addEventListener("change",async e=>{
  const file=e.target.files[0];if(!file)return;
  if(file.size>2*1024*1024){status("Choose an image under 2 MB before compression.");return;}
  try{
    compressedLogo=await compressImage(file);
    if(compressedLogo.length>270000){status("Compressed logo is still too large. Choose a smaller image.");compressedLogo="";return;}
    $("logoPreview").src=compressedLogo;$("logoPreview").hidden=false;$("logoPreviewFallback").hidden=true;
    status("Logo ready. Press Save logo.");
  }catch(err){status("Could not read this image.");}
});
function compressImage(file){
  return new Promise((resolve,reject)=>{
    const img=new Image(),url=URL.createObjectURL(file);
    img.onload=()=>{
      const canvas=document.createElement("canvas"),scale=Math.min(1,500/Math.max(img.width,img.height));
      canvas.width=Math.round(img.width*scale);canvas.height=Math.round(img.height*scale);
      canvas.getContext("2d").drawImage(img,0,0,canvas.width,canvas.height);
      URL.revokeObjectURL(url);resolve(canvas.toDataURL("image/webp",.78));
    };
    img.onerror=reject;img.src=url;
  });
}
$("saveLogoButton").addEventListener("click",async()=>{
  if(!compressedLogo){status("Select a logo image first.");return;}
  try{await setDoc(doc(db,"site","settings"),{logoDataUrl:compressedLogo,updatedAt:serverTimestamp()},{merge:true});status("Logo saved.");}
  catch(e){status(friendlyError(e));}
});
$("saveGuideButton").addEventListener("click",async()=>{
  try{await setDoc(doc(db,"site","guidelines"),{en:$("guideEn").value.trim(),bn:$("guideBn").value.trim(),ar:$("guideAr").value.trim(),updatedAt:serverTimestamp()});status("Download guidelines saved.");}
  catch(e){status(friendlyError(e));}
});
$("appForm").addEventListener("submit",async e=>{
  e.preventDefault();
  const data={name:$("appName").value.trim(),packageName:$("appPackage").value.trim(),category:$("appCategory").value.trim(),version:$("appVersion").value.trim(),downloadUrl:$("appUrl").value.trim(),iconUrl:$("appIcon").value.trim(),description:$("appDescription").value.trim(),updatedAt:serverTimestamp()};
  try{
    if(editingId) await updateDoc(doc(db,"apps",editingId),data);
    else await addDoc(collection(db,"apps"),{...data,createdAt:serverTimestamp()});
    clearForm();await loadApps();status("Application saved.");
  }catch(e){status(friendlyError(e));}
});
$("cancelEditButton").addEventListener("click",clearForm);
function clearForm(){editingId=null;$("appForm").reset();$("editingAppId").value="";}
async function loadApps(){
  const snap=await getDocs(collection(db,"apps"));allApps=snap.docs.map(d=>({id:d.id,...d.data()}));
  $("totalApps").textContent=allApps.length;
  $("adminAppList").innerHTML=allApps.map(a=>`<div class="admin-app-row"><div><strong>${esc(a.name)}</strong><small>${esc(a.version)} · ${esc(a.category)}</small></div><div class="admin-app-actions"><button data-edit="${a.id}">Edit</button><button data-delete="${a.id}">Delete</button></div></div>`).join("")||'<p class="muted">No applications added yet.</p>';
  $("adminAppList").querySelectorAll("[data-edit]").forEach(b=>b.addEventListener("click",()=>editApp(b.dataset.edit)));
  $("adminAppList").querySelectorAll("[data-delete]").forEach(b=>b.addEventListener("click",()=>removeApp(b.dataset.delete)));
  let total=0;for(const a of allApps){const r=await getDocs(collection(db,"apps",a.id,"ratings"));total+=r.size;}
  $("totalRatings").textContent=total;
}
function editApp(id){
  const a=allApps.find(x=>x.id===id);if(!a)return;editingId=id;
  $("appName").value=a.name||"";$("appPackage").value=a.packageName||"";$("appCategory").value=a.category||"";$("appVersion").value=a.version||"";
  $("appUrl").value=a.downloadUrl||"";$("appIcon").value=a.iconUrl||"";$("appDescription").value=a.description||"";
  window.scrollTo({top:$("appForm").getBoundingClientRect().top+scrollY-25,behavior:"smooth"});
}
async function removeApp(id){
  if(!confirm("Delete this application record? Existing ratings/download records may remain."))return;
  try{await deleteDoc(doc(db,"apps",id));await loadApps();status("Application removed.");}
  catch(e){status(friendlyError(e));}
}
function watchStats(){
  onValue(ref(rtdb,"presence"),snap=>{
    const count=snap.exists()?Object.keys(snap.val()).length:0;
    $("liveVisitors").textContent=count;$("liveVisitorsDetail").textContent=count;
  });
  onValue(ref(rtdb,"stats/totalVisits"),snap=>{
    const count=snap.val()||0;$("totalVisits").textContent=count;$("totalVisitsDetail").textContent=count;
  });
}
function esc(v){return String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}

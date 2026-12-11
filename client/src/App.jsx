import { Sparkles } from "lucide-react";
import React,{useEffect,useMemo,useState} from "react";
import {Home,Heart,Plus,UserRound,Shirt,CalendarDays,LogOut,Trash2,Check,Upload,Shuffle,X,Camera,LockKeyhole,UserPen} from "lucide-react";

const API_BASE=(import.meta.env.VITE_API_URL||"").replace(/\/$/,"");
const API=API_BASE+"/api";
const categories=["Tops","T-Shirts","Shirts","Crop Tops","Bottoms","Dresses","Shoes","Socks","Bags","Accessories"];
const occasions=["Everyday","College","Birthday","Party","Wedding","Travel","Casual","Formal","Festival"];
const demoImgs={
  Tops:"https://images.unsplash.com/photo-1551163943-3f6a855d1153?w=600",
  "Crop Tops":"https://images.unsplash.com/photo-1564257577-6a6b6c0a9b3d?w=600",
  Bottoms:"https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=600",
  Dresses:"https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=600",
  Shoes:"https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600",
  Socks:"https://images.unsplash.com/photo-1586350977771-b3b0 pub".replace(" pub","")+"?w=600",
  Bags:"https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=600",
  Accessories:"https://images.unsplash.com/photo-1611652022419-a9419f74343d?w=600"
};
function App(){
 const [token,setToken]=useState(localStorage.getItem("style_stack_token")||"");
 const [user,setUser]=useState(JSON.parse(localStorage.getItem("style_stack_user")||"null"));
 const [authMode,setAuthMode]=useState("login"),[authForm,setAuthForm]=useState({name:"",email:"",password:""}),[authError,setAuthError]=useState("");
 const [page,setPage]=useState("home"),[items,setItems]=useState([]),[outfits,setOutfits]=useState([]),[loading,setLoading]=useState(false),[notice,setNotice]=useState("");
 const [showAdd,setShowAdd]=useState(false),[photo,setPhoto]=useState(null),[draft,setDraft]=useState({name:"",category:"Tops",color:"",occasion:"Everyday",folder:""});
 const [selected,setSelected]=useState([]),[outfitName,setOutfitName]=useState("My new look"),[outfitOccasion,setOutfitOccasion]=useState("Everyday"),[showBuilder,setShowBuilder]=useState(false);
 const [folderFilter,setFolderFilter]=useState("All"),[customFolder,setCustomFolder]=useState("");
 const [plan,setPlan]=useState([]),[profileEdit,setProfileEdit]=useState(false),[editingPlanDate,setEditingPlanDate]=useState("");
 const [profileForm,setProfileForm]=useState({name:user?.name||"",email:user?.email||"",currentPassword:"",newPassword:"",confirmPassword:""});
 const [profileSaving,setProfileSaving]=useState(false);
 const headers=()=>({Authorization:`Bearer ${token}`});
 const imageUrl=(url)=>url?.startsWith("http")?url:(url?`${API_BASE}${url}`:"");
 async function load(){
  if(!token)return;setLoading(true);
  try{const [a,b]=await Promise.all([fetch(API+"/items",{headers:headers()}),fetch(API+"/outfits",{headers:headers()})]);if(a.status===401||b.status===401){logout();return;}setItems(await a.json());setOutfits(await b.json());}
  catch{setNotice("Could not reach the server. Check that the backend is running.");}finally{setLoading(false);}
 }
 useEffect(()=>{if(token)load();},[token]);
 async function submitAuth(e){e.preventDefault();setAuthError("");try{const r=await fetch(API+`/auth/${authMode}`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(authForm)});const d=await r.json();if(!r.ok)throw Error(d.message);localStorage.setItem("style_stack_token",d.token);localStorage.setItem("style_stack_user",JSON.stringify(d.user));setToken(d.token);setUser(d.user);}catch(err){setAuthError(err.message);}}
 async function saveProfile(e){
  e.preventDefault();
  if(profileForm.newPassword && profileForm.newPassword!==profileForm.confirmPassword){setNotice("New password and confirmation do not match.");return;}
  if(profileForm.newPassword && profileForm.newPassword.length<6){setNotice("New password must contain at least 6 characters.");return;}
  setProfileSaving(true);
  try{
   const payload={name:profileForm.name.trim(),email:profileForm.email.trim(),currentPassword:profileForm.currentPassword,newPassword:profileForm.newPassword};
   const r=await fetch(API+"/auth/profile",{method:"PATCH",headers:{...headers(),"Content-Type":"application/json"},body:JSON.stringify(payload)});
   const d=await r.json();if(!r.ok)throw Error(d.message||"Could not update profile.");
   setUser(d.user);localStorage.setItem("style_stack_user",JSON.stringify(d.user));
   setProfileForm({name:d.user.name,email:d.user.email,currentPassword:"",newPassword:"",confirmPassword:""});
   setProfileEdit(false);setNotice("Your profile has been updated successfully.");
  }catch(err){setNotice(err.message);}finally{setProfileSaving(false);}
 }
 function logout(){localStorage.removeItem("style_stack_token");localStorage.removeItem("style_stack_user");setToken("");setUser(null);setItems([]);setOutfits([]);setPage("home");}
 async function addItem(e){e.preventDefault();if(!photo){setNotice("Please choose a clothing photo first.");return;}const fd=new FormData();Object.entries(draft).forEach(([k,v])=>fd.append(k,v));fd.append("photo",photo);try{const r=await fetch(API+"/items",{method:"POST",headers:headers(),body:fd});const d=await r.json();if(!r.ok)throw Error(d.message);setItems([d,...items]);setShowAdd(false);setPhoto(null);setDraft({name:"",category:"Tops",color:"",occasion:"Everyday",folder:""});setNotice("Added to your wardrobe ✨");}catch(err){setNotice(err.message);}}
 async function deleteItem(id){if(!confirm("Remove this item from your wardrobe?"))return;await fetch(API+"/items/"+id,{method:"DELETE",headers:headers()});setItems(items.filter(x=>x._id!==id));setNotice("Item removed.");}
 async function saveOutfit(ids=selected,name=outfitName,occasion=outfitOccasion,plannedDate=""){
  if(!ids.length){setNotice("Select at least one item.");return;}
  try{
   if(editingPlanDate){
    const existing=outfits.find(o=>o.plannedDate===editingPlanDate);
    const payload={itemIds:ids,name,occasion,plannedDate:editingPlanDate};
    const r=existing?await fetch(API+"/outfits/"+existing._id,{method:"PATCH",headers:{...headers(),"Content-Type":"application/json"},body:JSON.stringify(payload)}):await fetch(API+"/outfits",{method:"POST",headers:{...headers(),"Content-Type":"application/json"},body:JSON.stringify(payload)});
    const d=await r.json();if(!r.ok)throw Error(d.message);
    setOutfits(old=>existing?old.map(o=>o._id===d._id?d:o):[d,...old]);
    setPlan(old=>old.map(p=>p.date===editingPlanDate?{...p,items:items.filter(i=>ids.includes(i._id)),name,favourite:d.favourite,savedOutfitId:d._id}:p));
    setEditingPlanDate("");setSelected([]);setShowBuilder(false);setNotice("Your planned outfit has been updated and is now visible!");return;
   }
   const r=await fetch(API+"/outfits",{method:"POST",headers:{...headers(),"Content-Type":"application/json"},body:JSON.stringify({itemIds:ids,name,occasion,plannedDate})});const d=await r.json();if(!r.ok)throw Error(d.message);setOutfits(old=>[d,...old]);setSelected([]);setShowBuilder(false);setNotice("Outfit saved!");
  }catch(err){setNotice(err.message);}
 }
 async function toggleFav(o){try{const r=await fetch(API+"/outfits/"+o._id,{method:"PATCH",headers:{...headers(),"Content-Type":"application/json"},body:JSON.stringify({favourite:!o.favourite})});const d=await r.json();if(!r.ok)throw Error(d.message);setOutfits(old=>old.map(x=>x._id===d._id?d:x));setPlan(old=>old.map(p=>p.date===d.plannedDate?{...p,favourite:d.favourite}:p));}catch(err){setNotice(err.message);}}
 async function togglePlanFavourite(p){
  const existing=outfits.find(o=>o.plannedDate===p.date);
  try{
   let d;
   if(existing){const r=await fetch(API+"/outfits/"+existing._id,{method:"PATCH",headers:{...headers(),"Content-Type":"application/json"},body:JSON.stringify({favourite:!existing.favourite})});d=await r.json();if(!r.ok)throw Error(d.message);setOutfits(old=>old.map(o=>o._id===d._id?d:o));}
   else{const r=await fetch(API+"/outfits",{method:"POST",headers:{...headers(),"Content-Type":"application/json"},body:JSON.stringify({itemIds:p.items.map(i=>i._id),name:p.name||`${p.day} look`,occasion:"Everyday",plannedDate:p.date,favourite:true})});d=await r.json();if(!r.ok)throw Error(d.message);setOutfits(old=>[d,...old]);}
   setPlan(old=>old.map(x=>x.date===p.date?{...x,favourite:d.favourite,savedOutfitId:d._id}:x));setNotice(d.favourite?"Added to your favourites ♥":"Removed from your favourites.");
  }catch(err){setNotice(err.message);}
 }
 async function deleteOutfit(id){await fetch(API+"/outfits/"+id,{method:"DELETE",headers:headers()});setOutfits(outfits.filter(o=>o._id!==id));}
 const folders=useMemo(()=>["All",...new Set(items.map(i=>i.folder).filter(Boolean))],[items]);
 const visibleItems=items.filter(i=>(folderFilter==="All"||i.folder===folderFilter||i.category===folderFilter));
 function toggleSelect(id){setSelected(s=>s.includes(id)?s.filter(x=>x!==id):[...s,id]);}
 function buildLook(pool){
  const shuffled=[...pool].sort(()=>Math.random()-.5),chosen=[];
  const tops=shuffled.filter(i=>["Tops","T-Shirts","T-Shirt","T shirt","Shirts","Crop Tops"].includes(i.category));
  const dress=shuffled.find(i=>i.category==="Dresses");
  const top=tops[0],bottom=shuffled.find(i=>i.category==="Bottoms");
  // A dress is the main piece; a shirt/top may be layered with it. Otherwise use separates.
  if(dress){chosen.push(dress);if(top)chosen.push(top);}
  else {if(top)chosen.push(top);if(bottom)chosen.push(bottom);}
  for(const cat of ["Shoes","Socks","Bags"]){const x=shuffled.find(i=>i.category===cat);if(x&&!chosen.includes(x))chosen.push(x);}
  // Accessories can be layered (for example, earrings plus a necklace), so retain every uploaded accessory.
  chosen.push(...shuffled.filter(i=>i.category==="Accessories"&&!chosen.includes(i)));
  return chosen.length?chosen:[shuffled[0]].filter(Boolean);
 }
 function generate(occasion="Everyday",date=""){
  const pool=items.filter(i=>i.occasion==="Everyday"||i.occasion===occasion||occasion==="Everyday");
  if(!pool.length){setNotice("Add some clothes first to generate outfits.");return;}
  const chosen=buildLook(pool);
  if(date){saveOutfit(chosen.map(x=>x._id),`${occasion} look`,occasion,date);return;}
  setEditingPlanDate("");setSelected(chosen.map(x=>x._id));setOutfitName(`${occasion} look`);setOutfitOccasion(occasion);setShowBuilder(true);setPage("home");
 }
 function makeWeek(){
  if(!items.length){setNotice("Add clothes to your wardrobe before planning your week.");return;}
  const days=["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"],start=new Date(),monday=new Date(start);monday.setDate(start.getDate()-((start.getDay()+6)%7));
  const generated=days.map((day,idx)=>{const date=new Date(monday);date.setDate(monday.getDate()+idx);const dateKey=`${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,"0")}-${String(date.getDate()).padStart(2,"0")}`;const chosen=buildLook(items);const saved=outfits.find(o=>o.plannedDate===dateKey);return {day,date:dateKey,items:chosen,name:saved?.name||`${day} look`,favourite:!!saved?.favourite,savedOutfitId:saved?._id};});
  setPlan(generated);setPage("week");
 }
 if(!token)return <main className="auth-shell"><div className="auth-art"><div className="art-copy"><span className="eyebrow">YOUR PERSONAL STYLE SPACE</span><h1>Make room<br/>for <em>your style.</em></h1><p>A little wardrobe magic, every day.</p></div><div className="floating-look"><img src="https://images.unsplash.com/photo-1483985988355-763728e1935b?w=900" alt="Fashion inspiration"/><span>Curate your everyday look</span></div></div><form className="auth-card" onSubmit={submitAuth}><div className="brand-mark">s<span>.</span></div><p className="eyebrow">WELCOME TO STYLE STACK</p><h2>{authMode==="login"?"Welcome back":"Create your account"}</h2><p className="muted">Your wardrobe, thoughtfully organized.</p>{authMode==="signup"&&<label>Your name<input required value={authForm.name} onChange={e=>setAuthForm({...authForm,name:e.target.value})} placeholder="Enter your name"/></label>}<label>Email address<input type="email" required value={authForm.email} onChange={e=>setAuthForm({...authForm,email:e.target.value})} placeholder="you@example.com"/></label><label>Password<input type="password" minLength="6" required value={authForm.password} onChange={e=>setAuthForm({...authForm,password:e.target.value})} placeholder="At least 6 characters"/></label>{authError&&<p className="error">{authError}</p>}<button className="primary full">{authMode==="login"?"Log in":"Create account"}</button><p className="switch-auth">{authMode==="login"?"New to Style Stack?":"Already have an account?"} <button type="button" onClick={()=>setAuthMode(authMode==="login"?"signup":"login")}>{authMode==="login"?"Sign up":"Log in"}</button></p></form></main>;

 return <div className="app-shell">
  <header className="topbar"><button className="wordmark" onClick={()=>setPage("home")}>style-stack<span>.</span></button><div className="top-actions"><span className="welcome">A little style inspiration, {user?.name?.split(" ")[0]||"you"}</span><button className="avatar" onClick={()=>setPage("profile")}>{user?.name?.[0]?.toUpperCase()||"U"}</button></div></header>
  <main className="content">
   {page==="home"&&<><section className="hero"><div><span className="eyebrow">YOUR WARDROBE, REIMAGINED</span><h1>Good style starts<br/>with <em>what you own.</em></h1><p>Mix, match and make something lovely.</p><button className="dark-btn" onClick={()=>setShowBuilder(true)}>Create an outfit <Sparkles size={16}/></button></div><div className="hero-photo"><img src="https://images.unsplash.com/photo-1483985988355-763728e1935b?w=900" alt="Fashion editorial"/><span>YOUR STYLE, YOUR STORY</span></div></section>
   <section className="section-head"><div><span className="eyebrow">THE COLLECTION</span><h2>Your wardrobe <small>({items.length})</small></h2></div><button className="text-btn" onClick={()=>setPage("wardrobe")}>View all ↗</button></section>
   <div className="category-pills">{["All",...categories].map(c=><button className={folderFilter===c?"active":""} key={c} onClick={()=>{setFolderFilter(c);setPage("wardrobe")}}>{c}</button>)}</div>
   <div className="item-grid">{items.slice(0,4).map(item=><ItemCard key={item._id} item={item} onDelete={deleteItem} imageUrl={imageUrl}/>)}
    {!items.length&&<div className="empty-state"><div className="empty-icon"><Shirt/></div><h3>Your wardrobe is waiting</h3><p>Add your first piece and start creating looks that feel like you.</p><button className="dark-btn" onClick={()=>setShowAdd(true)}><Plus size={16}/> Add your first item</button></div>}
   </div>
   <section className="planner-banner"><div><span className="eyebrow">A WEEK OF GOOD OUTFITS</span><h2>Let us plan your<br/><em>Monday to Sunday.</em></h2><p>Fresh combinations from pieces you already own.</p><button className="light-btn" onClick={makeWeek}>Plan my week <CalendarDays size={16}/></button></div><div className="planner-stamp">7<br/><small>DAYS OF<br/>STYLE</small></div></section>
   <section className="section-head"><div><span className="eyebrow">SAVED WITH LOVE</span><h2>Favourite looks</h2></div><button className="text-btn" onClick={()=>setPage("favourites")}>See all ↗</button></section><div className="outfit-grid">{outfits.filter(o=>o.favourite).slice(0,3).map(o=><OutfitCard key={o._id} outfit={o} onFav={toggleFav} onDelete={deleteOutfit} imageUrl={imageUrl}/>)}</div>
   </>}
   {page==="wardrobe"&&<><PageTitle eyebrow="EVERY PIECE HAS A PLACE" title="My wardrobe" sub={`${items.length} pieces, endless possibilities.`}/><div className="category-pills">{folders.concat(categories.filter(c=>!folders.includes(c))).map(c=><button className={folderFilter===c?"active":""} key={c} onClick={()=>setFolderFilter(c)}>{c}</button>)}</div><div className="item-grid">{visibleItems.map(item=><ItemCard key={item._id} item={item} onDelete={deleteItem} imageUrl={imageUrl}/>)}</div>{!visibleItems.length&&<Empty text="No pieces in this collection yet. Add something you love." action={()=>setShowAdd(true)}/>}</>}
   {page==="favourites"&&<><PageTitle eyebrow="THE LOOKS YOU LOVE" title="Saved favourites" sub="Your go-to combinations, all in one place."/><div className="outfit-grid">{outfits.filter(o=>o.favourite).map(o=><OutfitCard key={o._id} outfit={o} onFav={toggleFav} onDelete={deleteOutfit} imageUrl={imageUrl}/>)}</div>{!outfits.some(o=>o.favourite)&&<Empty text="Your favourite looks will live here."/>}</>}
   {page==="week"&&<><PageTitle eyebrow="YOUR WEEK, STYLED" title="Outfit calendar" sub="A little inspiration for every day."/><div className="week-grid">{plan.map(p=><div className="day-card" key={p.day}><div className="day-top"><div><b>{p.day}</b><small>{p.date}</small></div><div className="day-actions"><span>{p.items.length} pieces</span><button className={`heart-btn ${p.favourite?"liked":""}`} aria-label={p.favourite?"Remove from favourites":"Add to favourites"} title={p.favourite?"Remove from favourites":"Add to favourites"} onClick={()=>togglePlanFavourite(p)}><Heart size={19} fill={p.favourite?"currentColor":"none"}/></button></div></div><div className="mini-items">{p.items.map(i=><img key={i._id} src={imageUrl(i.imageUrl)} alt={i.name} title={`${i.name} · ${i.category}`}/>)}</div><div className="planned-item-names">{p.items.map(i=>i.name).join(" · ")}</div><button className="text-btn" onClick={()=>{setEditingPlanDate(p.date);setSelected(p.items.map(i=>i._id));setOutfitName(p.name||`${p.day} look`);setOutfitOccasion("Everyday");setShowBuilder(true)}}>Edit look ↗</button></div>)}</div><button className="dark-btn" onClick={makeWeek}><Shuffle size={16}/> Shuffle the week</button></>}
   {page==="profile"&&<><PageTitle eyebrow="YOUR PERSONAL SPACE" title="Profile" sub="A wardrobe that is uniquely yours."/><div className="profile-card"><div className="profile-avatar">{user?.name?.[0]?.toUpperCase()}</div><div><h3>{user?.name}</h3><p>{user?.email}</p><p className="muted">{items.length} wardrobe pieces · {outfits.length} saved outfits</p></div></div><div className="profile-actions"><button className="outline-btn" onClick={()=>{setProfileForm({name:user?.name||"",email:user?.email||"",currentPassword:"",newPassword:"",confirmPassword:""});setProfileEdit(true);}}><UserPen size={16}/> Edit profile & password</button><button className="outline-btn" onClick={logout}><LogOut size={16}/> Log out</button></div></>}
  </main>
  <nav className="bottom-nav"><button className={page==="home"?"selected":""} onClick={()=>setPage("home")}><Home/><span>Home</span></button><button className={page==="wardrobe"?"selected":""} onClick={()=>setPage("wardrobe")}><Shirt/><span>Wardrobe</span></button><button className="add-nav" onClick={()=>setShowAdd(true)} aria-label="Add clothing"><Plus/></button><button className={page==="favourites"?"selected":""} onClick={()=>setPage("favourites")}><Heart/><span>Favourites</span></button><button className={page==="week"?"selected":""} onClick={makeWeek}><CalendarDays/><span>Planner</span></button><button className={page==="profile"?"selected":""} onClick={()=>setPage("profile")}><UserRound/><span>Profile</span></button></nav>
  {profileEdit&&<div className="modal-backdrop" onMouseDown={e=>e.target===e.currentTarget&&setProfileEdit(false)}><form className="modal" onSubmit={saveProfile}><div className="modal-head"><div><span className="eyebrow">ACCOUNT SETTINGS</span><h2>Edit your profile</h2></div><button type="button" className="icon-btn" onClick={()=>setProfileEdit(false)}><X/></button></div><label>Full name<input required value={profileForm.name} onChange={e=>setProfileForm({...profileForm,name:e.target.value})} placeholder="Your name"/></label><label>Email address<input required type="email" value={profileForm.email} onChange={e=>setProfileForm({...profileForm,email:e.target.value})} placeholder="you@example.com"/></label><div className="password-section"><h3><LockKeyhole size={16}/> Change password</h3><p className="muted">Leave the password fields blank if you only want to update your name or email.</p><label>Current password<input type="password" autoComplete="current-password" value={profileForm.currentPassword} onChange={e=>setProfileForm({...profileForm,currentPassword:e.target.value})} placeholder="Enter current password"/></label><label>New password<input type="password" autoComplete="new-password" minLength="6" value={profileForm.newPassword} onChange={e=>setProfileForm({...profileForm,newPassword:e.target.value})} placeholder="At least 6 characters"/></label><label>Confirm new password<input type="password" autoComplete="new-password" value={profileForm.confirmPassword} onChange={e=>setProfileForm({...profileForm,confirmPassword:e.target.value})} placeholder="Re-enter new password"/></label></div><button className="primary full" disabled={profileSaving}>{profileSaving?"Saving changes…":"Save changes"}</button></form></div>}
  {showAdd&&<div className="modal-backdrop" onMouseDown={e=>e.target===e.currentTarget&&setShowAdd(false)}><form className="modal" onSubmit={addItem}><div className="modal-head"><div><span className="eyebrow">ADD A NEW PIECE</span><h2>Make it part of your wardrobe</h2></div><button type="button" className="icon-btn" onClick={()=>setShowAdd(false)}><X/></button></div><label className="upload-box"><Camera/><b>{photo?photo.name:"Choose a clothing photo"}</b><small>Use camera or browse your gallery · JPG, PNG or WEBP · Max 6MB</small><input type="file" accept="image/*" onChange={e=>setPhoto(e.target.files?.[0]||null)}/></label>{photo&&<img className="photo-preview" src={URL.createObjectURL(photo)} alt="Preview"/>}<div className="form-grid"><label>Item name<input value={draft.name} onChange={e=>setDraft({...draft,name:e.target.value})} placeholder="e.g. Peach linen shirt"/></label><label>Category<select value={draft.category} onChange={e=>setDraft({...draft,category:e.target.value})}>{categories.map(c=><option>{c}</option>)}</select></label><label>Colour<input value={draft.color} onChange={e=>setDraft({...draft,color:e.target.value})} placeholder="e.g. Peach"/></label><label>Occasion<select value={draft.occasion} onChange={e=>setDraft({...draft,occasion:e.target.value})}>{occasions.map(c=><option>{c}</option>)}</select></label><label className="span-two">Folder (optional)<input value={draft.folder} onChange={e=>setDraft({...draft,folder:e.target.value})} placeholder="e.g. Traditional Wear or Winter Edit"/></label></div><button className="primary full">Add to my wardrobe</button></form></div>}
  {showBuilder&&<div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget){setShowBuilder(false);setEditingPlanDate("")}}}><div className="modal builder-modal"><div className="modal-head"><div><span className="eyebrow">CREATE SOMETHING LOVELY</span><h2>Outfit studio</h2></div><button className="icon-btn" onClick={()=>{setShowBuilder(false);setEditingPlanDate("")}}><X/></button></div><p className="muted">Choose pieces from your wardrobe to bring a look together.</p><div className="builder-fields"><label>Outfit name<input value={outfitName} onChange={e=>setOutfitName(e.target.value)}/></label><label>Occasion<select value={outfitOccasion} onChange={e=>setOutfitOccasion(e.target.value)}>{occasions.map(c=><option>{c}</option>)}</select></label></div><div className="select-grid">{items.map(i=><button key={i._id} className={`select-item ${selected.includes(i._id)?"chosen":""}`} onClick={()=>toggleSelect(i._id)}><img src={imageUrl(i.imageUrl)} alt={i.name}/><span>{i.name} · {i.category}</span>{selected.includes(i._id)&&<Check className="checkmark"/>}</button>)}</div>{!items.length&&<Empty text="Add clothing pieces first to start styling." action={()=>{setShowBuilder(false);setShowAdd(true)}}/>}<div className="builder-footer"><span>{selected.length} pieces selected</span><button className="primary" disabled={!selected.length} onClick={()=>saveOutfit()}>{editingPlanDate?"Update planned look":"Save outfit"}</button></div></div></div>}
  {notice&&<div className="toast" onClick={()=>setNotice("")}>{notice}<button><X size={14}/></button></div>}
 </div>;
}
function ItemCard({item,onDelete,imageUrl}){return <article className="item-card"><div className="item-photo"><img src={imageUrl(item.imageUrl)} alt={item.name}/><button className="delete-float" onClick={()=>onDelete(item._id)} title="Remove item"><Trash2 size={15}/></button></div><div className="item-meta"><div><b>{item.name}</b><small>{item.category}{item.color?` · ${item.color}`:""}</small></div></div></article>}
function OutfitCard({outfit,onFav,onDelete,imageUrl}){return <article className="outfit-card"><div className="outfit-images">{(outfit.itemIds||[]).slice(0,8).map(i=><img key={i._id} src={imageUrl(i.imageUrl)} alt={i.name}/>)}</div><div className="outfit-meta"><div><b>{outfit.name}</b><small>{outfit.occasion}</small></div><button onClick={()=>onFav(outfit)} className={`heart-btn ${outfit.favourite?"liked":""}`}><Heart size={18} fill={outfit.favourite?"currentColor":"none"}/></button></div></article>}
function PageTitle({eyebrow,title,sub}){return <div className="page-title"><span className="eyebrow">{eyebrow}</span><h1>{title}</h1><p>{sub}</p></div>}
function Empty({text,action}){return <div className="empty-state compact"><div className="empty-icon"><Shirt/></div><p>{text}</p>{action&&<button className="dark-btn" onClick={action}><Plus size={16}/> Add clothing</button>}</div>}
export default App;

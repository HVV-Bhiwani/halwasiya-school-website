document.getElementById("year").textContent=new Date().getFullYear();
const current=location.pathname.split("/").pop()||"index.html";
document.querySelectorAll("nav a[data-page]").forEach(a=>{if(a.dataset.page===current)a.classList.add("active");a.addEventListener("click",()=>document.querySelector("nav").classList.remove("open"))});
const toast=msg=>{const t=document.getElementById("toast");if(!t)return;t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2600)};
const revealObserver=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add("visible");revealObserver.unobserve(e.target)}}),{threshold:.12});
document.querySelectorAll(".reveal").forEach(el=>revealObserver.observe(el));
const dbName="hvv-school-gallery-v2";
function openDB(){return new Promise((resolve,reject)=>{const req=indexedDB.open(dbName,2);req.onupgradeneeded=()=>{const db=req.result;if(!db.objectStoreNames.contains("photos"))db.createObjectStore("photos",{keyPath:"id",autoIncrement:true});if(!db.objectStoreNames.contains("albumPhotos"))db.createObjectStore("albumPhotos",{keyPath:"id",autoIncrement:true});if(!db.objectStoreNames.contains("albums"))db.createObjectStore("albums",{keyPath:"category"})};req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)})}
async function dbAll(){const db=await openDB();return new Promise((res,rej)=>{const r=db.transaction("photos").objectStore("photos").getAll();r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})}
async function dbAdd(item){const db=await openDB();return new Promise((res,rej)=>{const r=db.transaction("photos","readwrite").objectStore("photos").add(item);r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})}
async function dbDelete(id){const db=await openDB();return new Promise((res,rej)=>{const r=db.transaction("photos","readwrite").objectStore("photos").delete(id);r.onsuccess=()=>res();r.onerror=()=>rej(r.error)})}
function escapeHTML(s){return s.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
async function renderGallery(){const grid=document.getElementById("galleryGrid");if(!grid)return;try{const photos=await dbAll();if(!photos.length){grid.innerHTML='<div class="empty"><div style="font-size:38px">📷</div><b>Your school memories will appear here.</b><br>Use the Upload Photos button to add your first pictures.</div>';return}grid.innerHTML=photos.map(p=>`<article class="photo-card"><div class="photo-img"><img src="${p.data}" alt="${escapeHTML(p.title)}" loading="lazy"></div><div class="photo-meta"><button class="delete" data-delete="${p.id}">Delete</button><strong>${escapeHTML(p.title)}</strong><small>Halwasiya Vidya Vihar</small></div></article>`).join("");grid.querySelectorAll("[data-delete]").forEach(b=>b.onclick=async()=>{if(confirm("Delete this photo from this browser?")){await dbDelete(Number(b.dataset.delete));renderGallery();toast("Photo deleted.")}})}catch(e){grid.innerHTML='<div class="empty">Your browser could not open photo storage. Please use an updated version of Chrome.</div>'}}
const upload=document.getElementById("quickUpload");
if(upload)upload.addEventListener("change",async e=>{const files=[...e.target.files].filter(f=>f.type.startsWith("image/"));if(!files.length){toast("Please choose image files.");return}let added=0;for(const file of files){if(file.size>8*1024*1024){toast(file.name+" is over 8 MB. Skipped.");continue}const data=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(file)});const title=file.name.replace(/\.[^.]+$/,"").replace(/[_-]/g," ");await dbAdd({title,data,created:Date.now()});added++}e.target.value="";await renderGallery();toast(added+" photo(s) added successfully.")});
renderGallery();

// Independent Campus Life albums with persistent browser storage.
const campusCategories=[
  {name:"ATL",icon:"🚀"},{name:"Physics Lab",icon:"⚛️"},{name:"Biology Lab",icon:"🧬"},
  {name:"Chemistry Lab",icon:"🧪"},{name:"Computer Lab",icon:"💻"},{name:"Sports",icon:"⚽"},
  {name:"Green Campus",icon:"🌳"},{name:"Art & Dance",icon:"🎨"},{name:"Classrooms & Library",icon:"📚"}
];
let activeAlbum=null,selectedAlbumPhoto=null,lightboxPhotos=[],lightboxIndex=0;
function albumRequest(store,mode,action,value){return openDB().then(db=>new Promise((resolve,reject)=>{const tx=db.transaction(store,mode);const req=action==="getAll"?tx.objectStore(store).getAll():action==="get"?tx.objectStore(store).get(value):action==="put"?tx.objectStore(store).put(value):tx.objectStore(store).delete(value);req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)}))}
const getAlbumPhotos=async category=>(await albumRequest("albumPhotos","readonly","getAll")).filter(p=>p.category===category);
const getAlbum=category=>albumRequest("albums","readonly","get",category);
const saveAlbum=album=>albumRequest("albums","readwrite","put",album);
const addAlbumPhoto=photo=>albumRequest("albumPhotos","readwrite","put",photo);
const removeAlbumPhoto=id=>albumRequest("albumPhotos","readwrite","delete",id);
function safeText(value){return String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
async function renderCampusCategories(){
 const grid=document.getElementById("campusAlbumGrid");if(!grid)return;
 const photos=await albumRequest("albumPhotos","readonly","getAll");const albums=await albumRequest("albums","readonly","getAll");
 grid.innerHTML=campusCategories.map(cat=>{const album=albums.find(a=>a.category===cat.name);const cover=album&&photos.find(p=>p.id===album.coverPhotoId);const count=photos.filter(p=>p.category===cat.name).length;
 return `<button class="album-category" type="button" data-open-album="${safeText(cat.name)}">${cover?`<img src="${cover.data}" alt="${safeText(cat.name)} thumbnail">`:`<div class="album-placeholder">${cat.icon}</div>`}<strong>${safeText(cat.name)}${count?` <small style="color:#718096;font-weight:600">· ${count} photo${count===1?"":"s"}</small>`:""}</strong></button>`}).join("");
 grid.querySelectorAll("[data-open-album]").forEach(btn=>btn.addEventListener("click",()=>openCampusAlbum(btn.dataset.openAlbum)));
}
async function openCampusAlbum(category){activeAlbum=category;selectedAlbumPhoto=null;document.getElementById("campusAlbumGrid").hidden=true;document.getElementById("campusAlbumView").hidden=false;document.getElementById("albumTitle").textContent=category;await renderAlbumPhotos();}
async function renderAlbumPhotos(){
 const photos=await getAlbumPhotos(activeAlbum);const grid=document.getElementById("albumPhotoGrid");
 document.getElementById("albumCount").textContent=`${photos.length} photo${photos.length===1?"":"s"} in this album`;
 grid.innerHTML=photos.length?photos.map(p=>`<div class="album-photo ${selectedAlbumPhoto===p.id?"selected":""}" data-photo="${p.id}"><img src="${p.data}" alt="${safeText(p.title)}"><span class="photo-select">${selectedAlbumPhoto===p.id?"✓ Selected":"Select"}</span><button class="photo-delete" type="button" data-remove="${p.id}" aria-label="Delete ${safeText(p.title)}">×</button></div>`).join(""):`<div class="album-empty"><div style="font-size:38px">📷</div><b>No photos added yet</b><br>Use “Add Photos” to add pictures to ${safeText(activeAlbum)}.</div>`;
 document.getElementById("setAlbumCover").disabled=!selectedAlbumPhoto;
 grid.querySelectorAll(".album-photo").forEach(card=>{card.addEventListener("click",e=>{if(e.target.closest("[data-remove]"))return;const id=Number(card.dataset.photo);selectedAlbumPhoto=selectedAlbumPhoto===id?null:id;renderAlbumPhotos()});card.querySelector("img")?.addEventListener("dblclick",()=>openAlbumLightbox(photos,photos.findIndex(p=>p.id===Number(card.dataset.photo))))});
 grid.querySelectorAll("[data-remove]").forEach(btn=>btn.addEventListener("click",async e=>{e.stopPropagation();if(!confirm("Delete this photo from this album?"))return;const id=Number(btn.dataset.remove);await removeAlbumPhoto(id);const album=await getAlbum(activeAlbum);if(album?.coverPhotoId===id)await saveAlbum({...album,coverPhotoId:null});if(selectedAlbumPhoto===id)selectedAlbumPhoto=null;await renderAlbumPhotos();await renderCampusCategories();toast("Photo deleted.")}));
}
const albumUpload=document.getElementById("albumUpload");
if(albumUpload)albumUpload.addEventListener("change",async e=>{const files=[...e.target.files].filter(f=>f.type.startsWith("image/"));let added=0;for(const file of files){if(file.size>8*1024*1024){toast(file.name+" is over 8 MB. Skipped.");continue}const data=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(file)});await addAlbumPhoto({category:activeAlbum,title:file.name.replace(/\.[^.]+$/,""),data,created:Date.now()});added++}e.target.value="";await renderAlbumPhotos();await renderCampusCategories();toast(added+" photo(s) added to "+activeAlbum+".")});
const backAlbum=document.getElementById("albumBack");if(backAlbum)backAlbum.addEventListener("click",()=>{document.getElementById("campusAlbumView").hidden=true;document.getElementById("campusAlbumGrid").hidden=false;activeAlbum=null;selectedAlbumPhoto=null;renderCampusCategories()});
const coverButton=document.getElementById("setAlbumCover");if(coverButton)coverButton.addEventListener("click",async()=>{if(!selectedAlbumPhoto)return;await saveAlbum({category:activeAlbum,coverPhotoId:selectedAlbumPhoto});await renderCampusCategories();toast("Thumbnail updated for "+activeAlbum+".")});
function openAlbumLightbox(photos,index){if(!photos.length)return;lightboxPhotos=photos;lightboxIndex=index;updateAlbumLightbox();document.getElementById("albumLightbox").hidden=false}
function updateAlbumLightbox(){document.getElementById("lightboxImage").src=lightboxPhotos[lightboxIndex].data}
function closeAlbumLightbox(){document.getElementById("albumLightbox").hidden=true}
const lbClose=document.getElementById("lightboxClose");if(lbClose)lbClose.addEventListener("click",closeAlbumLightbox);
const lbPrev=document.getElementById("lightboxPrev");if(lbPrev)lbPrev.addEventListener("click",()=>{lightboxIndex=(lightboxIndex-1+lightboxPhotos.length)%lightboxPhotos.length;updateAlbumLightbox()});
const lbNext=document.getElementById("lightboxNext");if(lbNext)lbNext.addEventListener("click",()=>{lightboxIndex=(lightboxIndex+1)%lightboxPhotos.length;updateAlbumLightbox()});
const lb=document.getElementById("albumLightbox");if(lb)lb.addEventListener("click",e=>{if(e.target===lb)closeAlbumLightbox()});
if(document.getElementById("campusAlbumGrid"))renderCampusCategories();

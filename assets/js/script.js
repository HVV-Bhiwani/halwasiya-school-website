const pages=[...document.querySelectorAll('.page')];
const nav=document.getElementById('mainNav');
function showPage(id){
 if(!document.getElementById(id))return;
 pages.forEach(p=>p.classList.toggle('active',p.id===id));
 document.querySelectorAll('[data-page]').forEach(b=>b.classList.toggle('active',b.dataset.page===id));
 nav.classList.remove('open');
 window.scrollTo({top:0,behavior:'smooth'});
 history.replaceState(null,'','#'+id);
}
document.querySelectorAll('[data-page]').forEach(b=>b.addEventListener('click',()=>showPage(b.dataset.page)));
document.querySelectorAll('[data-go]').forEach(b=>b.addEventListener('click',()=>showPage(b.dataset.go)));
document.getElementById('menuToggle').addEventListener('click',()=>nav.classList.toggle('open'));
document.getElementById('year').textContent=new Date().getFullYear();
// Gallery opens as category cards; photographs appear only after a category is selected.
const galleryItems=[...document.querySelectorAll('.gallery-item')];
const galleryCategories=document.getElementById('galleryCategories');
const galleryBrowser=document.getElementById('galleryBrowser');
const galleryDetail=document.getElementById('galleryDetail');
const galleryCategoryTitle=document.getElementById('galleryCategoryTitle');
const galleryCategoryDescription=document.getElementById('galleryCategoryDescription');
const categoryInfo={
 campus:{title:'Campus',description:'Our school building, surroundings and leadership.',coverAlt:'School campus'},
 awards:{title:'Achievements',description:'Celebrations of success and student accomplishments.',coverAlt:'Achievement celebration'},
 events:{title:'Events',description:'Special occasions, competitions and school gatherings.',coverAlt:'School event'},
 atal:{title:'Atal Tinkering Lab',description:'Innovation, creativity and hands-on learning at our ATL.',coverAlt:'Atal Tinkering Lab'},
 computer:{title:'Computer Lab',description:'Technology-enabled learning and computer education.',coverAlt:'Computer laboratory'},
 activity:{title:'Activities',description:'Classroom activities, participation and joyful learning.',coverAlt:'School activities'},
 primary:{title:'Primary School',description:'Memorable moments from our primary classes.',coverAlt:'Primary school'}
};
Object.entries(categoryInfo).forEach(([key,info])=>{
 const items=galleryItems.filter(item=>item.dataset.category===key);
 if(!items.length)return;
 const firstImage=items[0].querySelector('img');
 const card=document.createElement('button');card.type='button';card.className='gallery-category-card';
 card.setAttribute('aria-label',`Open ${info.title} gallery, ${items.length} photographs`);
 const image=document.createElement('img');image.src=firstImage.src;image.alt=info.coverAlt;image.loading='lazy';
 const copy=document.createElement('span');copy.className='gallery-category-copy';
 const title=document.createElement('strong');title.textContent=info.title;
 const meta=document.createElement('small');meta.textContent=`${items.length} ${items.length===1?'photograph':'photographs'}  →`;
 copy.append(title,meta);card.append(image,copy);
 card.addEventListener('click',()=>openGalleryCategory(key));galleryCategories.append(card);
});
function openGalleryCategory(key){
 const info=categoryInfo[key];if(!info)return;
 galleryCategoryTitle.textContent=info.title;
 galleryCategoryDescription.textContent=info.description;
 galleryItems.forEach(item=>item.hidden=item.dataset.category!==key);
 galleryBrowser.hidden=true;galleryDetail.hidden=false;
 document.getElementById('gallery').scrollIntoView({behavior:'smooth',block:'start'});
}
function closeGalleryCategory(){galleryDetail.hidden=true;galleryBrowser.hidden=false;galleryItems.forEach(item=>item.hidden=false);}
document.getElementById('galleryBack').addEventListener('click',closeGalleryCategory);
const lightbox=document.getElementById('lightbox');
document.querySelectorAll('.gallery-item img').forEach(img=>img.addEventListener('click',()=>{lightbox.classList.add('open');lightbox.querySelector('img').src=img.src;lightbox.querySelector('img').alt=img.alt}));
function closeLightbox(){lightbox.classList.remove('open')}
lightbox.querySelector('button').addEventListener('click',closeLightbox);lightbox.addEventListener('click',e=>{if(e.target===lightbox)closeLightbox()});document.addEventListener('keydown',e=>{if(e.key==='Escape')closeLightbox()});
document.getElementById('enquiryForm').addEventListener('submit',e=>{
 e.preventDefault();const d=new FormData(e.target);
 const body=encodeURIComponent(`Name: ${d.get('name')}\nEmail: ${d.get('email')}\n\nMessage:\n${d.get('message')}`);
 location.href=`mailto:halwasiyaschool@yahoo.com?subject=${encodeURIComponent('Website enquiry - Halwasiya Vidya Vihar')}&body=${body}`;
});
const start=location.hash.slice(1);if(start&&document.getElementById(start))showPage(start);

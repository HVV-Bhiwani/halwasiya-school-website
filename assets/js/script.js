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
document.querySelectorAll('.filter').forEach(btn=>btn.addEventListener('click',()=>{
 document.querySelectorAll('.filter').forEach(x=>x.classList.remove('active'));btn.classList.add('active');
 document.querySelectorAll('.gallery-item').forEach(item=>item.style.display=btn.dataset.filter==='all'||item.dataset.category===btn.dataset.filter?'block':'none');
}));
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

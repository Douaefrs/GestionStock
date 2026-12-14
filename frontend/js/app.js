const KEY='stockdress_frontend_demo_v1';
const initial={categories:['Hauts','Pantalons','Robes','Vestes'],products:[
{id:1,name:'T-shirt Rose',category:'Hauts',size:'S',color:'Rose',price:199,quantity:5,threshold:10},
{id:2,name:'Jean Bleu',category:'Pantalons',size:'M',color:'Bleu',price:299,quantity:3,threshold:10},
{id:3,name:'Robe Noire',category:'Robes',size:'L',color:'Noir',price:499,quantity:20,threshold:10},
{id:4,name:'Veste Beige',category:'Vestes',size:'M',color:'Beige',price:399,quantity:25,threshold:10}
]};
function getData(){try{return JSON.parse(localStorage.getItem(KEY))||structuredClone(initial)}catch{return structuredClone(initial)}}
function saveData(d){localStorage.setItem(KEY,JSON.stringify(d))}
let data=getData();
const $=s=>document.querySelector(s);
const money=n=>Number(n).toLocaleString('fr-FR')+' DH';
function activeNav(){let page=location.pathname.split('/').pop().replace('.html','');document.querySelectorAll('.sidebar nav a').forEach(a=>a.classList.toggle('active',a.dataset.page===page))}
function row(p,actions=false){return `<tr><td><strong>${esc(p.name)}</strong><small class="muted"> #${p.id}</small></td><td>${esc(p.category)}</td><td>${esc(p.size)}</td><td>${esc(p.color)}</td><td>${money(p.price)}</td><td><span class="badge ${p.quantity<=p.threshold?'low':''}">${p.quantity}</span></td>${actions?`<td><button class="btn secondary edit-product" data-id="${p.id}">Modifier</button> <button class="btn secondary delete-product" data-id="${p.id}">Supprimer</button></td>`:''}</tr>`}
function esc(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function refresh(){
 data=getData();
 if($('#totalProducts')){$('#totalProducts').textContent=data.products.length;$('#totalQuantity').textContent=data.products.reduce((s,p)=>s+Number(p.quantity),0);$('#lowStockCount').textContent=data.products.filter(p=>p.quantity<=p.threshold).length;$('#recentProducts').innerHTML=data.products.slice(-5).reverse().map(p=>`<tr><td>${esc(p.name)}</td><td>${esc(p.category)}</td><td>${esc(p.size)}</td><td>${money(p.price)}</td><td>${p.quantity}</td></tr>`).join('')||'<tr><td colspan="5">Aucun vêtement.</td></tr>'}
 if($('#productRows')){let q=$('#productSearch').value.toLowerCase();let list=data.products.filter(p=>p.name.toLowerCase().includes(q)||String(p.id).includes(q));$('#productRows').innerHTML=list.map(p=>row(p,true)).join('')||'<tr><td colspan="7">Aucun résultat.</td></tr>';$('#productCount').textContent=list.length+' résultat(s)';}
 if($('#productCategory'))$('#productCategory').innerHTML='<option value="">Choisir une catégorie</option>'+data.categories.map(c=>`<option>${esc(c)}</option>`).join('');
 if($('#categoryRows'))$('#categoryRows').innerHTML=data.categories.map(c=>`<tr><td>${esc(c)}</td><td>${data.products.filter(p=>p.category===c).length}</td></tr>`).join('');
 if($('#stockRows')){$('#stockTotal').textContent=data.products.reduce((s,p)=>s+p.quantity,0);$('#stockRows').innerHTML=data.products.map(p=>`<tr><td>${esc(p.name)}</td><td>${p.quantity}</td><td>${p.threshold}</td><td><span class="badge ${p.quantity<=p.threshold?'low':''}">${p.quantity<=p.threshold?'Stock faible':'Disponible'}</span></td></tr>`).join('');$('#stockProduct').innerHTML=data.products.map(p=>`<option value="${p.id}">${esc(p.name)} (stock : ${p.quantity})</option>`).join('')}
 if($('#alertRows')){let low=data.products.filter(p=>p.quantity<=p.threshold);$('#alertCount').textContent=low.length+' article(s)';$('#alertRows').innerHTML=low.map(p=>`<tr><td>${esc(p.name)}</td><td>${p.quantity}</td><td>${p.threshold}</td><td><a class="btn secondary" href="products.html">Voir</a></td></tr>`).join('')||'<tr><td colspan="4">Aucune alerte de stock faible.</td></tr>'}
}
function closeProduct(){ $('#productFormPanel')?.classList.add('hidden');$('#productForm')?.reset();if($('#productForm')?.elements.id)$('#productForm').elements.id.value='';$('#productFormTitle')&&($('#productFormTitle').textContent='Ajouter un vêtement')}
document.addEventListener('DOMContentLoaded',()=>{
 activeNav();refresh();
 $('#menuToggle')?.addEventListener('click',()=>$('.sidebar').classList.toggle('open'));
 $('#logoutBtn')?.addEventListener('click',()=>{sessionStorage.removeItem('stockdress_demo_auth');location.href='index.html'});
 $('#loginForm')?.addEventListener('submit',e=>{e.preventDefault();let f=new FormData(e.target);if(f.get('username')==='admin'&&f.get('password')==='admin123'){sessionStorage.setItem('stockdress_demo_auth','1');location.href='dashboard.html'}else $('#loginMessage').textContent='Identifiants incorrects.'});
 $('#showProductForm')?.addEventListener('click',()=>$('#productFormPanel').classList.remove('hidden'));
 $('#closeProductForm')?.addEventListener('click',closeProduct);$('#cancelProduct')?.addEventListener('click',closeProduct);
 $('#productSearch')?.addEventListener('input',refresh);
 $('#productForm')?.addEventListener('submit',e=>{e.preventDefault();let f=new FormData(e.target),id=f.get('id');let p={id:id?Number(id):Date.now(),name:f.get('name').trim(),category:f.get('category'),size:f.get('size'),color:f.get('color').trim(),price:Number(f.get('price')),quantity:Number(f.get('quantity')),threshold:10};if(id)data.products=data.products.map(x=>x.id===Number(id)?{...x,...p}:x);else data.products.push(p);saveData(data);closeProduct();refresh()});
 $('#productRows')?.addEventListener('click',e=>{let edit=e.target.closest('.edit-product'),del=e.target.closest('.delete-product');if(edit){let p=data.products.find(x=>x.id===Number(edit.dataset.id)),f=$('#productForm');Object.entries(p).forEach(([k,v])=>{if(f.elements[k])f.elements[k].value=v});$('#productFormTitle').textContent='Modifier le vêtement';$('#productFormPanel').classList.remove('hidden');scrollTo({top:0,behavior:'smooth'})}if(del&&confirm('Voulez-vous vraiment supprimer ce vêtement ?')){data.products=data.products.filter(p=>p.id!==Number(del.dataset.id));saveData(data);refresh()}});
 document.querySelectorAll('[data-stock-type]').forEach(b=>b.addEventListener('click',()=>{$('#stockFormPanel').classList.remove('hidden');$('#stockForm').elements.type.value=b.dataset.stockType;$('#stockTitle').textContent=b.dataset.stockType==='in'?'Entrée de stock':'Sortie de stock';scrollTo({top:document.body.scrollHeight,behavior:'smooth'})}));
 $('#cancelStock')?.addEventListener('click',()=>$('#stockFormPanel').classList.add('hidden'));
 $('#stockForm')?.addEventListener('submit',e=>{e.preventDefault();let f=new FormData(e.target),p=data.products.find(x=>x.id===Number(f.get('productId'))),qty=Number(f.get('quantity'));if(f.get('type')==='out'&&qty>p.quantity){$('#stockMessage').textContent='Erreur : quantité supérieure au stock disponible.';return}p.quantity+=f.get('type')==='in'?qty:-qty;saveData(data);$('#stockMessage').textContent='Opération enregistrée.';e.target.reset();refresh()});
 $('#categoryForm')?.addEventListener('submit',e=>{e.preventDefault();let name=new FormData(e.target).get('category').trim();if(data.categories.some(c=>c.toLowerCase()===name.toLowerCase())){alert('Cette catégorie existe déjà.');return}data.categories.push(name);saveData(data);e.target.reset();refresh()});
});

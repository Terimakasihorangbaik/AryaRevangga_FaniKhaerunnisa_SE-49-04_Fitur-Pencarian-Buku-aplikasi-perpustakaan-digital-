const $ = id => document.getElementById(id);
const raw = koleksi.map(([title,author,category,publisher]) =>
  ({title,author,category,publisher,key:keyOf(title)}));
const startSort = performance.now();
const ordered = mergeSortByTitle(raw);
const sortMs = performance.now()-startSort;
$('info').textContent = raw.length.toLocaleString('id-ID')+' entri  •  Merge Sort '+sortMs.toFixed(2)+' ms';
const linear = new LinearSearchStrategy(), binary = new BinarySearchStrategy();
const absent = ordered[ordered.length-1].key + ' [tidak tersedia]';
function tab(test) {
  $('search').hidden = test;
  $('bench').hidden = !test;
  $('lookup').classList.toggle('active',!test);
  $('experiment').classList.toggle('active',test);
}
$('lookup').onclick = () => tab(false);
$('experiment').onclick = () => tab(true);

function add(parent,tag,text) {
  const item = document.createElement(tag);
  item.textContent = text;
  parent.append(item);
  return item;
}
function search() {
  const q = $('query').value;
  const box = $('result');
  box.hidden = false;
  box.replaceChildren();
  if (!q.trim()) {
    box.className='error';
    box.textContent='Masukkan judul lengkap.';
    return;
  }
  const useBinary = $('algo').selectedIndex === 1;
  const strategy = useBinary ? binary : linear;
  const {book,index,steps,ms} = strategy.search(useBinary ? ordered : raw,q);
  box.className = book ? '' : 'error';
  add(box,'b',book ? book.title : 'Buku tidak ditemukan');
  if(book) add(box,'div',[book.author,book.category,book.publisher].join('  •  '));
  const time = ms ? ms.toFixed(4)+' ms' : 'di bawah resolusi timer';
  add(box,'div', $('algo').value+'  •  '+steps+' langkah  •  '+time+
    (book ? '  •  Indeks '+(useBinary?'terurut ':'asli ')+index : ''));
}
document.querySelector('form').onsubmit = e => {e.preventDefault();search()};
$('query').oninput = () => $('result').hidden = true;
$('algo').onchange = () => {if ($('query').value.trim()) search()};
function tryTitle(title) {
  $('query').value = title;
  search();
  $('query').focus();
}
$('best').onclick = () => tryTitle($('algo').selectedIndex ?
    ordered[Math.floor((ordered.length-1)/2)].title : raw[0].title);
$('random').onclick = () => tryTitle(raw[Math.floor(Math.random()*raw.length)].title);
$('miss').onclick = () => tryTitle(absent);
for(let i=0;i<Math.min(100,raw.length);i++) {
  const row = $('books').insertRow(), b = raw[i];
  row.insertCell().textContent=i+1;
  add(row.insertCell(),'button',b.title).onclick=()=>tryTitle(b.title);
  for(const field of [b.author,b.category,b.publisher]) row.insertCell().textContent=field;
}
// Contoh deterministik untuk demonstrasi dan dokumentasi.
if (location.hash === '#demo') {
  $('algo').selectedIndex=1;
  $('query').value='Goat Brothers';
  search();
}

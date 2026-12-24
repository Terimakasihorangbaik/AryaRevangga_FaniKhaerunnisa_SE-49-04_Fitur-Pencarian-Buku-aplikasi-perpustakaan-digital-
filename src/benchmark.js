// Satu blok mengulang seluruh himpunan kueri. Kalibrasi mengatasi
// keterbatasan resolusi performance.now() untuk satu pencarian singkat.
function measure(strategy,data,keys) {
  const count = {steps:0};
  function block(rounds) {
    count.steps=0;
    const start=performance.now();
    for(let r=0;r<rounds;r++) {
      for(let j=0;j<keys.length;j++) strategy.locate(data,keys[j],count);
    }
    return performance.now()-start;
  }
  let rounds=1;
  while(block(rounds)<8 && rounds<16777216) rounds*=2;
  const calls=rounds*keys.length;
  let total=0;
  for(let i=0;i<7;i++) total+=block(rounds);
  return {us:total*1000/(7*calls),steps:count.steps/calls,calls};
}

function trial(n,mode) {
  const sample=raw.slice(0,n);
  const sorted=mergeSortByTitle(sample);
  let a,b;
  if(mode==='best') {
    a=[sample[0].key];
    b=[sorted[Math.floor((n-1)/2)].key];
  } else if(mode==='worst') {
    a=b=[absent];
  } else {
    a=b=sample.map(book=>book.key);
  }
  const l=measure(linear,sample,a), r=measure(binary,sorted,b);
  return [n,l.us,l.steps,r.us,r.steps,l.calls,r.calls];
}

let results=[];
const sizes=[100,200,300,600,800,1000];
function reset() {
  $('output').hidden=true;
  $('csv').disabled=$('png').disabled=true;
  $('stats').replaceChildren();
  $('note').textContent='';
  results=[];
}
$('mode').onchange=reset;
$('run').onclick=async()=>{
  reset();
  $('run').disabled=$('mode').disabled=true;
  try {
    for(const n of sizes) {
      $('note').textContent='Menguji '+n+' entri… Biarkan tab ini aktif.';
      await new Promise(resolve=>setTimeout(resolve,30));
      const row=trial(n,$('mode').value);
      results.push(row);
      const tr=$('stats').insertRow();
      for(let i=0;i<5;i++) tr.insertCell().textContent=i===0? n : row[i].toFixed(i%2?5:2);
    }
    draw();
    $('output').hidden=$('csv').disabled=$('png').disabled=false;
    $('note').textContent='Selesai • Rerata 7 blok per algoritma dan ukuran. 1 µs = 0,001 ms.';
  } finally {
    $('run').disabled=$('mode').disabled=false;
  }
};
function draw() {
  const ctx=$('chart').getContext('2d');
  ctx.setTransform(2,0,0,2,0,0);
  ctx.fillStyle='white';
  ctx.fillRect(0,0,800,275);
  ctx.fillStyle='#15334a';
  ctx.font='bold 15px Arial';
  ctx.textAlign='left';
  ctx.fillText('Waktu per pencarian (µs)   /   '+$('mode').selectedOptions[0].text,12,23);
  const top=Math.max(...results.map(r=>Math.max(r[1],r[3])),0.00001)*1.12;
  const x=n=>80+(n-100)*.76, y=t=>222-166*t/top;
  ctx.font='13px Arial';
  ctx.textAlign='right';
  for(let k=0;k<=4;k++){
    const t=top*k/4;
    ctx.fillStyle='#526477';
    ctx.fillText(t.toFixed(top<.1?5:3),68,y(t)+4);
    ctx.fillStyle='#dce6eb';
    ctx.fillRect(80,y(t),684,1);
  }
  ctx.fillStyle='#526477';
  ctx.textAlign='center';
  for(const n of sizes) ctx.fillText(n,x(n),242);
  ctx.fillText('Ukuran sampel (n)',420,264);
  for(const [i,color,label,pos] of [[1,'#bd4b20','Linear Search',565],[3,'#08669b','Binary Search',700]]) {
    ctx.fillStyle=ctx.strokeStyle=color;
    ctx.fillText('●  '+label,pos,23);
    ctx.lineWidth=2.5;
    ctx.beginPath();
    for(const row of results) ctx.lineTo(x(row[0]),y(row[i]));
    ctx.stroke();
    for(const row of results) {
      ctx.beginPath();
      ctx.arc(x(row[0]),y(row[i]),4,0,Math.PI*2);
      ctx.fill();
    }
  }
}
function save(url,ext) {
  const a=document.createElement('a');
  a.href=url;
  a.download=$('mode').value+'.'+ext;
  a.click();
}
$('png').onclick=()=>save($('chart').toDataURL(),'png');
$('csv').onclick=()=>{
  const header='n,linear_us,linear_steps,binary_us,binary_steps,linear_calls_per_block,binary_calls_per_block';
  const csv=[header,...results.map(row=>row.join(','))].join('\n');
  save('data:text/csv;charset=utf-8,'+encodeURIComponent(csv),'csv');
};

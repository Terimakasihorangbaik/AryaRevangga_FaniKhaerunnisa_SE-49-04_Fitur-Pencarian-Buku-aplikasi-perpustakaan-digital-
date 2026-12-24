// Uji lokal opsional dengan Node.js. Tanpa modul eksternal.
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const assert = require('node:assert/strict');
const context = vm.createContext({performance,assert,console});
for (const file of ['koleksi.js','algorithms.js']) {
  vm.runInContext(fs.readFileSync(path.join(__dirname,file),'utf8'),context);
}
vm.runInContext(`
const raw=koleksi.map(([title])=>({title,key:keyOf(title)}));
const sorted=mergeSortByTitle(raw);
assert.equal(sorted.length,raw.length);
for(let i=1;i<sorted.length;i++) assert(sorted[i-1].key<=sorted[i].key);
const binary=new BinarySearchStrategy(), linear=new LinearSearchStrategy();
for (const strategy of [linear,binary]) {
  const data=strategy===binary?sorted:raw;
  assert.equal(strategy.search([],'x').index,-1);
  assert.equal(strategy.search(data,'  GOAT BROTHERS ').book.key,'goat brothers');
  assert.equal(strategy.search(data,sorted.at(-1).key+'!').index,-1);
  for(const i of [0,1,500,data.length-1]) {
    assert.equal(strategy.search(data,data[i].title).book.key,data[i].key);
  }
}
for(const b of raw) assert.equal(binary.search(sorted,b.title).book.key,b.key);
for(const n of [100,200,300,600,800,1000]) {
  const sample=raw.slice(0,n),ordered=mergeSortByTitle(sample);
  const missing=sorted.at(-1).key+'!';
  assert.equal(linear.search(sample,missing).steps,n);
  assert.equal(binary.search(ordered,missing).steps,Math.floor(Math.log2(n))+1);
  assert.equal(binary.search(ordered,ordered[Math.floor((n-1)/2)].key).steps,1);
  for(const b of sample) assert.equal(linear.search(sample,b.title).book.key,b.key);
}
console.log('Lulus • '+raw.length+' entri dan enam ukuran sampel.');
`,context);

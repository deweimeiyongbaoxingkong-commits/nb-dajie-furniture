// 在仓库根目录运行 node scripts/check.mjs。只使用 Node 内置模块。
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';
import {once} from 'node:events';

process.chdir(fileURLToPath(new URL('../', import.meta.url)));
const read = file=>fs.readFileSync(file,'utf8');
const files = new Map();
function scan(file) {
  const stat=fs.lstatSync(file);
  assert(!stat.isSymbolicLink(),'发布目录不能包含软链接 '+file);
  if(stat.isDirectory()){
    for (const child of fs.readdirSync(file))scan(file+'/'+child);
  } else {
    assert(/\.(?:html|js|css|webp|png|nojekyll)$/.test(file), '意外的发布文件 '+file);
    files.set('./'+file,stat.size);
  }
}
['index.html','catalog.html','.nojekyll','css','js','assets'].forEach(scan);
assert.equal(files.get('./.nojekyll'),0);
const html=read('index.html');
const source=[...files.keys()].filter(x=>/\.(js|html|css)$/.test(x)).map(read).join('\n');
assert(!/https?:\/\/|(?:src|href)\s*=\s*["']\/|url\(\s*["']?\/|@import\s|(?:src|href)\s*=\s*["']data:/i.test(source),'发现外链或绝对路径');
assert(!/isunon|sunon|圣奥|livingspace|星源|unsplash|pexels|jsdelivr|unpkg|cdnjs|fontawesome|googleapis/i.test(source),'检查品牌或外部依赖');
assert(!/[\x00-\x08\x0b\x0c\x0e-\x1f\ufffd]/.test(source),'存在控制字符或无法解码的文本');
const box={window:{}};
vm.runInNewContext(read('js/site-data.js'),box,{timeout:3000});
new vm.Script(read('js/site.js'));
const data=box.window.SITE_DATA;
const {products,categories,brand,slides,scenes}=data;
assert.equal(brand.name,'宁波大杰办公家具');
assert.equal(brand.english,'NINGBO DAJIE OFFICE FURNITURE');
assert.equal(brand.phone,'18888652072');
assert(html.includes('<title>'+brand.name));
assert(html.includes('content="'+brand.name+'"'));
assert(!brand.logo && !brand.favicon && !/assets\/brand\/|\.brand img/.test(source),'请保持纯文字品牌名称');
const catalog=read('catalog.html');
assert.equal((catalog.match(/<article /g)||[]).length,products.length);
assert(!catalog.includes('<script') && html.includes('href="./catalog.html"'));
for(const p of products)assert(catalog.includes('id="'+p.id+'"') && catalog.includes('src="'+p.thumb+'"') && catalog.includes('href="'+p.images[0]+'"'),p.id);
assert(html.includes('content="'+data.shareImage+'"'));
assert(html.includes('href="'+slides[0].image+'"'));
const phones=source.match(/(?<!\d)1[3-9]\d{9}(?!\d)/g);
assert(phones?.length && phones.every(n=>n===brand.phone),'号码不一致');
assert(html.includes('tel:'+brand.phone));
for(const [id] of Object.entries(data.navigation))assert(html.includes('id="'+id+'"'),id);
const used=new Set();
function exists(file){
  assert(file.startsWith('./') && !file.includes('..') && !file.includes('\\') && files.has(file),'无效的本地路径 '+file);
  used.add(file);
}
for(const [,file] of (html+catalog).matchAll(/(?:src|href)="([^"]+)"/g)){
  if(!file.startsWith('#')&&!file.startsWith('tel:'))exists(file);
}
for(const [,file] of source.matchAll(/url\(\s*["']?([^"')\s]+)/g))exists(file);
function checkRefs(value){
  if(typeof value==='string' && /\.(webp|png)$/i.test(value))exists(value);
  else if(value && typeof value==='object')Object.values(value).forEach(checkRefs);
}
checkRefs(data);
const ids=new Map(products.map(p=>[p.id,p]));
assert(ids.size===products.length && products.length>0);
const requireProduct=id=>assert(ids.has(id),'未找到引用的产品 '+id);
assert(slides.length>=3 && slides.length<=4);
for(const s of [...slides,...data.crafts])requireProduct(s.product);
for(const c of data.cases)c.products.forEach(requireProduct);
for(const s of scenes){
  assert(s.spots.length);
  for(const spot of s.spots){
    requireProduct(spot.product);
    assert(spot.x>0 && spot.x<100 && spot.y>0 && spot.y<100);
  }
}
data.featured.forEach(requireProduct);
const names=new Set(categories.map(c=>c.name));
assert.equal(names.size,categories.length);
for(const c of categories){
  requireProduct(c.cover);
  assert.equal(ids.get(c.cover).category,c.name);
  console.log(c.name,products.filter(p=>p.category===c.name).length);
}
let maxSmall=0,maxLarge=0;
const thumbs=new Set(),detail=new Set();
function inspectImage(file,small) {
  exists(file);
  assert(file.startsWith('./assets/images/products/') && file.endsWith('.webp'));
  const buf=fs.readFileSync(file);
  assert.equal(buf.toString('ascii',0,4),'RIFF');
  assert.equal(buf.toString('ascii',8,12),'WEBP');
  const kind=buf.toString('ascii',12,16);
  let width;
  if(kind==='VP8 ')width=buf.readUInt16LE(26)&0x3fff;
  if(kind==='VP8L')width=(buf.readUInt16LE(21)&0x3fff)+1;
  if(kind==='VP8X')width=buf.readUIntLE(24,3)+1;
  assert(small ? width>=600 && width<=800 : width>0 && width<=1200, file+' 图宽 '+width);
  assert(buf.length<=(small?150000:300000),file+' 图片过大');
  if(small){maxSmall=Math.max(maxSmall,buf.length);thumbs.add(file);}
  else {maxLarge=Math.max(maxLarge,buf.length);detail.add(file);}
}
for(const p of products){
  assert(names.has(p.category) && p.series && p.name && p.sizes.length && p.images.length && p.pages.length, p.id);
  assert(p.sizes.every(size=>/^(?:\d{3,4}×\d{3,4}×\d{3,4}|Φ\d{3,4}×\d{3,4})$/.test(size)),p.id);
  inspectImage(p.thumb,true);
  p.images.forEach(file=>inspectImage(file,false));
}
for(const file of files.keys())if(file.startsWith('./assets/'))assert(used.has(file),'未引用的资源 '+file);
console.log('产品',products.length,'系列',new Set(products.map(p=>p.series)).size,'规格',products.reduce((sum,p)=>sum+p.sizes.length,0),'未标型号',products.filter(p=>!p.model).length);
console.log('列表图',thumbs.size,'最大字节数',maxSmall,'详情图',detail.size,'最大字节数',maxLarge);

const prefix='/nb-dajie-furniture/';
const server=http.createServer((req,res)=>{
  const name='./'+decodeURIComponent(req.url.slice(prefix.length));
  if(!req.url.startsWith(prefix)||!files.has(name)){
    res.writeHead(404);res.end();return;
  }
  res.setHeader('Content-Length',files.get(name));
  fs.createReadStream(name).pipe(res);
});
server.listen(0,'127.0.0.1');
await once(server,'listening');
try{
  const base='http://127.0.0.1:'+server.address().port+prefix;
  const paths=Array.from(files.keys());
  for(let i=0;i<paths.length;i+=12){
    await Promise.all(paths.slice(i,i+12).map(asyncfile=>{
      const url=new URL(asyncfile,base);
      return fetch(url).then(async res=>{
        assert.equal(res.status,200,asyncfile);
        assert.equal((await res.arrayBuffer()).byteLength,files.get(asyncfile));
      });
    }));
  }
  console.log('HTTP 200',files.size,'个本地文件，发布大小',([...files.values()].reduce((x,y)=>x+y,0)/1e6).toFixed(2),'MB');
}finally{
  server.close();
  server.closeAllConnections();
}
console.log('通过品牌、电话、资源、分类、热点、图片尺寸与仓库子路径检查。');

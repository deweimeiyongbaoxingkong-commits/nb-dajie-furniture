// 简版目录在发布前生成，浏览时不依赖脚本或接口。
import fs from 'node:fs';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const input = {window:{}};
vm.runInNewContext(fs.readFileSync(root+'js/site-data.js', 'utf8'),input,{timeout:3000});
const {brand,products,categories,slides} = input.window.SITE_DATA;
const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));
const link = '<a class="phone" href="tel:'+brand.phone+'">'+brand.phone+'</a>';
function entry(p){
  const label = [p.name,p.model].filter(Boolean).map(esc).join(' ');
  return '<article id="'+esc(p.id)+'"><a href="'+esc(p.images[0])+'"><img loading="lazy" width="720" height="510" src="'+esc(p.thumb)+'" alt="'+label+'"></a>'+
    '<div><h3>'+label+'</h3><p>'+esc(p.series)+'</p><p>'+p.sizes.map(esc).join(' / ')+' mm</p></div></article>';
}
const tabs=categories.map((c,i)=>'<a href="#c'+i+'">'+esc(c.name)+'</a>').join('');
const sections=categories.map((c,i)=>{
  const group=products.filter(p=>p.category===c.name);
  return '<section id="c'+i+'"><h2>'+esc(c.name)+'<small>'+group.length+' 款</small><a href="#top">返回目录</a></h2><div class="items">'+group.map(entry).join('\n')+'</div></section>';
});
const html = `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${esc(brand.name)}｜简版产品目录</title>
  <meta name="description" content="${esc(brand.name)}，在线查阅 ${products.length} 款产品的图片、型号和规格。电话及微信 ${brand.phone}。">
  <meta property="og:title" content="${esc(brand.name)}｜产品目录">
  <meta property="og:image" content="${esc(slides[0].image)}">
  <link rel="icon" type="image/png" href="./assets/blank.png">
  <style>
    *{box-sizing:border-box}body{max-width:1192px;padding:0 5% 28px;margin:0 auto;color:#1d1d1f;background:white;font:16px/1.6 -apple-system,BlinkMacSystemFont,"PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif}
    header,footer{padding:18px 0;border-bottom:1px solid #ddd}header a,footer a{font-size:15px}a{color:inherit;text-decoration:none}a:focus,a:hover{color:#88613f}h1{margin:5px 0;font-size:23px}h2{padding:26px 0 12px;font-size:20px;margin:0;border-bottom:1px solid #ddd}h2 a,header a{float:right;line-height:32px;font-size:14px;color:#666}p{margin:.15em 0}small{margin-left:.7em;font-size:14px;font-weight:400;color:#666}
    nav{padding:12px 0 8px}nav a{display:inline-block;color:#694831;margin:8px 18px 0 0;border-bottom:1px solid #ddd}nav+p{color:#666;font-size:14px}
    article{display:flex;align-items:center;padding:15px 0;border-bottom:1px solid #e6e6e6;break-inside:avoid}
    article a{display:block;width:37%;flex:none;margin-right:14px}img{width:100%;height:auto;display:block;max-height:200px;object-fit:contain}h3{font-size:16px;margin:0;font-weight:600}article div{min-width:0;overflow-wrap:anywhere}article p{color:#56595e;font-size:14px}
    .phone{font-weight:600;float:none;line-height:inherit;color:#1d1d1f;font-size:16px}footer a:last-child{float:right}
    @media(min-width:810px){.items{display:grid;grid-template-columns:1fr 1fr;grid-column-gap:36px}}
    @media(max-width:380px){h1{font-size:19px}header a{font-size:13px}h3{font-size:15px}article p{font-size:13px}}
  </style>
</head><body id="top">
  <header><a href="./index.html">进入官网</a><h1>${esc(brand.name)}</h1>电话 / 微信　${link}</header>
  <main><nav aria-label="产品分类">${tabs}</nav><p>共 ${products.length} 款产品，点击图片可查看大图。</p>
    ${sections.join('\n')}
  </main>
  <footer>电话 / 微信　${link}<a href="#top">返回目录</a></footer>
</body></html>
`;
if(process.argv.includes('--check')){
  if(fs.readFileSync(root+'catalog.html','utf8').replace(/\r\n/g,'\n')!==html)throw new Error('请先运行 node scripts/catalog.mjs 更新目录');
}else{
  fs.writeFileSync(root+'catalog.html',html);
  console.log('已生成简版目录',products.length,'款');
}

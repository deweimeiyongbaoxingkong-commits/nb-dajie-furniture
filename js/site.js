(() => {
  'use strict';
  const data = window.SITE_DATA;
  if (!data) return;
  const {brand:b, navigation, categories, products, slides, scenes} = data;
  const $ = (selector, node = document) => node.querySelector(selector);
  const $$ = (selector, node = document) => Array.from(node.querySelectorAll(selector));
  const put = (selector, html) => { $(selector).innerHTML = html; };
  const pad = n => n < 10 ? '0' + n : String(n);
  const product = id => products.find(p => p.id === id);
  const short = p => p.model || p.sizes[0] + ' mm';
  const esc = s => String(s).replace(/[&<>"']/g, m => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[m]));
  const canObserve = typeof window.IntersectionObserver === 'function';
  const reduce = !canObserve || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const shapes = {
    search:'<circle cx="10.5" cy="10.5" r="7.6"/><path d="m16 16 5.5 5.5"/>',
    phone:'<path d="M7.4 2.8 5 3C3 3.4 2 5.3 2.6 8.1a18.3 18.3 0 0 0 13.3 13.3c2.8.6 4.7-.4 5.1-2.4l.2-2.4c.1-.7-.3-1.2-1-1.5L16 13.4a1.4 1.4 0 0 0-1.6.5l-1.3 1.7a14 14 0 0 1-4.7-4.7l1.7-1.3c.5-.4.7-1 .5-1.6L8.9 3.8c-.3-.7-.8-1.1-1.5-1Z"/>',
    wechat:'<path d="M11 16c-1.2.2-3 .1-4.3-.4l-3.4 1.6.9-3.2C-1 9.6 2.1 2.7 9.8 2.7c4.5 0 8 2.9 8 6.6"/><path d="M20 19.1c4.7-3.2 2.2-9.4-3.8-9.4-3.6 0-6.3 2.4-6.3 5.4s3 5.3 6.3 5.3c.8 0 1.4-.1 2-.3l2.6 1.2Z"/><path stroke-width="2.2" d="M7 7.6h.01m5 0h.01m2 6.2h.01m4 0h.01"/>',
    message:'<path d="M5 3.5h14a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2h-8l-5.5 3v-3H5a2 2 0 0 1-2-2v-11a2 2 0 0 1 2-2Z"/><path d="M7.5 9h9m-9 4h6"/>',
    arrow:'<path d="M3 12h18m-7-7 7 7-7 7"/>',
    left:'<path d="m14.8 5-7 7 7 7"/>',right:'<path d="m9 5 7 7-7 7"/>',
    down:'<path d="m5 9 7 7 7-7"/>',up:'<path d="M12 22V4m-7 7 7-7 7 7"/>',
    close:'<path d="M5 5l14 14M19 5 5 19"/>', copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 5V3H3v13h2"/>',
    menu:'<path d="M2 6h20M2 12h20M2 18h20"/>',plus:'<path d="M4 12h16M12 4v16"/>',
    pause:'<path stroke-width="2.6" d="M8 5v14M16 5v14"/>',play:'<path d="M6 4v16l13-8Z"/>',
    scroll:'<path d="M12 1v21m-6-6 6 6 6-6"/>'
  };
  const icon = name => `<svg class="icon i-${name}" viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" fill="none">${shapes[name]}</svg>`;
  const photo = (src, alt, cls='') => `<img class="${cls}" src="${src}" alt="${esc(alt)}" loading="lazy" decoding="async">`;
  const tel = (text=b.phone, cls='') => `<a class="phone ${cls}" href="tel:${b.phone}" aria-label="致电咨询 ${b.phone}">${icon('phone')}${text}</a>`;
  const copyPhone = (text='复制微信号', cls='text-link') => `<button class="${cls}" data-copy>${icon('copy')}${text}</button>`;
  const closeButton = `<button class="close" data-close aria-label="关闭">${icon('close')}</button>`;
  const brandHTML = `<span>${esc(b.name)}<small>${esc(b.english)}</small></span>`;
  const header = $('#header');
  const menu = $('#mega');
  const nav = Object.keys(navigation).map(id => [id,navigation[id]]);
  const catalogLink = (c, image=false) => `<a data-category="${esc(c.name)}" href="#products">${image ? photo(product(c.cover).thumb,c.name) : ''}<span>${esc(c.name)}</span></a>`;
  const navLink = ([id,name]) => `<a href="#${id}">${esc(name)}</a>`;
  put('#header .brand', brandHTML);
  put('#navigation',nav.map(([id,name]) => id === 'products' ?
    `<a id="menuToggle" aria-controls="mega" aria-expanded="false" href="#products">${name}${icon('down')}</a>` : navLink([id,name])).join(''));
  put('#barActions',`${tel(b.phone,'top-phone')}<button data-search aria-label="搜索产品">${icon('search')}</button><button class="hamburger" data-menu aria-label="打开菜单">${icon('menu')}</button>`);
  put('#mega',`<div class="wrap"><div class="mega-top"><h3>产品分类</h3><a data-category="" href="#products" class="text-link">浏览全部产品 ${icon('arrow')}</a></div>
    <div class="mega-grid">${categories.map(c=>catalogLink(c,true)).join('')}</div></div>`);
  put('#drawer',`<div class="dialog-bar"><a class="brand" href="#top">${brandHTML}</a>${closeButton}</div>
    <nav><details><summary>${navigation.products}${icon('down')}</summary><a data-category="" href="#products">全部产品</a>${categories.map(c=>catalogLink(c)).join('')}</details>
    ${nav.slice(1).map(navLink).join('')}</nav><div class="drawer-foot">${tel()}${copyPhone()}</div>`);
  function mega(open){
    menu.hidden=!open;
    header.classList.toggle('expanded',open);
    $('#menuToggle').setAttribute('aria-expanded',open);
  }
  $('#menuToggle').addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')mega(true);});
  $('#menuToggle').addEventListener('keydown',e=>{if(e.key==='ArrowDown'){e.preventDefault();mega(true);$('a',menu).focus();}});
  $$('#navigation a:not(#menuToggle), .bar-actions, .bar .brand').forEach(n=>n.addEventListener('pointerenter',()=>mega(false)));
  header.addEventListener('pointerleave',()=>mega(false));
  header.addEventListener('focusout',e=>{if(!header.contains(e.relatedTarget))mega(false);});
  document.addEventListener('keydown',e=>{ if(e.key==='Escape' && !menu.hidden){mega(false);$('#menuToggle').focus();} });
  function scrollHeader(){
    header.classList.toggle('solid',scrollY>40);
    $('#tools').classList.toggle('compact',scrollY>window.innerHeight*.55);
  }
  scrollHeader();
  addEventListener('scroll',scrollHeader,{passive:true});
  // 首屏只有当前图立即加载。播放、进度与页面可见性共用一个时钟。
  let index=0, paused=reduce, elapsed=0, then=0, visible=true, frame;
  const hero=$('#hero'), duration=8500;
  put('#scenery',slides.map((s,i)=>`<img ${i?'data-src':'fetchpriority="high" src'}="${s.image}" class="slide${i?'':' active'}" alt="${s.title} · ${s.label}">`).join(''));
  put('#heroActions',`<a class="btn paper" data-category="" href="#products">浏览全部产品 ${icon('arrow')}</a>${tel('致电咨询 '+b.phone,'btn outline')}`);
  put('#sequence',`<span id="current"></span><div class="tracks">${slides.map((s,i)=>`<button aria-label="切换到${s.title}" data-slide="${i}"><i></i></button>`).join('')}</div><span>${pad(slides.length)}</span><button id="pause"></button>`);
  put('.scroll-down',icon('scroll'));
  put('#directions',`<button data-step="-1" aria-label="上一张">${icon('left')}</button><button data-step="1" aria-label="下一张">${icon('right')}</button>`);
  const tracks=$$('.tracks button'), images=$$('#scenery .slide');
  function setImage(i){
    const img=images[i];
    if(!img.src)img.src=img.dataset.src;
  }
  function showSlide(n){
    index=(n+slides.length)%slides.length;
    elapsed=0;
    then=performance.now();
    setImage(index);
    const s=slides[index], p=product(s.product);
    images.forEach((image,i)=>{
      image.classList.toggle('active',i===index);
      image.setAttribute('aria-hidden',i!==index);
      tracks[i].setAttribute('aria-current',i===index);
      tracks[i].firstElementChild.style.transform='scaleX('+(i<index || (paused && i===index)?1:0)+')';
    });
    put('#current',pad(index+1));
    put('#headline',`<div class="hero-copy"><button class="hero-meta" data-product="${p.id}">${p.model} <span></span> ${s.label}</button><h1>${s.title}</h1><p>${s.description}</p></div>`);
    if(!paused && !(navigator.connection && navigator.connection.saveData)){
      const next=(index+1)%slides.length;
      setTimeout(()=>setImage(next),2800);
    }
  }
  function tick(now){
    elapsed+=Math.max(0,now-then); then=now;
    if(elapsed>=duration)showSlide(index+1);
    tracks[index].firstElementChild.style.transform=`scaleX(${elapsed/duration})`;
    frame=requestAnimationFrame(tick);
  }
  function clock(){
    cancelAnimationFrame(frame);
    hero.classList.toggle('paused',paused);
    $('#pause').setAttribute('aria-label',paused?'播放轮播':'暂停轮播');
    put('#pause',icon(paused?'play':'pause'));
    if(!paused && visible && !document.hidden && !$('dialog[open]')) {
      then=performance.now();
      frame=requestAnimationFrame(tick);
    }
  }
  $('#pause').onclick=()=>{paused=!paused;clock();};
  showSlide(0);clock();
  document.addEventListener('visibilitychange',clock);
  if(canObserve)new IntersectionObserver(([e])=>{visible=e.isIntersecting;clock();}).observe(hero);
  let touch;
  hero.addEventListener('touchstart',e=>{touch=e.touches[0];},{passive:true});
  hero.addEventListener('touchend',e=>{
    if(!touch)return;
    const dx=touch.clientX-e.changedTouches[0].clientX, dy=touch.clientY-e.changedTouches[0].clientY;
    if(Math.abs(dx)>48 && Math.abs(dx)>Math.abs(dy)*1.5)showSlide(index+Math.sign(dx));
  },{passive:true});
  // 场景图中坐标按原图比例计算，窄屏仍可定位到同一件产品。
  function renderRoom(n=0) {
    if(!$('#roomTabs').children.length)put('#roomTabs',scenes.map((s,i)=>`<button data-room="${i}" aria-pressed="${i===n}">${s.title}</button>`).join(''));
    $$('#roomTabs button').forEach((tab,i)=>tab.setAttribute('aria-pressed',i===n));
    const s=scenes[n];
    put('#room',`<div class="scene">${photo(s.image,s.title)}${s.spots.map((spot,i)=>{
      const p=product(spot.product);
      return `<div class="spot ${spot.x>50?'flip':''}" style="left:${spot.x}%;top:${spot.y}%">
        <button class="dot" aria-label="查看${p.name} ${short(p)}" aria-expanded="false" data-hot>${icon('plus')}</button>
        <button class="mini" data-product="${p.id}">${photo(p.thumb,'')}<span>${p.name}<small>${short(p)}</small></span>${icon('right')}</button></div>`;
    }).join('')}</div>
    <div class="room-caption"><p>${s.description}</p><button class="text-link" data-series="${product(s.spots[0].product).series}">浏览${product(s.spots[0].product).series} ${icon('arrow')}</button></div>`);
  }
  renderRoom();
  // 同一数据集驱动目录、搜索、案例推荐和详情。
  const allSeries = [...new Set(products.map(p=>p.series))];
  const ranked = [...new Set([...data.featured.map(product), ...products])];
  const normalized = s => s.toLowerCase().replace(/[\s×\-·*]/g,'');
  const labels = new Map(products.map(p=>{
    const keywords=[p.series,p.name,p.model,p.category,p.color,p.sizes.join(' '),p.feature,p.material];
    if(p.name.includes('会议台')||p.name.includes('会议桌'))keywords.push('会议桌 会议台');
    if(p.category==='职员工作站')keywords.push('工位 职员桌');
    if(['SJ01','SJ02'].includes(p.model))keywords.push('两人位 四人位 六人位');
    return [p.id,normalized(keywords.join(' '))];
  }));
  const matches = value => {
    const words=value.trim().split(/\s+/).map(normalized);
    return ranked.filter(p=>words.every(word=>labels.get(p.id).includes(word)));
  };
  let category='', limit=12;
  const field=$('#q'), select=$('#series');
  put('#series','<option value="">全部系列</option>'+allSeries.map(x=>`<option>${esc(x)}</option>`).join(''));
  $('.choose').insertAdjacentHTML('beforeend',icon('down'));
  $('.query').insertAdjacentHTML('afterbegin',icon('search'));
  put('#categories',[{name:''},...categories].map(c=>`<button data-filter="${c.name}">${c.name||'全部产品'}</button>`).join(''));
  function card(p){
    return `<button class="card" data-product="${p.id}"><div class="frame">${photo(p.thumb,p.series+p.name,p.fit)}</div>
      <div class="card-text"><div><h3>${p.series.replace(/系列$/,'')} · ${p.name}</h3><p>${short(p)}</p></div>${icon('arrow')}</div></button>`;
  }
  const none=`<div class="no-results">没有找到符合条件的产品<button class="text-link" data-reset>清除筛选 ${icon('arrow')}</button></div>`;
  function renderCards(more=false){
    if(!more)limit=12;
    const list=matches(field.value).filter(p=>(!category||p.category===category)&&(!select.value||p.series===select.value));
    $$('#categories button').forEach(t=>t.setAttribute('aria-pressed',t.dataset.filter===category));
    put('#total',`共 ${list.length} 款${category||select.value||field.value?'<button data-reset>重置</button>':''}`);
    if(more)$('#cards').insertAdjacentHTML('beforeend',list.slice(limit-12,limit).map(card).join(''));
    else put('#cards',list.length?list.slice(0,limit).map(card).join(''):none);
    put('#load',limit<list.length ? `<button class="btn line" data-more>加载更多 ${icon('plus')}</button>` : '');
  }
  function filter(cat='',series='',query=''){
    field.value=query;select.value=series;category=cat;renderCards();
    const selected=$('#categories button[aria-pressed="true"]');
    $('#categories').scrollLeft+=selected.getBoundingClientRect().left-$('#categories').getBoundingClientRect().left;
    $('#products').scrollIntoView({block:'start'});
  }
  field.oninput=select.onchange=()=>renderCards();
  renderCards();
  function row(p){
    return `<button class="result" data-product="${p.id}">${photo(p.thumb,'')}<span>${p.series} · ${p.name}<small>${short(p)}　${p.model?p.sizes[0]+' mm':''}</small></span>${icon('arrow')}</button>`;
  }
  put('#search',`<div class="dialog-bar"><h2>搜索产品</h2>${closeButton}</div>
    <label class="query">${icon('search')}<input type="search" autofocus id="quick" placeholder="输入产品、系列或型号" maxlength="80"></label>
    <div id="hits"></div>`);
  const quick=$('#quick');
  function results(){
    const text=quick.value.trim(),list=text?matches(text):ranked.slice(0,5);
    put('#hits',`<p class="muted">${text?'找到 '+list.length+' 款相关产品':'精选产品'}</p>${list.slice(0,8).map(row).join('') || '<p>请尝试其他关键词或型号</p>'}
      ${list.length>8?'<button class="btn line" data-all>查看全部匹配产品</button>':''}`);
  }
  quick.oninput=results;
  quick.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){$('#search').close();filter('','',quick.value);}};
  // 没有原生 dialog 的旧版 WebView 仍能逐层打开和关闭详情及询价。
  const stack=[];
  $$('dialog').forEach(el=>{
    if(typeof el.showModal==='function' && typeof el.close==='function')return;
    el.classList.add('basic-dialog');
    el.setAttribute('role','dialog');
    el.setAttribute('aria-modal','true');
    el.showModal=()=>{
      stack.push(el);
      el.style.zIndex=100+stack.length;
      el.setAttribute('open','');
      el.open=true;
      const button=$('[data-close]',el);
      if(button)button.focus();
    };
    el.close=()=>{
      if(!el.open)return;
      stack.splice(stack.indexOf(el),1);
      el.open=false;
      el.removeAttribute('open');
      el.dispatchEvent(new Event('close'));
    };
  });
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape' && stack.length)stack[stack.length-1].close();
  });
  function showDialog(id){
    mega(false);
    const el=$(id);
    if(!el.open)el.showModal();
    el.scrollTop=0;
    document.documentElement.classList.add('modal-open');
    clock();
  }
  $$('dialog').forEach(el=>{
    el.addEventListener('close',()=>{
      if(!$('dialog[open]'))document.documentElement.classList.remove('modal-open');
      clock();
    });
    el.addEventListener('click',e=>{
      const t=el.getBoundingClientRect();
      if(e.target===el && (e.clientX<t.left||e.clientX>t.right||e.clientY<t.top||e.clientY>t.bottom))el.close();
    });
  });
  let chosen, slidePhoto=0;
  function specSize(p,i){
    const seats=['SJ01','SJ02'].includes(p.model) ? ['两人位 ','四人位 ','六人位 '][i] : '';
    return seats+p.sizes[i]+' mm';
  }
  function detail(p){
    chosen=p;
    const related=products.filter(x=>x.thumb===p.thumb && x.name===p.name);
    const sizes=p.sizes.map((t,i)=>specSize(p,i).replace(/×/g,' × '));
    put('#detail',`<div class="dialog-bar"><span>${p.series}　/　${p.category}</span>${closeButton}</div>
      <div class="detail-body"><div class="gallery">
      <div class="large"><img id="mainPhoto" src="${p.images[0]}" alt="${p.name} ${short(p)}">
      ${p.images.length>1?`<button class="before" data-photo-step="-1" aria-label="上一张产品图">${icon('left')}</button><button class="after" data-photo-step="1" aria-label="下一张产品图">${icon('right')}</button>`:''}</div>
      ${p.images.length>1?`<div class="thumbs">${p.images.map((src,i)=>`<button data-photo="${i}" aria-label="产品图 ${i+1}">${photo(src,'')}</button>`).join('')}</div>`:''}</div>
      <div class="spec"><p class="kicker">${p.series}</p><h2>${p.name}</h2>
      ${p.feature?`<p class="copy">${p.feature}</p>`:''}
      ${related.length>1?`<div class="variants">${related.map(v=>`<button data-product="${v.id}" aria-pressed="${p.id===v.id}">${short(v)}</button>`).join('')}</div>`:''}
      <dl>
        <div><dt>产品型号</dt><dd>${p.model||'画册未标注'}</dd></div>
        <div><dt>${p.sizes[0].startsWith('Φ')?'直径 × 高':'宽 × 深 × 高'}</dt><dd>${sizes.join('<br>')}</dd></div>
        <div><dt>图示配色</dt><dd>${p.color}</dd></div>
        <div><dt>材质工艺</dt><dd>${p.material||'请联系顾问确认选材与工艺'}</dd></div>
        <div><dt>画册索引</dt><dd>PDF 第 ${p.pages.join('、')} 页</dd></div>
      </dl><button class="btn dark quote" data-inquire="报价">获取报价 / 定制咨询 ${icon('arrow')}</button>
      <div class="direct">${tel()}${copyPhone('复制号码 / 微信')}</div></div></div>`);
    photoAt(0); showDialog('#detail');
  }
  function photoAt(i){
    slidePhoto=(i+chosen.images.length)%chosen.images.length;
    $('#mainPhoto').src=chosen.images[slidePhoto];
    $$('.thumbs button').forEach((e,k)=>e.setAttribute('aria-pressed',k===slidePhoto));
  }
  $('#detail').onkeydown=e=>{
    if($('#inquiry').open)return;
    if(e.key==='ArrowRight')photoAt(slidePhoto+1);
    if(e.key==='ArrowLeft')photoAt(slidePhoto-1);
  };
  put('#caseGrid',data.cases.map((c,i)=>`<button class="case" data-case="${i}"><div class="frame">${photo(c.image,c.title)}</div><div class="card-text"><div><h3>${c.title}</h3><p>${product(c.products[0]).series}</p></div>${icon('arrow')}</div></button>`).join(''));
  function example(c){
    put('#example',`<div class="dialog-bar"><span>空间配置示例</span>${closeButton}</div>${photo(c.image,c.title)}
      <div class="case-detail"><h2>${c.title}</h2><p class="copy">${c.description}</p><h3>配套产品</h3>${c.products.map(id=>row(product(id))).join('')}</div>`);
    showDialog('#example');
  }
  put('#craft',data.crafts.map((c,i)=>`<div class="craft-row"><button data-craft="${i}" aria-controls="desc${i}">${pad(i+1)} <span>${c.title}</span> ${icon('plus')}</button>
    <div id="desc${i}"><p>${c.description}</p><button class="text-link" data-product="${c.product}">查看产品 ${icon('arrow')}</button></div></div>`).join(''));
  function showCraft(i){
    $$('.craft-row').forEach((r,j)=>{
      $('button',r).setAttribute('aria-expanded',i===j);
      $('div',r).hidden=i!==j;
    });
    const c=data.crafts[i];
    put('#craftImage',photo(c.image,c.title));
  }
  showCraft(0);
  const facts=[[allSeries.length,'产品系列'],[categories.length,'家具品类'],[products.length,'产品款式'],[products.reduce((n,p)=>n+p.sizes.length,0),'规格配置']];
  put('#facts',facts.map(([n,title])=>`<div><strong data-amount="${n}">${n}</strong><span>${title}</span></div>`).join(''));
  if(!reduce){
    const enter=new IntersectionObserver(entries=>entries.forEach(e=>{
      if(!e.isIntersecting)return;
      if(e.target.id==='facts'){
        const start=performance.now();
        function count(t){
          const v=Math.max(0,Math.min(1,(t-start)/1250));
          $$('[data-amount]').forEach(n=>n.textContent=Math.round(Number(n.dataset.amount)*(1-Math.pow(1-v,3))));
          if(v<1)requestAnimationFrame(count);
        }
        requestAnimationFrame(count);
      }
      e.target.classList.add('in');
      enter.unobserve(e.target);
    }),{rootMargin:'0px 0px 8% 0px'});
    $$('.reveal,#facts').forEach(el=>enter.observe(el));
    document.documentElement.classList.add('motion');
  }
  put('#intro',esc(b.about));put('#aboutImage',photo(data.aboutImage,'办公空间配套示意'));
  $('#about .text-link').insertAdjacentHTML('beforeend',icon('arrow'));
  $('#contact').insertAdjacentHTML('afterbegin',photo(data.contactImage,''));
  put('#visit',esc(b.city)+'　'+esc(b.showroom));
  put('#book',`<button data-inquire="预约展厅" class="btn paper">预约参观 ${icon('arrow')}</button>${tel(b.phone,'btn outline')}${copyPhone('复制微信号')}`);
  put('#footer',`<div class="wrap"><div class="footer-grid">
    <div><a class="brand" href="#top">${brandHTML}</a><p>${esc(b.city)}</p></div>
    <div><h3>产品中心</h3><div class="footer-cats">${categories.map(c=>catalogLink(c)).join('')}</div></div>
    <div><h3>了解大杰</h3>${nav.slice(1).map(navLink).join('')}</div>
    <div><h3>服务热线 / 微信</h3>${tel()}${copyPhone('复制号码')}<button data-inquire="需求留言" class="text-link">在线留言 ${icon('arrow')}</button></div>
    </div><div class="legal"><span>© ${new Date().getFullYear()} ${esc(b.name)} 版权所有</span><a href="./catalog.html">简版产品目录</a><a href="#top">返回顶部 ${icon('up')}</a></div></div>`);
  put('#tools',`<div>${tel('')}<span>致电咨询　${b.phone}</span></div>
    <div><button data-copy aria-label="复制微信号 ${b.phone}">${icon('wechat')}</button><span>点击复制微信号　${b.phone}</span></div>
    <div><button data-inquire="需求留言" aria-label="在线需求留言">${icon('message')}</button><span>在线需求留言</span></div>
    <div><a href="#top" aria-label="返回顶部">${icon('up')}</a><span>返回顶部</span></div><button class="tool-trigger" aria-expanded="false" aria-label="展开快捷咨询">${icon('message')}</button>`);
  const trigger=$('.tool-trigger');
  function quickTools(open){
    $('#tools').classList.toggle('opened',open);
    trigger.setAttribute('aria-expanded',open);
    trigger.setAttribute('aria-label',open?'收起快捷咨询':'展开快捷咨询');
    trigger.innerHTML=icon(open?'close':'message');
  }
  let toastTimer;
  function toast(text){
    const el=$('#toast');
    const dialogs=$$('dialog[open]');
    const host=dialogs[dialogs.length-1] || document.body;
    host.append(el);
    el.textContent=text;el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer=setTimeout(()=>{el.classList.remove('show');document.body.append(el);},2400);
  }
  function fallbackCopy(text){
    const node=document.createElement('textarea');
    node.value=text;node.className='clipboard';
    ($$('dialog[open]').pop()||document.body).append(node);
    node.focus();node.select();
    let ok=false;
    try {ok=document.execCommand('copy');} catch (error) {}
    node.remove();
    return ok;
  }
  function copy(text,message){
    function manual(){
      if(fallbackCopy(text))toast(message);
      else window.prompt('请长按或选中复制',text);
    }
    try {
      if(navigator.clipboard && navigator.clipboard.writeText){
        navigator.clipboard.writeText(text).then(()=>toast(message),manual);
      } else manual();
    } catch (error){manual();}
  }
  // 纯静态站点将内容交给用户的微信或短信应用，页面不保存联系方式。
  function inquire(kind){
    const p=kind==='报价'?chosen:null;
    const subject=p ? `${p.series} ${p.name} ${short(p)}` : kind==='预约展厅'?'预约展厅':'办公家具需求';
    put('#inquiry',`<div class="dialog-bar"><h2>${p?'获取报价 / 定制咨询':kind==='预约展厅'?kind:'在线需求留言'}</h2>${closeButton}</div>
      <form id="request">
        <p>${esc(subject)}</p>
        ${p?`<label>尺寸规格<select name="size">${p.sizes.map((size,i)=>`<option>${specSize(p,i)}</option>`).join('')}</select></label>`:''}
        <label>您的称呼（选填）<input name="name" autocomplete="name" maxlength="36" placeholder="如何称呼您"></label>
        <label>需求内容<textarea name="message" required rows="4" maxlength="500" placeholder="${kind==='预约展厅'?'请填写希望到访的日期和人数':'请填写所需数量、空间尺寸或其他定制要求'}"></textarea></label>
        <p class="muted">复制留言后，添加下方微信号并粘贴发送，或在手机短信中确认发送。本站不保存留言。</p>
        <div class="actions"><button class="btn dark" type="submit">复制留言 ${icon('copy')}</button><button class="btn line" type="button" data-sms>打开短信</button></div>
      </form><div class="direct">${tel()}${copyPhone()}</div>`);
    const form=$('#request');
    function message(){
      const f=new FormData(form);
      const text=f.get('message').trim();
      if(!text){form.elements.message.focus();toast('请填写需求内容');return '';}
      return [subject,f.get('size'),f.get('name').trim(),text].filter(Boolean).join('\n');
    }
    form.onsubmit=e=>{e.preventDefault();const text=message();if(text)copy(text,'留言已复制，请粘贴到微信发送');};
    $('[data-sms]',form).onclick=()=>{
      if(!form.reportValidity())return;
      const text=message();
      if(text)location.href=`sms:${b.phone}${/iPhone|iPad|iPod/.test(navigator.userAgent)?'&':'?'}body=${encodeURIComponent(text)}`;
    };
    showDialog('#inquiry');
  }
  // 对动态加载的按钮和链接统一处理，原生锚点保留键盘导航。
  document.addEventListener('click',e=>{
    const el=e.target.closest('button,a');
    if(!e.target.closest('.spot'))$$('.spot.active').forEach(n=>{
      n.classList.remove('active');$('.dot',n).setAttribute('aria-expanded','false');
    });
    if(!header.contains(e.target))mega(false);
    if (el===trigger) {quickTools(!$('#tools').classList.contains('opened'));return;}
    if ($('#tools').classList.contains('opened'))quickTools(false);
    if(!el)return;
    const d=el.dataset;
    if(el.matches('a[href^="#"]')){
      if($('#drawer').open)$('#drawer').close();
      mega(false);
    }
    if('close' in d)el.closest('dialog').close();
    else if('copy' in d){e.preventDefault();copy(b.phone,'已复制电话 / 微信号 '+b.phone);}
    else if('search' in d){quick.value='';results();showDialog('#search');quick.focus();}
    else if('menu' in d)showDialog('#drawer');
    else if('slide' in d)showSlide(+d.slide);
    else if('step' in d)showSlide(index+Number(d.step));
    else if('category' in d)filter(d.category);
    else if('filter' in d){category=d.filter;renderCards();}
    else if('more' in d){limit+=12;renderCards(true);}
    else if('reset' in d)filter();
    else if('series' in d)filter('',d.series);
    else if('all' in d){$('#search').close();filter('','',quick.value);}
    else if('room' in d)renderRoom(+d.room);
    else if('hot' in d){
      const spot=el.parentElement;
      if(spot.classList.contains('active'))el.blur();
      $$('.spot').forEach(n=>{
        const on=spot===n && !n.classList.contains('active');
        n.classList.toggle('active',on);$('.dot',n).setAttribute('aria-expanded',on);
      });
    }
    else if('product' in d)detail(product(d.product));
    else if('photo' in d)photoAt(+d.photo);
    else if('photoStep' in d)photoAt(slidePhoto+Number(d.photoStep));
    else if('case' in d)example(data.cases[+d.case]);
    else if('craft' in d)showCraft(+d.craft);
    else if('inquire' in d)inquire(d.inquire);
  });
  $$('dialog').forEach(el=>el.addEventListener('close',()=>{
    if($('#toast',el)){
      $('#toast',el).classList.remove('show');
      document.body.append($('#toast',el));
    }
  }));
  // 脚本与数据均准备好后才替换可直接浏览的静态首屏。
  $('#interactive').hidden=false;
  $('#firstView').remove();
  if(location.hash.length>1){
    const anchor=document.getElementById(location.hash.slice(1));
    if(anchor)anchor.scrollIntoView();
  }
})();

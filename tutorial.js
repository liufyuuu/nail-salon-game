// ================================================================
//  新手開店指南（教學）：依遊戲狀態一步一步帶，跟一般經營遊戲一樣
//  每一步：when 何時出現、sel 要亮起來的按鈕、done 何時算完成、info 只是說明（按「知道了」）
// ================================================================
var TUT = [
  { id: 'hello', when: G => G.S.phase === 'setup', sel: '#storeName', info: 1,
    t: '嗨！我是 Momo 前輩 👋 恭喜你頂下這間街邊小店！我會帶你走完第一天。先幫你的店取個名字，再往下設定你的美甲師外型和個性。' },
  { id: 'go', when: G => G.S.phase === 'setup', sel: '#go', done: G => G.S.phase !== 'setup',
    t: '設定好了就按這裡開始！個性和擅長風格會影響客人滿意度，之後都可以在「美甲師」裡改。' },
  { id: 'lim', when: G => G.S.phase === 'limited', sel: '#skipLim', done: G => G.S.phase !== 'limited',
    t: '每個月可以設計 3 款「限定款」，會吸引客人專程來做。第一天先熟悉流程，按這裡跳過，之後再設計也可以。' },
  { id: 'chores', when: G => G.S.phase === 'morning', sel: '#scene', info: 1,
    t: '開店前要先做準備 🧹 店內有在閃爍提示的地方都要點一下：開門、開冷氣、看 LINE 預約…左上角的清單會打勾。' },
  { id: 'open', when: G => G.S.phase === 'morning' && G.ready(), sel: '#openShop', done: G => G.S.phase !== 'morning',
    t: '準備完成！按「開門營業」，第一位客人快到了。' },
  { id: 'wash', when: G => G.S.phase === 'serve' && G.S.step === 'greet' && G.cur(), sel: '[data-g="wash"]', done: G => G.S.step !== 'greet' || (G.cur() && G.cur().flags.wash),
    t: '客人進門了！拖鞋已經幫她換好，接著請她洗手、問要不要上廁所。' },
  { id: 'seat', when: G => G.S.phase === 'serve' && G.S.step === 'greet', sel: '#next', done: G => G.S.step !== 'greet',
    t: '請客人入座，開始服務。' },
  { id: 'look', when: G => G.S.step === 'check', sel: '.right .bighand', info: 1,
    t: '先看甲況 👀 有沒有舊甲、甘皮多不多、甲面薄不薄？下面的「觀察重點」會教你怎麼看。' },
  { id: 'shape', when: G => G.S.step === 'check' && G.cur() && !G.cur().shapeAsked, sel: '#askShape', done: G => G.S.step !== 'check' || (G.cur() && G.cur().shapeAsked),
    t: '甲型要先問客人！按這裡問她想要什麼形狀。' },
  { id: 'prep', when: G => G.S.step === 'check', sel: '[data-p]', info: 1,
    t: '勾選需要的前置處理：有舊甲就卸甲、甘皮多就推甘皮、甲面薄就補強。勾錯或漏勾都會扣分喔。' },
  { id: 'start', when: G => G.S.step === 'check', sel: '#next', done: G => G.S.step !== 'check',
    t: '確認好就按「開始處理」。' },
  { id: 'chat', when: G => G.S.step === 'prep' || G.S.step === 'design', sel: '#chatDock', info: 1,
    t: '💬 做指甲時可以跟客人聊天！問她的工作、喜歡的風格和音樂，「不挑款」客人特別需要你了解她才做得好。' },
  { id: 'design', when: G => G.S.step === 'design', sel: '#designer .colors, #designer [data-c]', info: 1,
    t: '設計時間 🎨 先選指甲（預設五指全選），再點顏色、款式、手繪、飾品，都可以疊加。也可以打開「🖌 自由畫畫」直接畫！' },
  { id: 'quote', when: G => G.S.step === 'design', sel: '#quote', info: 1,
    t: '上面會即時算價錢。別超過客人預算太多，不然她會不開心。' },
  { id: 'done', when: G => G.S.step === 'design', sel: '#next', done: G => G.S.step !== 'design',
    t: '滿意了就按「完成設計」。' },
  { id: 'cure', when: G => G.S.step === 'cure', sel: '#cureBtn', done: G => G.S.step !== 'cure',
    t: '照燈讓凝膠固化，同時檢查修整邊緣 💡' },
  { id: 'care', when: G => G.S.step === 'care', sel: '#careBtn', done: G => G.S.step !== 'care',
    t: '最後做保養：指緣油、護手霜、按摩。客人會記得這些小細節！' },
  { id: 'pay', when: G => G.S.step === 'pay', sel: '#nextC', info: 1,
    t: '結帳 💰 客人會打分數，分數越高，聲望和小費越多；做不好會被發到「脆」上喔…' },
  { id: 'dock', when: G => G.S.phase === 'serve' && G.S.today && G.S.today.qi >= 1, sel: '#dock', info: 1,
    t: '左上角是今天的任務和店務清單 📋 完成有獎金。客人之間有空檔，記得吃飯、喝水、做店務。' },
  { id: 'hungry', when: G => (G.S.phase === 'serve' || G.S.phase === 'morning') && G.S.today && G.S.today.needs && Math.max(G.S.today.needs.food, G.S.today.needs.water, G.S.today.needs.wc) >= 70, sel: '#selfBtn', info: 1,
    t: '美甲師的狀態條變紅了！🍙 點這裡吃東西、喝水、上廁所。太久不吃不喝會暈倒送醫，店要休息好幾天喔。' },
  { id: 'night', when: G => G.S.phase === 'night', sel: '#main', info: 1,
    t: '打烊囉 🌙 這裡會看到今天的營收和評價。賺到的錢可以升級設備、買材料、換店面風格。' },
  { id: 'tools', when: G => G.S.phase === 'night', sel: '#menuBtn', info: 1,
    t: '右上角「☰」是你的工具選單：🛠 設備、🎨 材料、🏠 店面風格、🎉 活動、📊 月報…想再看一次教學，按「📖 教學」。第一天辛苦了，加油！' }
];
var Tutorial = (function () {
  let G = null, ring = null, box = null, curId = null, timer = null;
  function ensure() {
    if (ring) return;
    ring = document.createElement('div'); ring.id = 'tutRing'; document.body.appendChild(ring);
    box = document.createElement('div'); box.id = 'tutBox'; document.body.appendChild(box);
  }
  function hide() { if (ring) ring.style.display = 'none'; if (box) box.style.display = 'none'; curId = null; }
  function visible(el) { if (!el) return false; const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; }
  function pick() {
    const S = G.S; if (!S || S.tutOff) return null;
    const done = S.tutDone || (S.tutDone = []);
    for (const st of TUT) {
      if (done.includes(st.id)) continue;
      if (st.done && st._seen && st.done(G)) { done.push(st.id); G.save(); continue; }
      if (st.when(G)) { st._seen = true; return st; }
      if (st._seen && !st.info && st.done && st.done(G)) { done.push(st.id); G.save(); continue; }
    }
    return null;
  }
  function tick() {
    if (!G) return;
    if (document.querySelector('#modal.on') && !(G.S.phase === 'setup')) { hide(); return; }
    const st = pick(); if (!st) { hide(); return; }
    let el = null; for (const s of st.sel.split(',')) { const e = document.querySelector(s.trim()); if (visible(e)) { el = e; break; } }
    if (el && el.matches('input')) el = el.closest('label') || el.parentElement;
    if (!el && !st.info) { hide(); return; }
    ensure();
    if (curId !== st.id) {
      curId = st.id;
      if (el) { const R = el.closest('.right'); if (R) el.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
      box.innerHTML = `<div class="tg"><svg viewBox="0 0 80 96" class="tav">${chibi(40,90,{k:1.1,skin:'#f3d2bd',hair:'#5a3a2a',shirt:'#2b2b2d',hs:'wave',face:1,apron:1})}</svg><div class="tt"><b>Momo 前輩</b><p>${st.t}</p>
        <div class="tb">${st.info ? '<button class="tok">知道了 →</button>' : '<span class="thint">👆 點亮起來的地方</span>'}<button class="tskip">跳過教學</button></div></div></div>`;
      box.querySelector('.tskip').onclick = () => { window.track && track('tutorial_skip', { step: st.id }); G.S.tutOff = true; G.save(); hide(); };
      const ok = box.querySelector('.tok'); if (ok) ok.onclick = () => { if (st.id === 'tools' && window.track) track('tutorial_done'); G.S.tutDone.push(st.id); G.save(); curId = null; tick(); };
    }
    box.style.display = 'block';
    if (el) {
      const r = el.getBoundingClientRect(), pad = 6;
      Object.assign(ring.style, { display: 'block', left: (r.left - pad) + 'px', top: (r.top - pad) + 'px', width: (r.width + pad * 2) + 'px', height: (r.height + pad * 2) + 'px' });
      const low = r.top + r.height / 2 > innerHeight * .55;
      box.classList.toggle('top', low);
    } else { ring.style.display = 'none'; box.classList.remove('top'); }
  }
  return {
    init(g) { G = g; clearInterval(timer); timer = setInterval(tick, 400); window.addEventListener('resize', tick); },
    refresh() { setTimeout(tick, 30); },
    restart() { G.S.tutOff = false; G.S.tutDone = []; G.save(); curId = null; tick(); }
  };
})();

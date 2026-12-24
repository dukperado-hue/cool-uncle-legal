/* lecture-tab.js — แท็บ "บรรยายรายครั้ง" ใช้ร่วมกันทุกวิชา
   วิธีใช้: ก่อน </body> ของหน้าวิชา ใส่ <script src="<วิชา>-lectures.js?v=N"></script> (ประกาศ window.SUBJECT_LECTURES)
   แล้วตามด้วย <script src="lecture-tab.js?v=N"></script>
   หน้าต้องมี .tabbar, section.view และฟังก์ชัน setTab(which) แบบ global */
(function(){
  const data = window.SUBJECT_LECTURES;
  const bar = document.querySelector('.tabbar');
  const firstView = document.querySelector('section.view');
  if(!data || !bar || !firstView || typeof window.setTab !== 'function') return;

  const css = document.createElement('style');
  css.textContent = `
.lt-group{font-weight:800;color:var(--gold);font-size:13.5px;margin:22px 0 10px}
.lt-list{display:flex;flex-direction:column;gap:10px}
.lt-row{background:var(--card);border:1px solid var(--line);border-radius:var(--radius);box-shadow:var(--shadow);overflow:hidden;scroll-margin-top:12px}
.lt-head{display:flex;align-items:center;gap:12px;width:100%;padding:14px 16px;cursor:pointer;background:none;border:0;text-align:left;font:inherit;color:inherit}
.lt-head:focus-visible{outline:2px solid var(--accent);outline-offset:-2px}
.lt-num{min-width:34px;height:34px;padding:0 6px;flex-shrink:0;border-radius:17px;background:var(--gold-soft);color:var(--ink);font-weight:800;display:flex;align-items:center;justify-content:center;font-size:13px}
.lt-ttl{flex:1;font-weight:700;color:var(--ink);font-size:14.5px;line-height:1.5}
.lt-date{display:block;font-weight:400;color:var(--ink-faint);font-size:12px}
.lt-tog{color:var(--ink-faint);font-size:13px;transition:transform .2s}
.lt-row.open .lt-tog{transform:rotate(180deg)}
.lt-body{display:none;padding:2px 18px 20px;font-size:15px;color:var(--ink);line-height:1.9;overflow-wrap:anywhere}
.lt-row.open .lt-body{display:block}
.lt-body h4{font-family:'Noto Serif Thai',serif;color:var(--accent);font-size:17px;line-height:1.5;margin:26px 0 8px}
.lt-body h5{color:var(--ink);font-size:15px;margin:16px 0 4px}
.lt-body p{margin:0 0 12px}
.lt-body ul,.lt-body ol{margin:4px 0 12px;padding-left:22px}
.lt-body li{margin:4px 0}
.lt-review{background:var(--gold-soft);border-radius:12px;padding:12px 16px;margin:6px 0 16px}
.lt-review ul{margin:4px 0 8px}
.lt-review p{margin:2px 0 8px}
.lt-chips{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0 8px}
.lt-chips a,.lt-chips span{background:var(--card);border:1px solid var(--line);color:var(--ink);border-radius:999px;padding:1px 10px;font-size:13px;text-decoration:none}
.lt-chips a:hover{border-color:var(--accent);color:var(--accent)}
.lt-sec{border:1px solid var(--line);border-radius:12px;margin:12px 0}
.lt-sec>summary{cursor:pointer;padding:11px 14px;font-weight:700;font-size:14.5px}
.lt-sec>div{padding:0 14px 12px}
.lt-tbl{overflow-x:auto;margin:8px 0 12px}
.lt-tbl table{border-collapse:collapse;font-size:14px;min-width:420px}
.lt-tbl th,.lt-tbl td{border:1px solid var(--line);padding:6px 9px;vertical-align:top;text-align:left}
.lt-tbl th{background:var(--gold-soft)}
.lt-note{font-size:13px;color:var(--ink-soft);margin:0 0 14px;line-height:1.7}
@media print{.lt-body{display:block!important}.lt-tog{display:none}}`;
  document.head.appendChild(css);

  const btn = document.createElement('button');
  btn.id = 'tab-lec'; btn.type = 'button'; btn.textContent = 'บรรยายรายครั้ง';
  bar.insertBefore(btn, bar.firstChild);

  const view = document.createElement('section');
  view.id = 'view-lec'; view.className = 'view';
  const chip = a => '<a href="codex-article-viewer.html?id='+encodeURIComponent(data.book+'_'+a)+'">ม.'+a+'</a>';
  const citeBox = c => { if(!c.length) return '';
    const full = c.filter(x => x.sum), bare = c.filter(x => !x.sum);
    return '<b>ฎีกาในเรื่องที่สอน (เทียบเลขกับเอกสารแล้ว)</b>' + (full.length ? '<ul>'+full.map(x => '<li><b>ฎ.'+x.no+'</b> '+x.sum+'</li>').join('')+'</ul>' : '')
      + (bare.length ? '<div class="lt-chips">'+bare.map(x => '<span>ฎ.'+x.no+'</span>').join('')+'</div>' : ''); };
  const row = l => '<div class="lt-row" id="lec-'+l.key+'">'
    + '<button type="button" class="lt-head" aria-expanded="false"><span class="lt-num">'+(l.kind==='สัมมนา'?'ส.':'')+l.n+'</span>'
    + '<span class="lt-ttl">'+l.title+'<span class="lt-date">'+l.date+'</span></span><span class="lt-tog" aria-hidden="true">▾</span></button>'
    + '<div class="lt-body"><div class="lt-review"><b>มาตราที่สอนในครั้งนี้</b><div class="lt-chips">'+l.arts.map(chip).join('')+'</div>'
    + '<b>จุดที่อาจารย์เน้น</b><ul>'+l.hl.map(x=>'<li>'+x+'</li>').join('')+'</ul>'
    + citeBox(l.cites)
    + '</div>'+l.html
    + (l.cases ? '<details class="lt-sec"><summary>ฎีกาและตัวอย่างคดีในครั้งนี้</summary><div>'+l.cases+'</div></details>' : '')
    + (l.qa ? '<details class="lt-sec"><summary>โจทย์ในห้อง จุดที่มักสับสน และความเห็นต่าง</summary><div>'+l.qa+'</div></details>' : '')
    + '</div></div>';
  view.innerHTML = '<p class="lt-note">เรียบเรียงจากคำบรรยาย ใช้ทบทวนประกอบตำราหลัก เลขฎีกาที่ยังตรวจไม่ได้ระบุไว้ว่า “รอตรวจเลข” ควรเทียบกับตัวบทและคำพิพากษาฉบับเต็มก่อนนำไปอ้างอิง</p>'
    + ['บรรยาย','สัมมนา'].map(k => { const r = data.list.filter(l => l.kind===k);
        return r.length ? '<div class="lt-group">'+k+' '+r.length+' ครั้ง</div><div class="lt-list">'+r.map(row).join('')+'</div>' : ''; }).join('');
  firstView.parentNode.insertBefore(view, firstView);

  view.addEventListener('click', e => {
    const h = e.target.closest('.lt-head'); if(!h) return;
    const open = h.parentElement.classList.toggle('open');
    h.setAttribute('aria-expanded', open);
    try{ SoundFX.click(); }catch(_){}
  });

  const base = window.setTab;
  window.setTab = function(which){
    base(which);
    view.classList.toggle('on', which==='lec');
    btn.classList.toggle('on', which==='lec');
  };
  btn.addEventListener('click', () => { try{ SoundFX.tab(); }catch(_){} window.setTab('lec'); });
  window.setTab('lec');

  function openHash(){
    const el = /^#lec-/.test(location.hash) && document.getElementById(location.hash.slice(1));
    if(!el) return;
    window.setTab('lec'); el.classList.add('open');
    el.querySelector('.lt-head').setAttribute('aria-expanded','true'); el.scrollIntoView();
  }
  window.addEventListener('hashchange', openHash); openHash();
})();

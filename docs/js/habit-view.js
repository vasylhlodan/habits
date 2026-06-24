import{A as m,a as f,g as b,b as h,l as w,t as $}from"./storage-ph12rN3a.js";import{a as T,b as L,c as E,g as D,f as S,h as P,t as k,j as H,k as z,l as A}from"./stats-CBwobZX-.js";const d=TrelloPowerUp.iframe({appKey:f,appName:m}),n=b(),u=document.getElementById("habit-root");function I(e){const a=2*Math.PI*30,r=a-e/100*a;return`
    <div class="progress-ring-wrap">
      <svg width="72" height="72" viewBox="0 0 72 72">
        <circle class="progress-ring-bg" cx="36" cy="36" r="30" />
        <circle class="progress-ring-fill" cx="36" cy="36" r="30"
          stroke-dasharray="${a}" stroke-dashoffset="${r}" />
      </svg>
      <div class="progress-ring-label">${e}<span>score</span></div>
    </div>`}function M(e,s){const a=k(n),r=H(a,e.firstDayOfWeek,n),v=["Su","Mo","Tu","We","Th","Fr","Sa"];return r.map(o=>{const c=new Date(o+"T12:00:00"),i=z(o,e),p=s.includes(o),l=o===a,t=["week-day-btn"];return p&&t.push("done"),l&&t.push("today"),i||t.push("not-scheduled"),`
        <div class="week-day">
          <button class="${t.join(" ")}"
            data-date="${o}"
            ${i?"":"disabled"}
            title="${A(o,n)}">${c.getDate()}</button>
          <div class="week-day-label">${v[c.getDay()]}</div>
        </div>`}).join("")}function W(e){return e.map(s=>{if(s.level===-1)return`<button class="heatmap-cell skipped" disabled title="${s.date}"></button>`;const a=s.date>k(n);return`<button class="heatmap-cell ${a?"future":`level-${s.done?4:0}`}"
        data-date="${s.date}"
        ${a?"disabled":""}
        title="${s.date}${s.done?" ✓":""}"></button>`}).join("")}function g(e,s){const a=T(e,s,n),r=L(e),v=E(e,s,n),{done:o,target:c}=D(e,s,n),i=S(e,s,n),p=P(e,s,12,n),l=s.includes(k(n));u.innerHTML=`
    <div class="habit-view">
      <div class="top-stats">
        ${I(v)}
        <div class="stats-col">
          <h2>Current streak</h2>
          <div class="streak-value">${a}</div>
          <div class="streak-label">${r}</div>
          <div style="margin-top:8px">
            <span class="stat-pill">${o}/${c} this week</span>
            <span class="stat-pill success">${i.rate30}% · 30 days</span>
          </div>
        </div>
      </div>

      ${e.identity?`<div class="identity-block"><strong>Identity</strong>${e.identity}</div>`:""}
      ${e.intention?`<div class="identity-block"><strong>When / then</strong>${e.intention}</div>`:""}

      <button class="btn btn-success quick-log" id="quick-log">
        ${l?"✓ Logged today":"Log today"}
      </button>

      <div class="week-row">${M(e,s)}</div>

      <div class="heatmap-section">
        <h3 class="heatmap-title">12-week consistency</h3>
        <div class="heatmap">${W(p)}</div>
        <div class="heatmap-legend">
          Less
          <span style="background:var(--border)"></span>
          <span style="background:rgba(99,102,241,0.35)"></span>
          <span style="background:rgba(99,102,241,0.75)"></span>
          <span style="background:var(--accent)"></span>
          More
        </div>
      </div>

      <div class="insights">
        ${i.messages.map(t=>`<div class="insight ${t.type}">${t.text}</div>`).join("")}
      </div>
    </div>`,document.getElementById("quick-log").addEventListener("click",async()=>{if(l)return;const t=await w(d,n);g(e,t),d.sizeTo(document.body)}),u.querySelectorAll(".week-day-btn:not([disabled])").forEach(t=>{t.addEventListener("click",async()=>{const y=await $(d,t.dataset.date);g(e,y),d.sizeTo(document.body)})}),u.querySelectorAll(".heatmap-cell:not([disabled])").forEach(t=>{t.addEventListener("click",async()=>{const y=await $(d,t.dataset.date);g(e,y),d.sizeTo(document.body)})})}d.render(()=>{h(d).then(({habit:e,completions:s})=>{if(!(e!=null&&e.enabled)){u.innerHTML='<div class="empty-state">Enable Habits from the card menu to start tracking.</div>';return}g(e,s)}).finally(()=>d.sizeTo(document.body))});

(()=>{var O="f446fa5249f1b9414f794d1994762c62",P="Habits";var h={habit:"habitsConfig",completions:"habitsCompletions",useComments:"habitsUseComments",notes:"habitsNotes"};function p(e){return T(new Date,e)}function S(e,t){let[a,n,r]=e.split("-").map(Number);return t?new Date(Date.UTC(a,n-1,r)):new Date(a,n-1,r)}function T(e,t){let a=e instanceof Date?e:new Date(e),n=t?new Intl.DateTimeFormat("en-CA",{timeZone:t,year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(a):null;if(n){let c=d=>n.find(l=>l.type===d)?.value??"";return`${c("year")}-${c("month")}-${c("day")}`}let r=a.getFullYear(),s=String(a.getMonth()+1).padStart(2,"0"),o=String(a.getDate()).padStart(2,"0");return`${r}-${s}-${o}`}function f(e,t,a){let n=S(e,a);return n.setDate(n.getDate()+t),T(n,a)}function _(e,t,a){let n=S(e,a),o=n.getDay()-(t==="MONDAY"?1:0);return o<0&&(o+=7),n.setDate(n.getDate()-o),T(n,a)}function W(e,t,a){let n=[],r=e;for(;r<=t;)n.push(r),r=f(r,1,a);return n}function k(e,t,a){let n=_(e,t,a),r=f(n,6,a);return W(n,r,a)}function $(e,t){let a=p(t),n=f(a,-(e-1),t);return W(n,a,t)}function C(e,t){return S(e,t).toLocaleDateString(void 0,{weekday:"short",month:"short",day:"numeric"})}function y(e,t,a){if(t.scheduleType==="daily"||t.scheduleType==="flexible")return!0;if(t.scheduleType==="specific"){let r=new Date(e+"T12:00:00").getDay();return(t.specificDays||[]).includes(r)}return!0}function R(e,t,a,n,r){let s=t.filter(l=>l<=r),o=s.filter(l=>e.includes(l)).length,c=Math.min(a,s.length);return o>=Math.max(0,c-(n??0))}function E(e,t,a){let n=p(a),r=new Set(t.filter(l=>l<=n));if(e.scheduleType==="daily"){let l=0,i=r.has(n)?n:f(n,-1,a);if(!r.has(i)&&!r.has(n))return 0;for(;r.has(i);)l+=1,i=f(i,-1,a);return l}if(e.scheduleType==="specific"){let l=[],i=n;for(let x=0;x<400;x+=1)y(i,e,a)&&l.push(i),i=f(i,-1,a);let g=0;for(let x of l)if(r.has(x))g+=1;else{if(x===n)continue;break}return g}let s=e.targetPerWeek??5,o=e.graceDays??1,c=0,d=n;for(let l=0;l<52;l+=1){let i=k(d,e.firstDayOfWeek,a),g=i[0];if(R(r,i,s,o,n))c+=1,d=f(g,-1,a);else if(l===0&&i.includes(n)&&!r.has(n))d=f(g,-1,a);else break}return c}function v(e,t,a){let n=p(a),r=k(n,e.firstDayOfWeek,a),s=r.filter(d=>d<=n),o=s.filter(d=>t.includes(d)).length,c;return e.scheduleType==="daily"?c=s.length:e.scheduleType==="specific"?c=s.filter(d=>y(d,e,a)).length:c=Math.min(e.targetPerWeek??5,7),{done:o,target:c,weekDates:r,pastDates:s}}function L(e){return e.scheduleType==="flexible"?"week streak":"day streak"}function M(e,t,a,n){let s=$(a,n).filter(c=>y(c,e,n));if(s.length===0)return 0;let o=s.filter(c=>t.includes(c)).length;return Math.round(o/s.length*100)}function A(e,t,a){let n=M(e,t,30,a),r=M(e,t,7,a),{done:s,target:o}=v(e,t,a),c=o>0?Math.min(100,Math.round(s/o*100)):0;return Math.round(n*.5+r*.3+c*.2)}function H(e,t,a,n){let r=a*7;return $(r,n).map(o=>({date:o,done:t.includes(o),scheduled:y(o,e,n),level:t.includes(o)?4:y(o,e,n)?0:-1}))}function Y(e,t,a){let n=M(e,t,30,a),{done:r,target:s}=v(e,t,a),o=p(a),c=t.includes(o),d=[];return n>=90?d.push({type:"success",text:"Outstanding consistency \u2014 you are building real identity."}):n>=70?d.push({type:"success",text:"Solid rhythm. Small wins compound."}):n>=40?d.push({type:"neutral",text:"Focus on your minimum viable habit today."}):d.push({type:"tip",text:"Start with 2 minutes. Showing up beats perfection."}),!c&&y(o,e,a)&&d.push({type:"action",text:"Today counts \u2014 log it when you are done."}),e.minimumViable&&d.push({type:"tip",text:`Minimum: ${e.minimumViable}`}),{rate30:n,weekDone:r,weekTarget:s,messages:d,doneToday:c}}async function b(e){let t=await e.get("card","shared");return{habit:t[h.habit]||null,completions:t[h.completions]||[],useComments:t[h.useComments]||!1,notes:t[h.notes]||{}}}async function F(e,t){return e.set("card","shared",h.completions,t)}async function I(e,t,a){let{completions:n}=await b(e),r=new Set(n);r.has(t)?r.delete(t):r.add(t);let s=[...r].sort();return await F(e,s),s}async function N(e,t){let a=new Intl.DateTimeFormat("en-CA",{timeZone:t,year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date),{completions:n}=await b(e);if(n.includes(a))return n;let r=[...n,a].sort();return await F(e,r),r}function q(){return Intl.DateTimeFormat().resolvedOptions().timeZone}var m=TrelloPowerUp.iframe({appKey:O,appName:P}),u=q(),w=document.getElementById("habit-root");function B(e){let a=2*Math.PI*30,n=a-e/100*a;return`
    <div class="progress-ring-wrap">
      <svg width="72" height="72" viewBox="0 0 72 72">
        <circle class="progress-ring-bg" cx="36" cy="36" r="30" />
        <circle class="progress-ring-fill" cx="36" cy="36" r="30"
          stroke-dasharray="${a}" stroke-dashoffset="${n}" />
      </svg>
      <div class="progress-ring-label">${e}<span>score</span></div>
    </div>`}function K(e,t){let a=p(u),n=k(a,e.firstDayOfWeek,u),r=["Su","Mo","Tu","We","Th","Fr","Sa"];return n.map(s=>{let o=new Date(s+"T12:00:00"),c=y(s,e,u),d=t.includes(s),l=s===a,i=["week-day-btn"];return d&&i.push("done"),l&&i.push("today"),c||i.push("not-scheduled"),`
        <div class="week-day">
          <button class="${i.join(" ")}"
            data-date="${s}"
            ${c?"":"disabled"}
            title="${C(s,u)}">${o.getDate()}</button>
          <div class="week-day-label">${r[o.getDay()]}</div>
        </div>`}).join("")}function j(e){return e.map(t=>{if(t.level===-1)return`<button class="heatmap-cell skipped" disabled title="${t.date}"></button>`;let a=t.date>p(u);return`<button class="heatmap-cell ${a?"future":`level-${t.done?4:0}`}"
        data-date="${t.date}"
        ${a?"disabled":""}
        title="${t.date}${t.done?" \u2713":""}"></button>`}).join("")}function D(e,t){let a=E(e,t,u),n=L(e),r=A(e,t,u),{done:s,target:o}=v(e,t,u),c=Y(e,t,u),d=H(e,t,12,u),l=t.includes(p(u));w.innerHTML=`
    <div class="habit-view">
      <div class="top-stats">
        ${B(r)}
        <div class="stats-col">
          <h2>Current streak</h2>
          <div class="streak-value">${a}</div>
          <div class="streak-label">${n}</div>
          <div style="margin-top:8px">
            <span class="stat-pill">${s}/${o} this week</span>
            <span class="stat-pill success">${c.rate30}% \xB7 30 days</span>
          </div>
        </div>
      </div>

      ${e.identity?`<div class="identity-block"><strong>Identity</strong>${e.identity}</div>`:""}
      ${e.intention?`<div class="identity-block"><strong>When / then</strong>${e.intention}</div>`:""}

      <button class="btn btn-success quick-log" id="quick-log">
        ${l?"\u2713 Logged today":"Log today"}
      </button>

      <div class="week-row">${K(e,t)}</div>

      <div class="heatmap-section">
        <h3 class="heatmap-title">12-week consistency</h3>
        <div class="heatmap">${j(d)}</div>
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
        ${c.messages.map(i=>`<div class="insight ${i.type}">${i.text}</div>`).join("")}
      </div>
    </div>`,document.getElementById("quick-log").addEventListener("click",async()=>{if(l)return;let i=await N(m,u);D(e,i),m.sizeTo(document.body)}),w.querySelectorAll(".week-day-btn:not([disabled])").forEach(i=>{i.addEventListener("click",async()=>{let g=await I(m,i.dataset.date,u);D(e,g),m.sizeTo(document.body)})}),w.querySelectorAll(".heatmap-cell:not([disabled])").forEach(i=>{i.addEventListener("click",async()=>{let g=await I(m,i.dataset.date,u);D(e,g),m.sizeTo(document.body)})})}m.render(()=>{b(m).then(({habit:e,completions:t})=>{if(!e?.enabled){w.innerHTML='<div class="empty-state">Enable Habits from the card menu to start tracking.</div>';return}D(e,t)}).finally(()=>m.sizeTo(document.body))});})();

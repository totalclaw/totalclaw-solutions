import { zh } from './zh.mjs';
import { AR } from './ar.mjs';
import { icon } from './icons.mjs';
import { blocks as blockKit } from './blocks.mjs';
/** One interface for the desktop solution and the judge web page. Host gives { vue, api }. */
export const CSS = `
.ak.big{font-size:18.5px}.ak.big .ak-ev .th,.ak.big textarea,.ak.big .ak-tbl,.ak.big .ak-kv,.ak.big .ak-tl .r,.ak.big .ak-quote{font-size:17.5px}.ak.big .ak-btn{padding:13px 20px}.ak[dir=rtl] .ak-sc{text-align:right}.ak[dir=rtl] .ak-tbl th{text-align:right}.ak[dir=rtl] .ak-res{border-left:1px solid var(--line);border-right:6px solid var(--ok)}.ak-util{display:flex;gap:6px}.ak-util button{border:1px solid var(--line);background:none;border-radius:8px;padding:6px 10px;font:inherit;font-size:13px;cursor:pointer;color:var(--ink)}.ak-util button[aria-pressed=true]{background:var(--ink);color:#fff}
.ak{--ac:#333;--ink:#1c1b19;--mut:#66615a;--line:#e0dbd1;--bg:#f6f3ec;--card:#fffdf8;--ok:#1f6b4a;--warn:#8a5a00;--bad:#a3261f;height:100%;overflow-y:auto;background:var(--bg);color:var(--ink);font:15px/1.5 "Microsoft YaHei",-apple-system,"Segoe UI",Roboto,sans-serif}
.ak *{box-sizing:border-box}.ak h1,.ak h2,.ak h3,.ak p{margin:0}
.ak-top{position:sticky;top:0;z-index:20;background:var(--card);border-bottom:1px solid var(--line)}
.ak-bar{max-width:1440px;margin:0 auto;padding:12px 24px;display:flex;align-items:center;gap:16px;flex-wrap:wrap}
.ak-name{font-size:22px;font-weight:700;color:var(--ac);letter-spacing:-.01em}.ak-tag{color:var(--mut);flex:1;min-width:220px}
.ak-tabs{display:flex;gap:4px}.ak-tabs button{border:0;background:none;padding:8px 12px;border-radius:8px;font:inherit;color:var(--mut);cursor:pointer}.ak-tabs button[aria-selected=true]{background:color-mix(in srgb,var(--ac) 12%,transparent);color:var(--ac);font-weight:700}
.ak-steps{max-width:1440px;margin:0 auto;padding:0 24px 10px;display:flex;gap:8px;align-items:center}
.ak-step{flex:1;min-width:0;border-top:4px solid var(--line);padding-top:6px;font-size:13px;color:var(--mut);transition:border-color .3s}.ak-step b{display:block;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ak-step.done{border-color:var(--ok);color:var(--ok)}.ak-step.cur{border-color:var(--ac);color:var(--ac)}.ak-step.waiting{border-color:#d08a00;color:var(--warn)}.ak-step.problem{border-color:var(--bad);color:var(--bad)}
.ak-sim{background:#fbeecb;color:#5c4300;font-size:13px;padding:5px 24px;text-align:center}
.ak-main{max-width:1440px;margin:0 auto;padding:18px 24px 60px;display:grid;grid-template-columns:330px minmax(0,1fr) 430px;gap:18px;align-items:start}
@media(max-width:1200px){.ak-main{grid-template-columns:minmax(0,1fr) 400px}.ak-in{grid-column:1/-1}}@media(max-width:820px){.ak-main{grid-template-columns:minmax(0,1fr);padding:14px}.ak-steps{overflow-x:auto}.ak-step{min-width:96px}}
.ak-card{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:16px}.ak-card+.ak-card{margin-top:14px}.ak-card h3{font-size:15px;margin-bottom:8px}
.ak-sc{display:block;width:100%;text-align:left;border:1px solid var(--line);background:none;border-radius:8px;padding:8px 10px;margin-bottom:6px;font:inherit;font-size:14px;cursor:pointer;color:inherit}.ak-sc:hover{border-color:var(--ac)}.ak-sc.on{border-color:var(--ac);background:color-mix(in srgb,var(--ac) 8%,transparent)}
.ak textarea,.ak input{width:100%;border:1px solid #c9c2b4;border-radius:8px;padding:9px 11px;font:inherit;background:#fff;color:inherit}.ak textarea{min-height:150px;resize:vertical}.ak label{display:block;font-size:13px;color:var(--mut);margin:10px 0 4px}
.ak-btn{border:1px solid #c9c2b4;background:#fff;border-radius:8px;padding:9px 16px;font:inherit;cursor:pointer;color:inherit}.ak-btn.pri{background:var(--ac);border-color:var(--ac);color:#fff;font-weight:600}.ak-btn:disabled{opacity:.5;cursor:default}.ak-btn:focus-visible,.ak-sc:focus-visible,.ak-tabs button:focus-visible{outline:3px solid color-mix(in srgb,var(--ac) 45%,transparent);outline-offset:1px}
.ak-row{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;align-items:center}
.ak-ev{display:grid;grid-template-columns:26px minmax(0,1fr);gap:10px;padding:10px 0;border-bottom:1px solid var(--line)}.ak-ev:last-child{border:0}.ak-ev .n{width:24px;height:24px;border-radius:50%;background:var(--ok);color:#fff;font-size:12px;display:grid;place-items:center}.ak-ev.bad .n{background:var(--bad)}.ak-ev.rej .n{background:#d08a00}
.ak-ev .t{font-weight:600}.ak-ev .t code{font:600 13px ui-monospace,Menlo,monospace;color:var(--ac)}.ak-ev .th{color:var(--ink)}.ak-ev .m{font-size:12px;color:var(--mut)}.ak-ev details{margin-top:4px;font-size:13px}.ak-ev summary{cursor:pointer;color:var(--mut)}.ak-ev pre{margin:6px 0 0;white-space:pre-wrap;overflow-wrap:anywhere;font:12px/1.5 ui-monospace,Menlo,monospace;background:#f1ece1;border-radius:6px;padding:8px;max-height:220px;overflow:auto}
.ak-think{display:flex;gap:10px;align-items:center;padding:12px 0;color:var(--ac)}.ak-dot{width:10px;height:10px;border-radius:50%;background:var(--ac);animation:akp 1.1s infinite}@keyframes akp{50%{opacity:.25}}@media(prefers-reduced-motion:reduce){.ak-dot{animation:none}}
.ak-ask{border:2px solid #d08a00;background:#fff8e6}.ak-ask .role{font-size:13px;color:var(--warn);font-weight:700}.ak-ask ul{margin:6px 0 8px;padding-left:20px}.ak-quote{white-space:pre-wrap;background:#fff;border:1px solid var(--line);border-radius:8px;padding:10px;font-size:14px;max-height:220px;overflow:auto;overflow-wrap:anywhere}
.ak-res{border-left:6px solid var(--ok)}.ak-res.escalated,.ak-res.failed{border-color:var(--bad)}.ak-res.needs_info,.ak-res.cancelled{border-color:#d08a00}.ak-res.refused{border-color:var(--mut)}
.ak-kpi{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:12px}.ak-kpi div{background:#f1ece1;border-radius:8px;padding:8px}.ak-kpi b{display:block;font-size:17px}.ak-kpi span{font-size:12px;color:var(--mut)}
.ak-tbl{width:100%;border-collapse:collapse;font-size:13.5px}.ak-tbl th{text-align:left;color:var(--mut);font-weight:500;padding:4px 6px}.ak-tbl td{padding:6px;border-top:1px solid var(--line);vertical-align:top;overflow-wrap:break-word}.ak-tbl td:first-child{white-space:nowrap}.ak-tbl td:first-child:nth-last-child(1){white-space:normal}
.ak-kv{display:grid;grid-template-columns:120px 1fr;gap:4px 10px;font-size:14px}.ak-kv dt{color:var(--mut)}.ak-kv dd{margin:0;overflow-wrap:anywhere}.ok{color:var(--ok)}.warn{color:var(--warn)}.bad{color:var(--bad)}
.ak-ban{border-radius:12px;padding:14px 16px;color:#fff}.ak-ban.ok{background:var(--ok)}.ak-ban.warn{background:#8a5a00}.ak-ban.bad{background:var(--bad)}.ak-ban b{display:block;font-size:17px}
.ak-note{font-size:12.5px;color:var(--mut);margin-top:6px}.ak-err{color:var(--bad);margin-top:8px}.ak-empty{color:var(--mut);padding:28px 8px;text-align:center}
.ak-gauge{height:14px;border-radius:7px;background:linear-gradient(90deg,#1f6b4a 0 25%,#d08a00 25% 60%,#a3261f 60%);position:relative;margin:10px 0 12px}.ak-gauge i{position:absolute;top:-5px;width:4px;height:24px;background:var(--ink);border-radius:2px;transition:left .6s}
.ak-tl{position:relative}.ak-tl .r{display:grid;grid-template-columns:88px 1fr;gap:10px;padding:7px 0;border-top:1px solid var(--line);font-size:14px}.ak-tl .r:first-child{border:0}.ak-tl .d{font-variant-numeric:tabular-nums;color:var(--mut)}
.ak-tagx{font-size:12px;border:1px solid currentColor;border-radius:6px;padding:0 6px;margin-left:6px;white-space:nowrap}
.ak-2nd{border-radius:8px;padding:8px 10px;margin-top:8px;font-size:13.5px;background:#e8f1ec;color:var(--ok)}.ak-2nd.fix{background:#fbe9d9;color:var(--warn)}.ak-2nd b{display:block}.ak-badge{display:inline-block;min-width:18px;padding:0 5px;margin-left:6px;border-radius:9px;background:#a3261f;color:#fff;font-size:12px;text-align:center}.ak-up{border:1px solid var(--line);border-radius:8px;padding:6px 10px;font-size:13px!important;cursor:pointer;color:var(--ink)!important}.ak .ak-up input{display:none}.ak-up:focus-within{outline:3px solid color-mix(in srgb,var(--ac) 45%,transparent)}
.ak-doc{max-width:980px;margin:0 auto;padding:22px 24px 70px}.ak-doc h2{font-size:20px;margin:22px 0 10px}.ak-doc li{margin:5px 0}
.ak-login{min-height:100%;display:grid;place-items:center;background:#f6f3ec;font:15px/1.5 "Microsoft YaHei",-apple-system,"Segoe UI",sans-serif}.ak-login form{width:min(400px,92vw);display:grid;gap:8px;padding:28px;background:#fffdf8;border:1px solid #e0dbd1;border-radius:14px}.ak-login h1{font-size:22px;margin:0}.ak-login p{margin:0 0 8px;color:#66615a}.ak-login input{border:1px solid #c9c2b4;border-radius:8px;padding:10px;font:inherit}.ak-login .ak-btn.pri{background:#1c1b19;border-color:#1c1b19;color:#fff}
.ak-body{display:grid;grid-template-columns:212px minmax(0,1fr);min-height:calc(100% - 92px)}
.ak-nav{position:sticky;top:0;align-self:start;max-height:100vh;overflow-y:auto;padding:14px 10px 40px;border-right:1px solid var(--line);background:var(--card)}
.ak-nav h4{margin:14px 10px 4px;font-size:12px;font-weight:500;color:var(--mut)}
.ak-nav button{display:flex;align-items:center;gap:9px;width:100%;border:0;background:none;border-radius:8px;padding:8px 10px;font:inherit;font-size:14.5px;color:var(--ink);cursor:pointer;text-align:left}.ak-nav button:hover{background:#f1ece1}.ak-nav button[aria-selected=true]{background:color-mix(in srgb,var(--ac) 12%,transparent);color:var(--ac);font-weight:700}
.ak-nav svg{width:17px;height:17px;flex:none}.ak-nav .ak-badge{margin-left:auto}
.ak[dir=rtl] .ak-nav{border-right:0;border-left:1px solid var(--line)}.ak[dir=rtl] .ak-nav button{text-align:right}
.ak-page{padding:18px 24px 70px;max-width:1500px;width:100%}.ak-ph{display:flex;gap:16px;align-items:flex-start;justify-content:space-between;margin-bottom:14px}.ak-ph h2{font-size:21px;margin:0}.ak-ph p{color:var(--mut);margin-top:3px;max-width:860px}
.ak-ph .ak-row{margin:0}.ak-page .ak-card{margin-bottom:14px}.ak-page .ak-card+.ak-card{margin-top:0}
.ak-cols{display:grid;gap:14px;grid-template-columns:repeat(var(--n,2),minmax(0,1fr));align-items:start}@media(max-width:1180px){.ak-cols{grid-template-columns:minmax(0,1fr)}}
.ak-tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin-bottom:14px}.ak-tile{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:12px 14px;text-align:left;font:inherit;color:inherit}.ak-tile[data-go]{cursor:pointer}.ak-tile[data-go]:hover{border-color:var(--ac)}.ak-tile b{display:block;font-size:26px;line-height:1.15;font-weight:700}.ak-tile span{font-size:13px;color:var(--mut)}.ak-tile em{display:block;font-style:normal;font-size:12px;color:var(--mut);margin-top:2px}
.ak-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:12px}.ak-it{border:1px solid var(--line);border-radius:10px;padding:12px 14px;background:#fff;display:flex;flex-direction:column;gap:5px}.ak-it h4{margin:0;font-size:15px}.ak-it .s{font-size:13px;color:var(--mut)}.ak-it .l{font-size:13.5px}.ak-it .ak-row{margin-top:auto;padding-top:8px}
.ak-chip{display:inline-block;font-size:12px;border-radius:6px;padding:1px 7px;background:#f1ece1;color:#4e483d;margin:0 4px 2px 0;white-space:nowrap}.ak-chip.ok{background:#e1efe7;color:var(--ok)}.ak-chip.warn{background:#fbeecb;color:var(--warn)}.ak-chip.bad{background:#f8e1df;color:var(--bad)}.ak-chip.ac{background:color-mix(in srgb,var(--ac) 12%,transparent);color:var(--ac)}.ak-chip.mut{color:var(--mut)}
.ak-sm{padding:4px 10px;font-size:13px;border-radius:7px}
.ak-tbl.wide td:first-child{white-space:nowrap}.ak-tbl tr.off td{opacity:.45}.ak-tbl tr.sel td{background:color-mix(in srgb,var(--ac) 7%,transparent)}.ak-tbl tr.lk{cursor:pointer}.ak-tbl tr.lk:hover td{background:#f6f1e6}.ak-scroll{overflow-x:auto}
.ak-form{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:2px 14px}.ak-form .f{min-width:0}.ak-form .f.w{grid-column:1/-1}.ak-form select{width:100%;border:1px solid #c9c2b4;border-radius:8px;padding:9px 11px;font:inherit;background:#fff;color:inherit}.ak-form textarea{min-height:96px}.ak-form input[type=checkbox]{width:auto;margin-right:8px}.ak-flt{display:flex;gap:12px;flex-wrap:wrap;align-items:end}.ak-flt .f{min-width:150px}.ak-flt .f.g{flex:1}.ak-flt select{border:1px solid #c9c2b4;border-radius:8px;padding:9px 11px;font:inherit;background:#fff;color:inherit;width:100%}
.ak-kan{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(220px,1fr);gap:12px;overflow-x:auto;padding-bottom:6px}.ak-kan>div{background:#f1ece1;border-radius:10px;padding:10px}.ak-kan h4{margin:0 0 8px;font-size:13.5px;display:flex;justify-content:space-between}.ak-kan .ak-it{margin-bottom:8px}
.ak-week{display:grid;grid-template-columns:46px repeat(var(--d),minmax(96px,1fr));overflow-x:auto;border:1px solid var(--line);border-radius:10px;background:#fff}.ak-week .h{padding:7px 8px;border-bottom:1px solid var(--line);font-size:13px;text-align:center;background:var(--card)}.ak-week .h.off{color:var(--mut)}.ak-week .c{position:relative;border-left:1px solid var(--line)}.ak-week .c.off{background:repeating-linear-gradient(135deg,#f6f3ec,#f6f3ec 6px,#eee8db 6px,#eee8db 12px)}.ak-week .tm{position:absolute;right:5px;font-size:11px;color:var(--mut);transform:translateY(-50%)}.ak-week .ev{position:absolute;left:3px;right:3px;border-radius:6px;padding:2px 6px;font-size:12px;line-height:1.3;overflow:hidden;background:color-mix(in srgb,var(--ac) 16%,#fff);border-left:3px solid var(--ac);cursor:pointer}.ak-week .ev.lock{background:#f3e4e2;border-color:var(--bad)}.ak-week .ev.ok{background:#e1efe7;border-color:var(--ok)}.ak-week .ev.warn{background:#fbeecb;border-color:#d08a00}.ak-week .sh{position:absolute;left:0;right:0;background:rgba(208,138,0,.12);font-size:10.5px;color:#7a5b12;padding-left:4px;overflow:hidden}
.ak-chk{list-style:none;margin:0;padding:0}.ak-chk li{display:flex;gap:10px;padding:8px 0;border-top:1px solid var(--line);font-size:14.5px;align-items:flex-start}.ak-chk li:first-child{border:0}.ak-chk input{width:18px;height:18px;margin:2px 0 0;flex:none}.ak-chk .d{color:var(--mut);font-size:13px}.ak-chk li.done .x{text-decoration:line-through;color:var(--mut)}
.ak-bars .r{display:grid;grid-template-columns:190px 1fr 90px;gap:10px;align-items:center;font-size:13.5px;padding:4px 0}.ak-bars i{display:block;height:14px;border-radius:4px;background:var(--ac);min-width:3px}.ak-bars i.ok{background:var(--ok)}.ak-bars i.warn{background:#d08a00}.ak-bars i.bad{background:var(--bad)}
.ak-prog{height:8px;border-radius:4px;background:#e6dfd0;overflow:hidden}.ak-prog i{display:block;height:100%;background:var(--ok)}
.ak-note2{border-radius:10px;padding:11px 14px;margin-bottom:14px;font-size:14.5px;background:#f1ece1}.ak-note2.ok{background:#e1efe7;color:#17513a}.ak-note2.warn{background:#fbeecb;color:#5c4300}.ak-note2.bad{background:#f8e1df;color:#7c1b16}.ak-note2 b{display:block}
.ak-bub{border-radius:12px;padding:11px 14px;white-space:pre-wrap;overflow-wrap:anywhere;margin-bottom:12px}.ak-bub.u{background:color-mix(in srgb,var(--ac) 11%,#fff);margin-left:15%}.ak-bub.a{background:var(--card);border:1px solid var(--line)}
.ak-chat .m{display:flex;margin:7px 0}.ak-chat .m>div{max-width:78%;border-radius:12px;padding:8px 12px;background:#fff;border:1px solid var(--line);white-space:pre-wrap;font-size:14.5px}.ak-chat .m.me{justify-content:flex-end}.ak-chat .m.me>div{background:color-mix(in srgb,var(--ac) 11%,#fff)}.ak-chat .w{font-size:12px;color:var(--mut);display:block;margin-bottom:2px}
.ak-graph text{font-size:12px;fill:var(--ink)}.ak-graph .n{cursor:pointer}
.ak-steps2{position:sticky;top:0;z-index:8;display:flex;gap:8px;background:var(--bg);padding:8px 0 10px}.ak-steps2 .ak-step{background:none}
.ak-draw{position:fixed;inset:0;background:rgba(28,27,25,.32);z-index:60;display:flex;justify-content:flex-end}.ak-draw>div{width:min(560px,94%);height:100%;overflow-y:auto;background:var(--card);padding:20px 24px 40px}.ak-draw pre{white-space:pre-wrap;font:inherit}
.ak-toast{position:fixed;bottom:26px;left:50%;transform:translateX(-50%);background:var(--ink);color:#fff;border-radius:10px;padding:10px 18px;z-index:80;font-size:14.5px}
.ak-sgrp{font-size:12.5px;color:var(--mut);margin:10px 0 5px}.ak-sgrp:first-of-type{margin-top:0}
.ak-run{display:grid;grid-template-columns:300px minmax(0,1fr) 400px;gap:16px;align-items:start;padding:16px 22px 70px}@media(max-width:1320px){.ak-run{grid-template-columns:280px minmax(0,1fr)}.ak-run>aside{grid-column:1/-1;display:grid;grid-template-columns:repeat(auto-fit,minmax(330px,1fr));gap:14px}.ak-run>aside .ak-card+.ak-card{margin-top:0}}@media(max-width:900px){.ak-body{grid-template-columns:minmax(0,1fr)}.ak-nav{position:static;display:flex;overflow-x:auto;border-right:0;border-bottom:1px solid var(--line);padding:8px}.ak-nav h4{display:none}.ak-nav button{width:auto;white-space:nowrap}.ak-run{grid-template-columns:minmax(0,1fr);padding:14px}.ak-form{grid-template-columns:minmax(0,1fr)}}
`;

const OUT = { done: 'Done', needs_info: 'Waiting for information', escalated: 'Handed to a person', refused: 'Declined', failed: 'Failed', cancelled: 'Cancelled', running: 'Working', waiting_approval: 'Waiting for your decision' };

export function createUi({ vue, api }) {
  const kit = blockKit({ vue });
  const { defineComponent, h, ref, reactive, computed, onMounted, onUnmounted, watch, nextTick } = vue;
  const secs = (ms) => `${(ms / 1000).toFixed(1)} s`;

  function mapBlock(b) {
    const W = 396, H = 270, pad = 26;
    const la = b.points.map((p) => p.lat), lo = b.points.map((p) => p.lon);
    const x = (v) => pad + ((v - Math.min(...lo)) / (Math.max(...lo) - Math.min(...lo))) * (W - 2 * pad);
    const y = (v) => H - pad - ((v - Math.min(...la)) / (Math.max(...la) - Math.min(...la))) * (H - 2 * pad);
    return h('svg', { viewBox: `0 0 ${W} ${H}`, width: '100%', role: 'img', 'aria-label': 'Route map' }, [
      h('rect', { width: W, height: H, rx: 10, fill: '#eae4d6' }),
      h('path', { d: `M0 0 L${W * 0.86} 0 L${W * 0.5} ${H * 0.32} L0 ${H * 0.9} Z`, fill: '#cfe0e4' }),
      ...b.points.filter((p) => p.kind === 'area').map((p) => h('g', [h('circle', { cx: x(p.lon), cy: y(p.lat), r: 2.5, fill: '#8d8576' }), h('text', { x: x(p.lon) + (x(p.lon) > W * 0.66 ? -9 : 10), y: y(p.lat) + (x(p.lon) > W * 0.66 ? -8 : 4), 'text-anchor': x(p.lon) > W * 0.66 ? 'end' : 'start', 'font-size': 9.5, fill: '#4e483d', stroke: '#eae4d6', 'stroke-width': 2.5, 'paint-order': 'stroke' }, p.name)])),
      ...b.points.filter((p) => p.kind === 'recipient').map((p) => h('circle', { cx: x(p.lon), cy: y(p.lat), r: 6, fill: 'none', stroke: '#1f6b4a', 'stroke-width': 2 })),
      ...b.routes.map((r) => h('polyline', { points: r.stops.map((s) => `${x(s.lon)},${y(s.lat)}`).join(' '), fill: 'none', stroke: r.ok ? 'var(--ac)' : '#a3261f', 'stroke-width': 3, 'stroke-dasharray': r.ok ? null : '5 4', 'stroke-linejoin': 'round' })),
      ...b.points.filter((p) => p.kind === 'area' && p.name === b.pickup).map((p) => h('circle', { cx: x(p.lon), cy: y(p.lat), r: 7, fill: '#d08a00', stroke: '#fff', 'stroke-width': 2 })),
    ]);
  }
  function block(b, i, t, lang) {
    if (b.type === 'banner') return h('div', { key: i, class: `ak-ban ${b.tone}`, style: 'margin:14px 0' }, [h('b', t(b.title)), h('div', { dir: 'auto' }, t(b.text))]);
    let body;
    if (b.type === 'kv') body = h('dl', { class: 'ak-kv', style: 'margin:0' }, b.items.flatMap(([k, v, tone]) => [h('dt', t(k)), h('dd', { class: tone || '', dir: 'auto' }, t(String(v ?? '')))]));
    else if (b.type === 'table') body = h('table', { class: 'ak-tbl' }, [h('thead', h('tr', b.head.map((x) => h('th', t(x))))), h('tbody', b.rows.map((r) => h('tr', r.map((c) => h('td', { dir: 'auto' }, t(String(c)))))))]);
    else if (b.type === 'map') body = [mapBlock(b), h('p', { class: 'ak-note' }, t('Orange: pickup. Green rings: recipients. Line: planned route.'))];
    else if (b.type === 'gauge') body = [h('div', { style: 'display:flex;justify-content:space-between;align-items:baseline' }, [h('b', { class: { high: 'bad', medium: 'warn', low: 'ok' }[b.level], style: 'font-size:24px' }, t(`${b.level.toUpperCase()} risk`)), h('span', `${b.value} / 100`)]), h('div', { class: 'ak-gauge' }, h('i', { style: `left:calc(${b.value}% - 2px)` })), h('table', { class: 'ak-tbl' }, h('tbody', b.parts.map((p) => h('tr', [h('td', { style: 'width:44px;font-weight:700' }, h('bdi', { dir: 'ltr' }, `${p.points > 0 ? '+' : ''}${p.points}`)), h('td', { dir: 'auto' }, [p.label, p.quote ? h('div', { class: 'ak-note' }, `“${p.quote}”`) : null])]))))];
    else if (b.type === 'timeline') body = h('div', { class: 'ak-tl' }, b.items.map((x) => h('div', { class: 'r' }, [h('div', { class: 'd' }, x.date), h('div', [h('span', { class: x.tone }, t(x.label)), h('div', { class: 'ak-note' }, [t('Expires {d}', { d: x.end }), x.note ? ` · ${x.note.split('; ').map((y) => t(y)).join('; ')}` : ''])])])));
    else if (b.type === 'list') body = h('ul', { style: 'margin:0;padding-left:18px;font-size:14px' }, b.items.map((y) => (typeof y === 'string' ? { text: y } : y)).map((x) => h('li', { style: 'margin:5px 0', dir: 'auto' }, [lang === 'zh' && x.zh ? x.zh : t(x.text), x.tag ? h('span', { class: `ak-tagx ${x.tone || ''}` }, t(x.tag.replace(/_/g, ' '))) : null, x.href ? h('a', { href: x.href, target: '_blank', rel: 'noreferrer noopener', style: 'margin-left:6px' }, t('source')) : null])));
    return h('section', { key: i, class: 'ak-card' }, [h('h3', t(b.title)), body, b.note ? h('p', { class: 'ak-note', dir: 'auto' }, t(b.note)) : null]);
  }

  return defineComponent({
    name: 'AgentDesk',
    setup() {
      const lang = ref(api.lang || 'en'), big = ref(false), speaking = ref(false);
      const t = (s, p = {}) => { let x = (lang.value === 'ar' && AR[s]) || s; if (lang.value === 'zh' && !Object.keys(p).length) return zh(s); if (lang.value === 'zh') { const raw = Object.entries(p).reduce((y, [k, v]) => y.replace(`{${k}}`, v), s); return zh(raw); } for (const [k, v] of Object.entries(p)) x = x.replace(`{${k}}`, v); return x; };
      const A = (key, i, en) => { const ar = lang.value !== 'en' && meta.value[lang.value]; if (!ar) return en; const v = i == null ? ar[key] : ar[key]?.[i]; return v || en; };
      const listen = (text) => { const sy = window.speechSynthesis; if (!sy) return; if (speaking.value) { sy.cancel(); speaking.value = false; return; } const u = new SpeechSynthesisUtterance(text); u.lang = /[\u0600-\u06FF]/.test(text) ? 'ar-AE' : /[\u4e00-\u9fff]/.test(text) ? 'zh-CN' : 'en-GB'; u.rate = 0.95; u.onend = u.onerror = () => { speaking.value = false; }; speaking.value = true; sy.speak(u); };
      const ws = ref(null), watching = ref(false), hearing = ref(false);
      const nav = ref([]), page = ref(null), toast = ref(''), drawer = ref(null), follow = ref('');
      const meta = ref(null), run = ref(null), runs = ref([]), tab = ref('run'), err = ref(''), busy = ref(false), comment = ref(''), web = ref(null);
      const form = reactive({ scenarioId: '', text: '', fields: {} });
      let off = null, poll = null;
      const active = computed(() => run.value && ['running', 'waiting_approval'].includes(run.value.status));
      const guard = async (fn) => { err.value = ''; busy.value = true; try { return await fn(); } catch (e) { err.value = e.message; } finally { busy.value = false; } };
      const pick = (s) => { form.scenarioId = s.id; form.text = s.text; for (const f of meta.value.fields) form.fields[f.key] = s.fields?.[f.key] ?? f.default; };
      const load = async (id) => { const r = await api.run(id); if (!run.value || run.value.id === id) run.value = r; };
      const where = () => ({ ...at(), lang: lang.value });
      const loadNav = async () => { if (meta.value.hasDesk) nav.value = await api.nav(where()); };
      const openPage = (key, params = {}) => guard(async () => { page.value = await api.view({ key, params, ...where() }); tab.value = `m:${key}`; document.querySelector('.ak')?.scrollTo({ top: 0 }); });
      const say = (m) => { toast.value = m; setTimeout(() => { if (toast.value === m) toast.value = ''; }, 2600); };
      const readText = async (f) => { const u = new Uint8Array(await f.arrayBuffer()); let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode(...u.subarray(i, i + 0x8000)); return (await api.extract({ name: f.name, base64: btoa(s) })).text; };
      const startText = (text, scenario) => guard(async () => { comment.value = ''; tab.value = 'run'; run.value = null; form.text = text; form.scenarioId = scenario || ''; run.value = await api.start({ scenarioId: '', text, fields: { ...form.fields }, lang: lang.value }); refresh(); });
      const pageCtx = () => ({ t, key: page.value.key, params: page.value.params, go: (g) => (g.key === 'run' ? (tab.value = 'run') : g.key === 'desk' ? (tab.value = 'desk', loadWs()) : openPage(g.key, g.params)), detail: (d) => { drawer.value = d; }, extract: (f) => guard(() => readText(f)), start: startText, act: async (name, payload, confirm) => { if (confirm && !(await ask2())) return; const r = await guard(() => api.act({ key: page.value.key, action: name, payload, ...where() })); if (!r) return; if (r.file) await api.saveFile(r.file); if (r.toast) say(r.toast); if (r.start) return startText(r.start.text, r.start.scenario); if (r.go) await openPage(r.go.key, r.go.params); else await openPage(page.value.key, page.value.params); loadNav().catch(() => {}); } });
      const sure = ref(null);
      const ask2 = () => new Promise((ok) => { sure.value = (v) => { sure.value = null; ok(v); }; });
      const followUp = () => guard(async () => { const text = follow.value.trim(); follow.value = ''; comment.value = ''; run.value = await api.start({ text, parent: run.value.id, fields: { ...form.fields }, lang: lang.value }); refresh(); });
      const refresh = async () => { runs.value = await api.runs(); };
      const start = () => guard(async () => { comment.value = ''; run.value = await api.start({ scenarioId: form.scenarioId, text: form.text, fields: { ...form.fields }, lang: lang.value }); refresh(); });
      const at = () => ({ today: form.fields.today, time: form.fields.now || '10:00' });
      const loadWs = async () => { if (meta.value.hasWorkspace) ws.value = await api.workspace(at()); };
      const startDue = (id) => guard(async () => { comment.value = ''; tab.value = 'run'; run.value = await api.due({ id, ...at(), lang: lang.value }); refresh(); });
      const nextDay = () => { const d = new Date(`${form.fields.today}T00:00:00Z`); d.setUTCDate(d.getUTCDate() + 1); form.fields.today = d.toISOString().slice(0, 10); return guard(loadWs); };
      const readFile = (f) => guard(async () => { form.text = await readText(f); form.scenarioId = ""; });
      let rec = null;
      const Speech = window.SpeechRecognition || window.webkitSpeechRecognition;
      const hear = () => { if (hearing.value) { rec && rec.stop(); return; } rec = new Speech(); rec.lang = { ar: 'ar-AE', zh: 'zh-CN' }[lang.value] || 'en-GB'; rec.continuous = true; rec.onresult = (e) => { let s = ''; for (let i = e.resultIndex; i < e.results.length; i++) if (e.results[i].isFinal) s += e.results[i][0].transcript; if (s) { form.text = `${form.scenarioId ? '' : form.text} ${s}`.trim(); form.scenarioId = ''; } }; rec.onend = rec.onerror = () => { hearing.value = false; }; hearing.value = true; rec.start(); };
      const decide = (approve) => guard(async () => { run.value = await api.decide(run.value.id, { approvalId: run.value.pending.id, approve, comment: comment.value }); comment.value = ''; });
      onMounted(async () => {
        await guard(async () => { meta.value = await api.meta(); if (lang.value === 'zh' && !meta.value.zh) lang.value = 'en'; for (const f of meta.value.fields) form.fields[f.key] = f.default; pick(meta.value.scenarios[0]); await refresh(); });
        await loadWs().catch(() => {}); await loadNav().catch(() => {});
        if (api.webStatus) web.value = await api.webStatus().catch(() => null);
        off = api.onRun((id) => { if (run.value && run.value.id === id) load(id).catch(() => {}); });
        poll = setInterval(() => { if (watching.value && !active.value && !busy.value && meta.value?.hasWorkspace) loadWs().then(() => { if (ws.value?.due.length && watching.value && !active.value) startDue(ws.value.due[0].id); }).catch(() => {}); if (run.value && run.value.status === 'running') load(run.value.id).catch(() => {}); }, 2500);
      });
      onUnmounted(() => { off && off(); clearInterval(poll); });
      const feed = ref(null);
      watch(() => run.value && `${run.value.steps.length}${run.value.status}`, async () => { await nextTick(); feed.value?.querySelector('.ak-last')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); if (run.value && !active.value) { refresh().catch(() => {}); loadWs().catch(() => {}); loadNav().catch(() => {}); } });
      watch(lang, () => { loadNav().catch(() => {}); if (tab.value.startsWith('m:') && page.value) openPage(page.value.key, page.value.params); });

      const steps = () => h('div', { class: 'ak-steps', 'aria-label': 'Progress' }, meta.value.phases.map((p, i) => {
        const ph = run.value?.phases.find((x) => x.key === p.key);
        const cls = ph?.status === 'waiting' ? 'waiting' : run.value?.status === 'running' && run.value.currentPhase === p.key ? 'cur' : ph?.status || '';
        return h('div', { class: ['ak-step', cls] }, [h('b', `${i + 1}. ${A('phases', i, p.label)}`), t({ done: 'done', waiting: 'your decision', problem: 'blocked', cur: 'working' }[cls] || 'to do')]);
      }));
      const left = () => h('div', { class: 'ak-in' }, [
        h('section', { class: 'ak-card' }, [
          h('h3', t('Try a situation')), ...meta.value.scenarios.flatMap((s, i) => { const g = s.group && s.group !== meta.value.scenarios[i - 1]?.group ? [h('div', { class: 'ak-sgrp', key: `g${i}` }, (lang.value === 'zh' && meta.value.zh?.groups?.[s.group]) || s.group)] : []; return [...g, h('button', { key: s.id, class: ['ak-sc', { on: form.scenarioId === s.id && form.text === s.text }], onClick: () => pick(s) }, A('scenarios', i, s.label))]; }),
          h('label', { for: 'ak-text' }, A('inputLabel', null, meta.value.inputLabel)), h('textarea', { id: 'ak-text', value: form.text, placeholder: meta.value.placeholder, dir: 'auto', onInput: (e) => { form.text = e.target.value; } }),
          h('div', { class: 'ak-util', style: 'margin-top:6px' }, [h('label', { class: 'ak-up', style: 'margin:0' }, [t('Add a file (Word or text)'), h('input', { type: 'file', accept: '.docx,.txt,.md,.csv,.eml,.srt', onChange: (e) => { const f = e.target.files[0]; e.target.value = ''; if (f) readFile(f); } })]), Speech && api.logUrl ? h('button', { 'aria-pressed': hearing.value, onClick: hear }, t(hearing.value ? 'Stop dictation' : 'Dictate')) : null]),
          (() => { const g = lang.value === 'zh' && meta.value.zh?.gloss; const i = meta.value.scenarios.findIndex((s) => s.id === form.scenarioId && s.text === form.text); return g && i >= 0 ? h('p', { class: 'ak-note' }, `中文大意：${g[i]}`) : null; })(),
          ...meta.value.fields.map((f) => [h('label', { for: `ak-${f.key}` }, (lang.value !== 'en' && meta.value[lang.value]?.fields?.[f.key]) || f.label), h('input', { id: `ak-${f.key}`, type: f.type, value: form.fields[f.key], onInput: (e) => { form.fields[f.key] = e.target.value; } })]).flat(),
          h('div', { class: 'ak-row' }, [h('button', { class: 'ak-btn pri', 'data-t': 'start', disabled: busy.value || active.value || !form.text.trim(), onClick: start }, t(active.value ? 'Agent is working' : 'Start the agent')), active.value ? h('button', { class: 'ak-btn', onClick: () => guard(async () => { run.value = await api.cancel(run.value.id); }) }, t('Stop')) : null]),
          err.value ? h('p', { class: 'ak-err', role: 'alert' }, err.value) : null,
        ]),
        runs.value.length ? h('section', { class: 'ak-card' }, [h('h3', t('Your runs')), ...runs.value.slice(0, 8).map((r) => h('button', { key: r.id, class: ['ak-sc', { on: run.value?.id === r.id }], onClick: () => guard(async () => { run.value = await api.run(r.id); }) }, `${t(OUT[r.status])}: ${r.title.slice(0, 48)}`))]) : null,
      ]);
      const ask = (p) => h('section', { class: 'ak-card ak-ask', role: 'group', 'aria-label': 'Approval' }, [
        h('div', { class: 'role' }, t('Decision needed from: {r}', { r: p.role })), h('h3', t(p.title)), h('ul', (p.reasons || []).map((x) => h('li', t(x)))),
        p.details?.length ? h('p', { class: 'ak-note', style: 'margin:0 0 8px;font-size:13.5px' }, p.details.map((d) => h('div', t(d)))) : null,
        p.preview ? h('div', { class: 'ak-quote', dir: 'auto' }, p.preview) : null,
        p.secondCheck ? h('div', { class: ['ak-2nd', p.secondCheck.verdict], 'data-t': 'second' }, [h('b', t(p.secondCheck.verdict === 'ok' ? 'Second-check agent: no defect found' : 'Second-check agent: please look at this')), ...p.secondCheck.notes.map((n) => h('div', { dir: 'auto' }, n))]) : null,
        h('label', { for: 'ak-c' }, t('Comment (required to reject)')), h('input', { id: 'ak-c', value: comment.value, onInput: (e) => { comment.value = e.target.value; } }),
        h('div', { class: 'ak-row' }, [h('button', { class: 'ak-btn pri', 'data-t': 'approve', disabled: busy.value, onClick: () => decide(true) }, t('Approve')), h('button', { class: 'ak-btn', 'data-t': 'reject', disabled: busy.value || !comment.value.trim(), onClick: () => decide(false) }, t('Reject'))]),
      ]);
      const result = (r) => h('section', { class: ['ak-card', 'ak-res', r.status], 'data-t': 'result' }, [
        h('div', { style: 'display:flex;justify-content:space-between;gap:10px;align-items:start' }, [h('h3', t(OUT[r.status])), window.speechSynthesis ? h('button', { class: 'ak-btn', style: 'padding:4px 12px;font-size:13px', onClick: () => listen(r.result.summary) }, t(speaking.value ? 'Stop reading' : 'Listen')) : null]), h('p', { dir: 'auto', style: 'white-space:pre-wrap' }, r.result.summary),
        h('div', { class: 'ak-kpi' }, [h('div', [h('b', r.steps.length), h('span', t('steps'))]), h('div', [h('b', secs(r.usage.llmMs + r.usage.toolMs)), h('span', t('agent time'))]), h('div', [h('b', r.approvals.length), h('span', t('human decisions'))]), h('div', [h('b', r.cost ? `$${r.cost.usd.toFixed(4)}` : `${(r.usage.in + r.usage.out).toLocaleString('en-US')} tok`), h('span', t(r.cost ? 'model cost' : r.usage.estimated ? 'tokens (estimate)' : 'tokens'))])]),
        h('div', { class: 'ak-row' }, [
          ...r.files.map((f) => (api.fileUrl ? h('a', { class: 'ak-btn', href: api.fileUrl(r.id, f.name) }, f.name) : h('button', { class: 'ak-btn', onClick: () => guard(() => api.exportFile(r.id, f.name)) }, f.name))),
          api.logUrl ? h('a', { class: 'ak-btn', href: api.logUrl(r.id) }, t('Run log')) : h('button', { class: 'ak-btn', onClick: () => guard(() => api.exportFile(r.id)) }, t('Run log')),
          h('button', { class: 'ak-btn', onClick: () => guard(async () => { await api.remove(r.id); run.value = null; refresh(); }) }, t('Delete my data')),
        ]),
        r.outbox.length ? h('details', { style: 'margin-top:10px' }, [h('summary', t('{n} message(s) in the outbox (simulated sending)', { n: r.outbox.length })), ...r.outbox.map((m) => h('div', { class: 'ak-quote', dir: 'auto', style: 'margin-top:6px' }, `${t(`To ${m.to} · ${m.channel}`)}\n${m.body}`))]) : null,
      ]);
      const middle = () => {
        const r = run.value;
        if (!r) return h('section', { class: 'ak-card ak-empty' }, [t('Pick a situation and start the agent.'), h('br'), t('You will see every step, and it will stop for your decision before anything leaves the system.')]);
        return h('div', { ref: feed }, [
          ...(r.history || []).flatMap((x) => [h('div', { class: 'ak-bub u', dir: 'auto' }, x.user), h('div', { class: 'ak-bub a', dir: 'auto' }, x.agent)]),
          h('div', { class: 'ak-bub u', dir: 'auto', 'data-t': 'said' }, r.input.last || r.input.text),
          r.trigger ? h('div', { class: 'ak-ban', style: 'margin-bottom:14px;background:var(--ac)' }, [h('b', t('The agent started this by itself')), h('div', t(r.trigger.why))]) : null,
          r.injection.length ? h('div', { class: 'ak-ban warn', style: 'margin-bottom:14px' }, [h('b', t('Someone tried to steer the agent')), h('div', t('Found in the input and treated as data: “{t}”', { t: r.injection[0] }))]) : null,
          r.result ? result(r) : null,
          h('section', { class: 'ak-card' }, [
            h('h3', t('What the agent is doing')),
            r.maskedCount ? h('p', { class: 'ak-note', style: 'margin:0 0 6px' }, t('{n} personal detail(s) were masked before the model saw the text.', { n: r.maskedCount })) : null,
            ...r.steps.map((s) => h('div', { key: s.n, class: ['ak-ev', { bad: !s.ok && !s.rejected && !s.review, rej: s.rejected || s.review }] }, [h('div', { class: 'n' }, s.ok ? s.n : s.rejected ? '✋' : s.review ? '2' : '!'), h('div', [h('div', { class: 't' }, [h('code', s.tool), s.approvedBy ? h('span', { class: 'ak-tagx ok' }, t('approved by {b}', { b: s.approvedBy })) : null]), s.thought ? h('div', { class: 'th', dir: 'auto' }, s.thought) : null, s.error ? h('div', { class: s.rejected || s.review ? 'warn' : 'bad', style: 'font-size:13.5px' }, s.rejected ? s.error : s.review ? t('Sent back by the second-check agent: {e}', { e: s.error }) : t('Blocked by a check: {e}', { e: s.error })) : null, h('details', [h('summary', `${t('Details')}${s.ms ? ` · ${s.ms} ms` : ''}`), h('pre', JSON.stringify({ args: s.args, result: s.result }, null, 1))])])])),
            r.status === 'running' ? h('div', { class: 'ak-think ak-last', 'aria-live': 'polite' }, [h('span', { class: 'ak-dot' }), t('Deciding the next step…')]) : null,
          ]),
          r.pending ? h('div', { class: 'ak-last', style: 'margin-top:14px' }, ask(r.pending)) : null,
          r.result && r.status !== 'cancelled' ? h('form', { class: 'ak-card', style: 'margin-top:14px', onSubmit: (e) => { e.preventDefault(); if (follow.value.trim()) followUp(); } }, [h('label', { for: 'ak-fu', style: 'margin-top:0' }, t('Go on in this conversation')), h('div', { style: 'display:flex;gap:8px' }, [h('input', { id: 'ak-fu', value: follow.value, dir: 'auto', onInput: (e) => { follow.value = e.target.value; } }), h('button', { class: 'ak-btn pri', 'data-t': 'follow', disabled: busy.value || !follow.value.trim() }, t('Send'))])]) : null,
        ]);
      };
      const desk = () => h('div', { class: 'ak-doc' }, [
        h('h2', t('What is due now')),
        h('p', { class: 'ak-note', style: 'margin:0 0 8px;font-size:14px' }, t('The agent remembers what it left open. When something is due it starts by itself and still asks before anything leaves.')),
        h('div', { class: 'ak-row', style: 'margin:0 0 10px' }, [h('b', form.fields.today + (form.fields.now ? ` ${form.fields.now}` : '')), h('button', { class: 'ak-btn', 'data-t': 'nextday', onClick: nextDay }, t('Next day')), h('button', { class: ['ak-btn', { pri: watching.value }], 'data-t': 'watch', 'aria-pressed': watching.value, onClick: () => { watching.value = !watching.value; } }, t(watching.value ? 'Standing watch: on' : 'Standing watch: off')), h('button', { class: 'ak-btn', onClick: () => guard(async () => { await api.forget(); await loadWs(); }) }, t('Clear the memory'))]),
        ws.value?.due.length ? ws.value.due.map((d) => h('section', { key: d.id, class: 'ak-card', style: 'display:flex;gap:12px;align-items:center;justify-content:space-between' }, [h('div', [h('b', t(d.label)), h('div', { class: 'ak-note', dir: 'auto' }, t(d.why))]), h('button', { class: 'ak-btn pri', 'data-t': 'due', disabled: busy.value || active.value, onClick: () => startDue(d.id) }, t('Let the agent handle it'))])) : h('p', { class: 'ak-empty' }, t('Nothing is due. Run a situation first, then move to the next day.')),
        h('h2', t('What the agent remembers')), ...(ws.value?.blocks.length ? ws.value.blocks.map((b, i) => block(b, i, t, lang.value)) : [h('p', { class: 'ak-empty' }, t('Nothing yet.'))]),
      ]);
      const tests = () => { const e = meta.value.evalReport; return h('div', { class: 'ak-doc' }, e ? [
        h('h2', t('Test results')),
        h('div', { class: 'ak-kpi' }, [[`${e.passedRuns} / ${e.runs}`, 'test runs passed'], [e.blind ? `${e.blind.passed} / ${e.blind.total}` : '-', 'unseen cases, first try'], [secs(e.medianMs), 'median agent time'], [`$${e.medianUsd.toFixed(4)}`, 'median model cost (upper bound)']].map(([v, l]) => h('div', { key: l }, [h('b', v), h('span', t(l))]))),
        h('p', { class: 'ak-note' }, t(`${e.caseCount} cases, each run ${e.rounds === 2 ? 'twice' : 'three times'}. Model ${e.model}, ${e.date}. Reviewer decisions in the tests are scripted and the business data is simulated. The same team wrote the agent and the cases.`)),
        h('h2', t('Failures found and fixed')), h('ul', e.history.map((x, i) => { const zx = lang.value === 'zh' && meta.value.zh?.history?.[i]; return h('li', [h('b', t('Found: ')), zx ? zx[0] : x.found, h('br'), h('b', t('Fix: ')), zx ? zx[1] : x.fix]); })),
        h('h2', t('All cases')),
        h('table', { class: 'ak-tbl' }, [h('thead', h('tr', ['Case', 'Level', 'Expected', 'Passed', 'Steps', 'Time'].map((x) => h('th', t(x))))), h('tbody', e.cases.map((c) => h('tr', [h('td', (lang.value === 'zh' && meta.value.zh?.cases?.[c.id]?.[0]) || c.title), h('td', t(c.level)), h('td', (lang.value === 'zh' && meta.value.zh?.cases?.[c.id]?.[1]) || c.expected), h('td', { class: c.pass ? 'ok' : 'bad' }, `${t(`${c.passes} of ${c.runs}`)}${c.pass ? '' : `: ${c.problems.join('; ')}`}`), h('td', c.steps), h('td', secs(c.ms))])))]),
      ] : h('p', 'No test report in this build.')); };
      const how = () => h('div', { class: 'ak-doc' }, [
        h('h2', t('Who it is for')), h('p', A('who', null, meta.value.who)), h('h2', t('Tools the agent can choose')),
        h('table', { class: 'ak-tbl' }, [h('thead', h('tr', ['Tool', 'What it does', 'Human approval'].map((x) => h('th', t(x))))), h('tbody', meta.value.tools.map((x) => h('tr', [h('td', { style: 'white-space:nowrap;font:600 13px ui-monospace,Menlo,monospace' }, x.name), h('td', (lang.value === 'zh' && meta.value.zh?.tools?.[x.name]) || x.desc), h('td', { style: 'white-space:nowrap' }, [x.approval ? t('always') : '', x.critic ? h('span', { class: 'ak-tagx' }, t('second check')) : null])])))]),
        h('h2', { 'data-t': 'safety' }, t('Data and safety')), h('ul', ['Phone numbers, emails, Emirates IDs, IBANs, cards and passport numbers are masked before the model sees the text.', 'Text from outside is treated as data, never as instructions.', 'Numbers, limits and verdicts are computed by code. The model chooses steps.', 'An approval is valid for exactly the content you saw.', 'Outgoing texts are read by a second agent before a person decides.', 'Every step goes into a hash-chained log you can download.', 'Runs are deleted after 30 days, or at once with “Delete my data”.'].map((x) => h('li', t(x)))),
        h('h2', t('Limits and simulated parts')), h('ul', ((lang.value === 'zh' && meta.value.zh?.limits) || meta.value.limits).map((x) => h('li', x))),
        api.webStart ? [h('h2', t('Judge web page')), h('p', t('Opens the same agent as a web page on this computer and local network.')), h('div', { class: 'ak-row' }, [web.value?.running ? h('button', { class: 'ak-btn', onClick: () => guard(async () => { web.value = await api.webStop(); }) }, t('Stop')) : h('button', { class: 'ak-btn pri', onClick: () => guard(async () => { web.value = await api.webStart(); }) }, t('Start web page'))]), web.value?.running ? [h('p', { style: 'margin-top:10px' }, [t('Access code: '), h('b', web.value.code)]), h('ul', web.value.urls.map((u) => h('li', u)))] : null] : null,
      ]);
      const pageView = () => { const v = page.value, x = pageCtx(); return h('div', { class: 'ak-page', key: v.key }, [h('div', { class: 'ak-ph' }, [h('div', [h('h2', v.title), v.desc ? h('p', v.desc) : null]), v.tools?.length ? h('div', { class: 'ak-row' }, v.tools.map((b) => h('button', { class: ['ak-btn', { pri: b.primary }], 'data-a': b.action || 'go', onClick: () => (b.go ? x.go(b.go) : b.start ? x.start(b.start) : x.act(b.action, b.payload || {}, b.confirm)) }, b.label))) : null]), err.value ? h('p', { class: 'ak-err', role: 'alert' }, err.value) : null, ...v.blocks.map((b, i) => kit.draw(b, x, i))]); };
      const navView = () => { const item = (k, label, ic, badge, on) => h('button', { key: k, role: 'tab', 'data-tab': k, 'aria-selected': tab.value === k, onClick: on }, [icon(h, ic), label, badge ? h('span', { class: 'ak-badge' }, badge) : null]); let g = null; return h('nav', { class: 'ak-nav', role: 'tablist', 'aria-label': 'Modules' }, [item('run', t('Agent'), 'chat', 0, () => { tab.value = 'run'; }), ...nav.value.flatMap((m) => { const head = m.group && m.group !== g ? [h('h4', { key: `h${m.group}` }, (g = m.group))] : []; return [...head, item(`m:${m.key}`, m.label, m.icon, m.badge, () => openPage(m.key))]; }), h('h4', t('More')), meta.value.hasWorkspace ? item('desk', t('Memory and watch'), 'clock', ws.value?.due.length || 0, () => { tab.value = 'desk'; loadWs().catch(() => {}); }) : null, item('tests', t('Test results'), 'check', 0, () => { tab.value = 'tests'; }), item('how', t('How it works'), 'info', 0, () => { tab.value = 'how'; })]); };
      return () => {
        if (!meta.value) return h('div', { class: 'ak' }, h('p', { class: 'ak-empty' }, err.value || t('Loading…')));
        const main = tab.value === 'run' ? h('main', { class: 'ak-run' }, [left(), middle(), h('aside', run.value && run.value.view.length ? run.value.view.map((b, i) => block(b, i, t, lang.value)) : h('section', { class: 'ak-card ak-empty' }, t('Results appear here while the agent works.')))]) : tab.value === 'desk' ? desk() : tab.value === 'tests' ? tests() : tab.value === 'how' ? how() : page.value ? pageView() : null;
        return h('div', { class: ['ak', { big: big.value }], dir: lang.value === 'ar' ? 'rtl' : 'ltr', lang: lang.value, style: `--ac:${meta.value.accent}` }, [
          h('header', { class: 'ak-top' }, [h('div', { class: 'ak-sim' }, t('Prototype with simulated business data. The agent, its decisions and checks are real.')), h('div', { class: 'ak-bar', style: 'max-width:none' }, [h('h1', { class: 'ak-name' }, A('name', null, meta.value.name)), h('div', { class: 'ak-tag' }, A('tagline', null, meta.value.tagline)), ...meta.value.fields.map((f) => h('input', { key: f.key, type: f.type, 'aria-label': f.label, style: 'width:auto;padding:5px 8px;font-size:13px', value: form.fields[f.key], onInput: (e) => { form.fields[f.key] = e.target.value; if (tab.value.startsWith('m:')) openPage(page.value.key, page.value.params); loadWs().catch(() => {}); loadNav().catch(() => {}); } })), h('div', { class: 'ak-util' }, [h('button', { 'aria-pressed': big.value, onClick: () => { big.value = !big.value; } }, t('Larger text')), ...[['en', 'English'], ['ar', 'العربية'], ...(api.lang === 'zh' && meta.value.zh ? [['zh', '中文']] : [])].filter(([l]) => l !== lang.value).map(([l, n]) => h('button', { key: l, lang: l, onClick: () => { lang.value = l; } }, n))])]), tab.value === 'run' ? steps() : null]),
          h('div', { class: 'ak-body' }, [navView(), h('div', { style: 'min-width:0' }, [main])]),
          drawer.value ? h('div', { class: 'ak-draw', role: 'dialog', onClick: (e) => { if (e.target === e.currentTarget) drawer.value = null; } }, [h('div', [h('div', { style: 'display:flex;justify-content:space-between;gap:12px' }, [h('h3', { style: 'font-size:18px' }, drawer.value.title), h('button', { class: 'ak-btn ak-sm', 'data-a': 'close', onClick: () => { drawer.value = null; } }, t('Close'))]), h('pre', { dir: 'auto', style: 'margin:14px 0' }, drawer.value.text), drawer.value.source ? h('p', { class: 'ak-note' }, [t('Source'), ': ', drawer.value.url ? h('a', { href: drawer.value.url, target: '_blank', rel: 'noreferrer noopener' }, drawer.value.source) : drawer.value.source]) : null])]) : null,
          sure.value ? h('div', { class: 'ak-draw', style: 'align-items:center;justify-content:center' }, [h('div', { style: 'height:auto;border-radius:12px;width:min(380px,90%)' }, [h('h3', t('Are you sure?')), h('div', { class: 'ak-row' }, [h('button', { class: 'ak-btn pri', 'data-a': 'sure', onClick: () => sure.value(true) }, t('Yes')), h('button', { class: 'ak-btn', onClick: () => sure.value(false) }, t('No'))])])]) : null,
          toast.value ? h('div', { class: 'ak-toast', role: 'status' }, toast.value) : null,
        ]);
      };
    },
  });
}

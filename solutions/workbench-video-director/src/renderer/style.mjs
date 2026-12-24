/** 样式：颜色全部取宿主变量，跟随深浅色和品牌 */
export default `
.vd{flex:1;min-height:0;height:100%;width:100%;display:flex;flex-direction:column;overflow:hidden;font-size:14px;line-height:1.55;color:var(--color-text-primary,#111827);background:var(--color-bg-page,var(--color-bg,#f8fafc));--b:var(--color-border,#e5e7eb);--c:var(--color-bg-card,#fff);--m:var(--color-text-secondary,#6b7280);--a:var(--color-brand,#6366f1);--bad:var(--color-status-danger-fg,#dc2626);--warn:var(--color-status-warning-fg,#b45309);--ok:var(--color-status-success-fg,#15803d)}
.vd *{box-sizing:border-box}.vd h2,.vd h3,.vd p{margin:0}
.vd-top{flex-shrink:0;display:flex;align-items:center;gap:10px;padding:9px 16px;border-bottom:1px solid var(--b);background:var(--c)}
.vd-top>*{margin-bottom:0!important;margin-top:0!important}.vd-top strong{font-size:15px;white-space:nowrap}.vd-top .sp{flex:1}
.vd-back{width:28px;height:28px;border:1px solid var(--b);border-radius:8px;background:none;color:var(--m);cursor:pointer}
.vd-body{flex:1;min-height:0;display:flex}
.vd-nav{flex:0 0 204px;border-inline-end:1px solid var(--b);background:var(--c);padding:12px 10px;overflow-y:auto;display:flex;flex-direction:column;gap:2px}
.vd-nav button{display:grid;grid-template-columns:22px 1fr;gap:0 8px;text-align:start;border:0;background:none;border-radius:8px;padding:9px 10px;font:inherit;color:inherit;cursor:pointer}
.vd-nav button:hover{background:color-mix(in srgb,var(--a) 6%,transparent)}.vd-nav button.on{background:color-mix(in srgb,var(--a) 12%,transparent);color:var(--a);font-weight:600}
.vd-nav i{font-style:normal;width:20px;height:20px;border-radius:50%;border:1px solid currentColor;font-size:11.5px;display:grid;place-items:center;margin-top:1px}.vd-nav i.ok{background:var(--ok);border-color:var(--ok);color:#fff}
.vd-nav small{grid-column:2;font-weight:400;color:var(--m);font-size:12px}
.vd-main{flex:1;min-width:0;overflow-y:auto;padding:20px 24px 48px}.vd-wrap{max-width:1080px;margin:0 auto;display:flex;flex-direction:column;gap:16px}
.vd-head h2{font-size:18px}.vd-head p{color:var(--m);margin-top:2px}
.vd-card{border:1px solid var(--b);border-radius:12px;background:var(--c);padding:16px}.vd-card h3{font-size:14.5px;margin-bottom:8px}
.vd-row{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.vd-row.end{justify-content:flex-end}.vd-col{display:flex;flex-direction:column;gap:10px}
.vd-m{color:var(--m);font-size:12.5px}.vd-bad{color:var(--bad);font-size:12.5px}.vd-warn{color:var(--warn);font-size:12.5px}.vd-ok{color:var(--ok);font-size:12.5px}
.vd-btn{border:1px solid var(--b);border-radius:8px;background:var(--c);color:inherit;font:inherit;font-size:13px;padding:6px 12px;cursor:pointer;white-space:nowrap}
.vd-btn:hover:not(:disabled){border-color:var(--a);color:var(--a)}.vd-btn.pri{background:var(--a);border-color:var(--a);color:#fff}.vd-btn.pri:hover:not(:disabled){filter:brightness(1.08);color:#fff}
.vd-btn.sm{padding:3px 9px;font-size:12.5px}.vd-btn.no{border-color:var(--bad);color:var(--bad)}.vd-btn:disabled{opacity:.5;cursor:not-allowed}
.vd-link{border:0;background:none;color:var(--a);font:inherit;font-size:12.5px;cursor:pointer;padding:0;text-decoration:underline;text-underline-offset:3px}
.vd button:focus-visible,.vd input:focus-visible,.vd textarea:focus-visible,.vd select:focus-visible{outline:2px solid var(--a);outline-offset:1px}
.vd-f{display:flex;flex-direction:column;gap:4px;min-width:0}.vd-f>span{font-size:12.5px;color:var(--m)}
.vd-in{width:100%;border:1px solid var(--b);border-radius:8px;background:var(--c);color:inherit;font:inherit;padding:7px 10px}textarea.vd-in{resize:vertical;line-height:1.6}
.vd-grid{display:grid;gap:12px;grid-template-columns:repeat(auto-fill,minmax(228px,1fr))}
.vd-proj{border:1px solid var(--b);border-radius:12px;background:var(--c);overflow:hidden;display:flex;flex-direction:column}
.vd-proj .open{border:0;background:none;padding:0;font:inherit;color:inherit;text-align:start;cursor:pointer}.vd-proj .t{padding:10px 12px 4px}.vd-proj .t b{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.vd-pic{display:grid;place-items:center;background:color-mix(in srgb,var(--m) 14%,var(--c));color:var(--m);font-size:12.5px;overflow:hidden;position:relative}.vd-pic img,.vd-pic video{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;display:block;background:#000}
.vd-proj .vd-pic{aspect-ratio:16/9}
.vd-split{display:grid;grid-template-columns:264px minmax(0,1fr);gap:16px;align-items:start}
.vd-shots{display:flex;flex-direction:column;gap:6px;max-height:calc(100vh - 250px);overflow-y:auto;position:sticky;top:0;padding:2px}
.vd-shot{display:grid;grid-template-columns:72px 1fr;gap:9px;align-items:center;border:1px solid var(--b);border-radius:10px;background:var(--c);padding:6px;font:inherit;color:inherit;text-align:start;cursor:pointer}
.vd-shot.on{border-color:var(--a);box-shadow:0 0 0 1px var(--a)}.vd-shot .vd-pic{height:46px;border-radius:6px}.vd-shot b{display:block;font-weight:500;font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.vd-shot div{min-width:0}
.vd-big{border-radius:10px;height:min(38vh,360px)}.vd-takes{display:flex;gap:8px;overflow-x:auto;padding:3px}
.vd-take{flex:0 0 92px;border:1px solid var(--b);border-radius:8px;overflow:hidden;background:none;padding:0;color:inherit;font:inherit;cursor:pointer}.vd-take .vd-pic{height:54px}.vd-take span{display:block;font-size:11.5px;padding:2px 5px;color:var(--m);text-align:start;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.vd-take.on{border-color:var(--a);box-shadow:0 0 0 1px var(--a)}
.vd-two{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
.vd-chip{border:1px solid var(--b);border-radius:99px;background:none;color:inherit;font:inherit;font-size:12.5px;padding:3px 11px;cursor:pointer}.vd-chip.on{border-color:var(--a);color:var(--a);background:color-mix(in srgb,var(--a) 10%,transparent)}
.vd-note{border:1px solid var(--b);border-inline-start:3px solid var(--a);border-radius:8px;background:var(--c);padding:9px 12px;font-size:13px}.vd-note.warn{border-inline-start-color:var(--warn)}.vd-note.bad{border-inline-start-color:var(--bad)}
.vd-tl{display:flex;gap:3px;overflow-x:auto;padding:3px}.vd-tl button{flex:1 0 64px;min-width:0;border:1px solid var(--b);border-radius:7px;overflow:hidden;background:var(--c);color:inherit;font:inherit;padding:0;cursor:pointer;text-align:start}.vd-tl .vd-pic{height:58px}.vd-tl span{display:block;font-size:11.5px;padding:2px 6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.vd-bar{height:6px;border-radius:3px;background:var(--b);overflow:hidden}.vd-bar i{display:block;height:100%;background:var(--a);transition:width .3s}
.vd-tb{width:100%;border-collapse:collapse;font-size:13px}.vd-tb th{font-weight:500;color:var(--m);text-align:start}.vd-tb th,.vd-tb td{padding:9px 8px;border-bottom:1px solid var(--b);vertical-align:top}.vd-tb tr:last-child td{border-bottom:0}
.vd-spin{display:inline-block;width:12px;height:12px;border:2px solid currentColor;border-inline-end-color:transparent;border-radius:50%;animation:vd-s .9s linear infinite;vertical-align:-1px;margin-inline-end:6px}@keyframes vd-s{to{transform:rotate(360deg)}}
.vd-over{position:absolute;inset:0;display:grid;place-items:center;background:color-mix(in srgb,var(--c) 78%,transparent);color:var(--a);font-size:13px}
.vd-foot{display:flex;justify-content:space-between;gap:10px;align-items:center;border-top:1px solid var(--b);padding-top:14px}
.vd input[type=range]{accent-color:var(--a);width:130px}.vd audio{height:32px;max-width:100%}
@media (max-width:980px){.vd-nav{flex-basis:148px}.vd-split{grid-template-columns:1fr}.vd-shots{position:static;max-height:240px}.vd-two{grid-template-columns:1fr}}
@media (prefers-reduced-motion:reduce){.vd-spin{animation:none}}
`;

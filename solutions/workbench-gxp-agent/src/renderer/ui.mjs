/**
 * 界面小部件：按钮、卡片、表格、表单、文件选择、弹窗。只用宿主的 Vue（sdk.vue），不 import 'vue'。
 */
export const CSS = `
.gxp-root{--g-bg:var(--color-bg-primary,#f6f7f8);--g-card:var(--color-bg-card,#fff);--g-side:var(--color-bg-sidebar,#f1f2f4);--g-input:var(--color-bg-input,#f4f5f6);--g-hover:var(--color-bg-hover,#eceef0);--g-active:var(--color-bg-active,#e3e6ea);--g-line:var(--color-border-subtle,#ebedf0);--g-line2:var(--color-border,#dfe3e7);--g-text:var(--color-text-primary,#202329);--g-text2:var(--color-text-secondary,#555d68);--g-muted:var(--color-text-muted,#68717d);--g-brand:var(--color-brand,#675cf3);--g-brand2:var(--color-brand-hover,#574bdc);--g-brand-soft:var(--color-brand-subtle,rgba(103,92,243,.1));--g-ok:var(--color-status-success-fg,#059669);--g-ok-bg:var(--color-status-success-bg,#ecfdf5);--g-warn:var(--color-status-warning-fg,#d97706);--g-warn-bg:var(--color-status-warning-bg,#fffbeb);--g-bad:var(--color-status-danger-fg,#dc2626);--g-bad-bg:var(--color-status-danger-bg,#fef2f2);--g-info:var(--color-status-info-fg,#2563eb);--g-info-bg:var(--color-status-info-bg,#eff6ff);--g-r:var(--radius-md,10px);--g-r-lg:var(--radius-lg,14px);--g-shadow:var(--shadow-sm,0 1px 2px rgba(0,0,0,.04))}
.gxp-root{display:flex;height:100%;min-height:0;font-size:13.5px;line-height:1.55;color:var(--g-text);background:var(--g-bg)}
.gxp-root *{box-sizing:border-box}
/* 侧栏 */
.gxp-nav{width:212px;flex:none;display:flex;flex-direction:column;border-right:1px solid var(--g-line);background:var(--g-side);overflow-y:auto}
.gxp-brand{padding:16px 16px 12px;display:flex;gap:10px;align-items:center}
.gxp-logo{width:32px;height:32px;border-radius:9px;display:grid;place-items:center;background:var(--g-brand);color:#fff;font-weight:700;font-size:12px;letter-spacing:.5px;flex:none}
.gxp-brand h1{font-size:14.5px;margin:0;line-height:1.3;font-weight:700}
.gxp-brand .ver{font-size:11.5px;color:var(--g-muted)}
.gxp-demo-btn{margin:0 12px 6px;display:flex;align-items:center;justify-content:center;gap:6px;border:1px dashed color-mix(in srgb,var(--g-brand) 55%,transparent);background:var(--g-brand-soft);color:var(--g-brand);border-radius:9px;padding:7px 10px;font-size:13px;cursor:pointer;font-weight:600}
.gxp-demo-btn:hover{background:color-mix(in srgb,var(--g-brand) 18%,transparent)}
.gxp-navgrp{font-size:11px;color:var(--g-muted);letter-spacing:.06em;margin:12px 18px 4px;font-weight:600}
.gxp-nav button.item{display:flex;align-items:center;gap:9px;width:calc(100% - 16px);margin:1px 8px;border:none;background:none;text-align:left;padding:7px 10px;border-radius:8px;cursor:pointer;color:var(--g-text2);font-size:13.5px}
.gxp-nav button.item i{font-size:16px;opacity:.85;width:18px;text-align:center}
.gxp-nav button.item:hover{background:var(--g-hover);color:var(--g-text)}
.gxp-nav button.item.cur{background:var(--g-card);color:var(--g-brand);font-weight:600;box-shadow:var(--g-shadow),inset 2px 0 0 var(--g-brand)}
.gxp-nav .cnt{margin-left:auto;font-size:11px;background:var(--g-warn);color:#fff;border-radius:9px;padding:0 6px;font-weight:600;line-height:17px}
.gxp-op{margin-top:auto;padding:12px 16px;border-top:1px solid var(--g-line);font-size:12px;color:var(--g-muted);display:flex;align-items:center;gap:8px}
.gxp-op .av{width:26px;height:26px;border-radius:50%;background:var(--g-brand-soft);color:var(--g-brand);display:grid;place-items:center;font-weight:600;font-size:12px;flex:none}
.gxp-op b{display:block;color:var(--g-text);font-weight:550;font-size:12.5px}
.gxp-main{flex:1;min-width:0;overflow-y:auto;overscroll-behavior:contain}
/* 问候卡 */
.gxp-hello{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:16px;padding:16px 22px;border:1px solid var(--g-line2);border-radius:var(--radius-6,16px);background:linear-gradient(135deg,color-mix(in srgb,var(--g-brand) 6%,var(--g-card)) 0%,var(--g-card) 58%)}
.gxp-hello h2{margin:0 0 4px;font-size:22px;font-weight:800;letter-spacing:-.01em}
.gxp-hello p{margin:0;color:var(--g-text2);font-size:13px}
.gxp-hello b.bad{color:var(--g-bad)}.gxp-hello b.warn{color:var(--g-warn)}
.gxp-counts{display:grid;grid-template-columns:repeat(4,minmax(88px,1fr));gap:10px}
@media (max-width:900px){.gxp-hello{grid-template-columns:1fr}}
.gxp-count{display:grid;gap:2px;padding:9px 14px;border-radius:12px;border:1px solid color-mix(in srgb,var(--g-line2) 80%,transparent);background:color-mix(in srgb,var(--g-hover) 55%,var(--g-card));cursor:pointer;transition:border-color .15s}
.gxp-count:hover{border-color:color-mix(in srgb,var(--g-brand) 45%,var(--g-line2))}
.gxp-count strong{font-size:24px;font-weight:800;font-variant-numeric:tabular-nums;line-height:1.15}
.gxp-count small{color:var(--g-text2);font-size:11.5px;white-space:nowrap}
.gxp-count.zero strong{color:var(--g-muted);font-weight:700;opacity:.65}
.gxp-count.brand{background:color-mix(in srgb,var(--g-brand) 7%,var(--g-card));border-color:color-mix(in srgb,var(--g-brand) 22%,var(--g-line2))}.gxp-count.brand strong{color:var(--g-brand)}
.gxp-count.warn{background:color-mix(in srgb,var(--g-warn) 9%,var(--g-card));border-color:color-mix(in srgb,var(--g-warn) 28%,var(--g-line2))}.gxp-count.warn strong{color:var(--g-warn)}
.gxp-count.bad{background:color-mix(in srgb,var(--g-bad) 7%,var(--g-card));border-color:color-mix(in srgb,var(--g-bad) 28%,var(--g-line2))}.gxp-count.bad strong{color:var(--g-bad)}
.gxp-count.ok{background:color-mix(in srgb,var(--g-ok) 7%,var(--g-card));border-color:color-mix(in srgb,var(--g-ok) 24%,var(--g-line2))}.gxp-count.ok strong{color:var(--g-ok)}
.gxp-cols{display:grid;grid-template-columns:minmax(0,1.55fr) minmax(320px,1fr);gap:14px;align-items:start}
@media (max-width:1050px){.gxp-cols{grid-template-columns:1fr}}
.gxp-empty{margin:0;padding:14px;border-radius:12px;background:color-mix(in srgb,var(--g-hover) 65%,transparent);border:1px dashed color-mix(in srgb,var(--g-line2) 85%,transparent);color:var(--g-text2);font-size:12.5px;display:flex;align-items:center;gap:8px}
.gxp-ico{width:26px;height:26px;border-radius:8px;display:inline-grid;place-items:center;font-size:14px;flex:none;background:color-mix(in srgb,var(--g-brand) 12%,transparent);color:var(--g-brand)}
.gxp-ico.warn{background:color-mix(in srgb,var(--g-warn) 14%,transparent);color:var(--g-warn)}
.gxp-ico.ok{background:color-mix(in srgb,var(--g-ok) 13%,transparent);color:var(--g-ok)}
.gxp-ico.bad{background:color-mix(in srgb,var(--g-bad) 11%,transparent);color:var(--g-bad)}
/* 主区 */
.gxp-page{padding:22px 28px 72px}
.gxp-head{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:2px}
.gxp-head h2{margin:0;font-size:18px;font-weight:800;letter-spacing:-.01em}
.gxp-lead{margin:4px 0 14px;color:var(--g-muted);font-size:13px;line-height:1.7;max-width:900px}
.gxp-tabs{display:inline-flex;gap:2px;padding:3px;margin:6px 0 4px;background:var(--g-input);border-radius:10px;flex-wrap:wrap}
.gxp-tabs button{border:none;background:none;padding:6px 14px;font-size:13px;cursor:pointer;color:var(--g-text2);border-radius:8px}
.gxp-tabs button:hover{color:var(--g-text)}
.gxp-tabs button.cur{background:var(--g-card);color:var(--g-text);font-weight:600;box-shadow:var(--g-shadow)}
.gxp-card{border:1px solid var(--g-line2);border-radius:var(--g-r-lg);padding:16px 20px;margin-top:14px;background:var(--g-card);box-shadow:0 1px 2px color-mix(in srgb,var(--g-text) 4%,transparent);min-width:0}
.gxp-card .gxp-card{box-shadow:none;background:var(--g-bg)}
.gxp-card h3{margin:0 0 10px;font-size:15.5px;font-weight:800;letter-spacing:-.01em;display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.gxp-card h4{margin:14px 0 6px;font-size:13px;font-weight:600;color:var(--g-text2)}
.gxp-sub{margin:-2px 0 12px;color:var(--g-muted);font-size:12.5px;line-height:1.7}
/* 按钮 */
.gxp-btn{display:inline-flex;align-items:center;gap:5px;height:32px;padding:0 14px;border-radius:8px;border:1px solid var(--g-line2);background:var(--g-card);cursor:pointer;color:var(--g-text);font-size:13px;white-space:nowrap;transition:background .12s,border-color .12s}
.gxp-btn:hover:not(:disabled){background:var(--g-hover)}
.gxp-btn.pri{border-color:transparent;background:var(--g-brand);color:#fff;font-weight:550}
.gxp-btn.pri:hover:not(:disabled){background:var(--g-brand2)}
.gxp-btn.danger{color:var(--g-bad);border-color:color-mix(in srgb,var(--g-bad) 40%,transparent);background:transparent}
.gxp-btn.danger:hover:not(:disabled){background:var(--g-bad-bg)}
.gxp-btn.sm{height:26px;padding:0 10px;font-size:12px;border-radius:7px}
.gxp-btn:disabled{opacity:.45;cursor:not-allowed}
.gxp-row{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:8px 0}
/* 表单 */
.gxp-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:12px 16px;margin:4px 0 8px}
.gxp-field{display:flex;flex-direction:column;gap:5px;font-size:12.5px;color:var(--g-text2);min-width:0}
.gxp-field>span{font-weight:550;color:var(--g-text2)}
.gxp-field .req{color:var(--g-bad)}
.gxp-field small.gxp-note{font-size:11.5px}
.gxp-in{height:34px;border:1px solid transparent;border-radius:8px;padding:0 10px;font:inherit;font-size:13px;background:var(--g-input);color:var(--g-text);width:100%;outline:none;transition:border-color .12s,box-shadow .12s,background .12s}
textarea.gxp-in{height:auto;padding:8px 10px;resize:vertical;line-height:1.6}
select.gxp-in{padding-right:28px;cursor:pointer}
.gxp-in:hover{border-color:var(--g-line2)}
.gxp-in:focus{border-color:var(--g-brand);background:var(--g-card);box-shadow:0 0 0 3px var(--g-brand-soft)}
.gxp-in::placeholder{color:var(--g-muted);opacity:.75}
.gxp-root input[type=checkbox]{accent-color:var(--g-brand);width:15px;height:15px;cursor:pointer}
label.gxp-row{color:var(--g-text2)}
/* 表格 */
.gxp-tblwrap{border:1px solid var(--g-line);border-radius:var(--g-r);overflow:auto}
.gxp-tbl{width:100%;border-collapse:collapse;font-size:12.5px}
.gxp-tbl th,.gxp-tbl td{border-bottom:1px solid var(--g-line);padding:8px 10px;text-align:left;vertical-align:top}
.gxp-tbl tr:last-child td{border-bottom:none}
.gxp-tbl th{font-weight:550;color:var(--g-muted);background:var(--g-input);position:sticky;top:0;z-index:1;white-space:nowrap;font-size:12px}
.gxp-tbl td .gxp-in{height:30px}
.gxp-tbl tr.click{cursor:pointer}.gxp-tbl tr.click:hover td{background:var(--g-hover)}
/* 徽标 */
.gxp-badge{display:inline-flex;align-items:center;font-size:11.5px;padding:0 8px;border-radius:6px;white-space:nowrap;line-height:20px;background:var(--g-input);color:var(--g-text2);font-weight:500}
.gxp-badge.green{background:var(--g-ok-bg);color:var(--g-ok)}.gxp-badge.amber{background:var(--g-warn-bg);color:var(--g-warn)}
.gxp-badge.red{background:var(--g-bad-bg);color:var(--g-bad)}.gxp-badge.blue{background:var(--g-info-bg);color:var(--g-info)}
.gxp-badge.gray{background:var(--g-input);color:var(--g-muted)}.gxp-badge.ai{background:var(--g-brand-soft);color:var(--g-brand);font-weight:600}.gxp-badge.strike{text-decoration:line-through}
/* 指标 */
.gxp-kpis{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:10px}
.gxp-kpi{border:1px solid var(--g-line);border-radius:var(--g-r);padding:12px 14px;background:var(--g-card);cursor:pointer;transition:border-color .12s,transform .12s}
.gxp-kpi:hover{border-color:color-mix(in srgb,var(--g-brand) 45%,transparent)}
.gxp-kpi b{display:block;font-size:24px;font-weight:650;font-variant-numeric:tabular-nums;line-height:1.2}
.gxp-kpi span{font-size:12px;color:var(--g-muted)}
/* 提示条 */
.gxp-note{font-size:12px;color:var(--g-muted);line-height:1.65}
.gxp-warn,.gxp-err,.gxp-ok{font-size:12.5px;border-radius:9px;padding:8px 12px;margin:10px 0;line-height:1.65;border:1px solid transparent}
.gxp-warn{color:var(--g-warn);background:var(--g-warn-bg);border-color:color-mix(in srgb,var(--g-warn) 25%,transparent)}
.gxp-err{color:var(--g-bad);background:var(--g-bad-bg);border-color:color-mix(in srgb,var(--g-bad) 25%,transparent)}
.gxp-ok{color:var(--g-ok);background:var(--g-ok-bg);border-color:color-mix(in srgb,var(--g-ok) 25%,transparent)}
/* 文稿 */
.gxp-cite{display:inline-flex;font-size:11px;color:var(--g-info);background:var(--g-info-bg);border-radius:5px;padding:0 6px;margin:0 2px;cursor:help;vertical-align:1px;line-height:18px}
.gxp-cite.bad{color:var(--g-bad);background:var(--g-bad-bg);text-decoration:line-through}
.gxp-para{border-left:3px solid transparent;padding:6px 10px;margin:4px 0;border-radius:6px;line-height:1.8}
.gxp-para:hover{background:var(--g-input);border-left-color:var(--g-brand)}
.gxp-para .issue{font-size:11.5px;color:var(--g-warn);margin-top:2px}
.gxp-ph{background:var(--g-warn-bg);color:var(--g-warn);border-radius:4px;padding:0 3px}
.gxp-kv{display:grid;grid-template-columns:auto 1fr;gap:6px 14px;margin:6px 0 10px;font-size:13px;align-items:baseline}.gxp-kv>b{color:var(--g-muted);font-weight:500;white-space:nowrap}
.gxp-hash{font-size:11.5px;word-break:break-all;color:var(--g-text2)}
.gxp-clip{word-break:break-all}
.gxp-pre{white-space:pre-wrap;font-size:12.5px;line-height:1.65;background:var(--g-input);border-radius:9px;padding:10px 12px;max-height:340px;overflow:auto;margin:6px 0}
.gxp-del{color:var(--g-bad);text-decoration:line-through}.gxp-ins{color:var(--g-ok)}
/* 列表、选择 */
.gxp-list{max-height:220px;overflow:auto;border:1px solid var(--g-line);border-radius:9px;padding:4px 10px;background:var(--g-card)}
.gxp-list label{display:flex;gap:8px;align-items:flex-start;font-size:12.5px;padding:5px 0;cursor:pointer;border-bottom:1px dashed var(--g-line)}
.gxp-list label:last-child{border-bottom:none}
.gxp-root details>summary{cursor:pointer;list-style:none;padding:4px 0}
.gxp-root details>summary::before{content:'▸ ';color:var(--g-muted)}.gxp-root details[open]>summary::before{content:'▾ '}
.gxp-split{display:grid;grid-template-columns:270px minmax(0,1fr);gap:16px;align-items:start}
@media (max-width:1050px){.gxp-split{grid-template-columns:1fr}.gxp-nav{width:178px}}
.gxp-agent{border:1px solid var(--g-line);border-radius:10px;padding:8px 11px;margin-bottom:6px;cursor:pointer;background:var(--g-card);transition:border-color .12s}
.gxp-agent:hover{border-color:var(--g-line2)}
.gxp-agent.cur{border-color:var(--g-brand);box-shadow:0 0 0 3px var(--g-brand-soft)}
.gxp-agent b{font-size:13px;font-weight:600}.gxp-agent small{display:block;color:var(--g-muted);font-size:11.5px;margin-top:2px}
.gxp-grp{font-size:11.5px;color:var(--g-muted);margin:12px 2px 6px;font-weight:600;letter-spacing:.04em}
/* 弹窗 */
.gxp-mask{position:fixed;inset:0;background:color-mix(in srgb,var(--color-bg-overlay,rgba(0,0,0,.4)) 88%,#101326 12%);z-index:60;display:flex;align-items:center;justify-content:center;backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px)}
/* 遮罩不能用 --color-scrim：宿主里它是不透明底色（#0f172a），会把整页盖成一块深色；按宿主统一遮罩半透明 + 虚化，原页面隔着遮罩可见 */
.gxp-modal{background:var(--color-bg-elevated,var(--g-card));border:1px solid var(--g-line);border-radius:16px;padding:20px 22px;width:min(540px,92vw);max-height:86vh;overflow:auto;box-shadow:var(--shadow-xl,0 16px 40px rgba(0,0,0,.2))}
.gxp-modal h3{margin:0 0 10px;font-size:16px}
.gxp-checks{list-style:none;margin:0;padding:0;display:grid;gap:4px;font-size:13px}.gxp-checks li{display:flex;gap:6px;align-items:flex-start}.gxp-checks li.ok i{color:var(--color-success,#16a34a)}.gxp-checks li.no i{color:var(--color-warning,#d97706)}
.gxp-cmd-busy{font-size:12px;color:var(--color-primary,#6c5ce7);white-space:nowrap}
.gxp-jumpnote{display:flex;align-items:center;gap:8px;margin:-6px 0 14px;padding:8px 12px;border-radius:8px;background:color-mix(in srgb,var(--color-primary,#6c5ce7) 8%,transparent);font-size:13px;color:var(--color-text-secondary,#555)}
.gxp-jumpnote i{color:var(--color-primary,#6c5ce7)}.gxp-jumpnote b{color:var(--color-text,#222);margin-left:2px}.gxp-jumpnote small{margin-left:4px;opacity:.7}
.gxp-jumpnote span{flex:1}.gxp-jumpnote .x{border:0;background:none;cursor:pointer;font-size:16px;line-height:1;color:inherit;opacity:.6}.gxp-jumpnote .x:hover{opacity:1}
.gxp-cmd{position:relative;margin:0 0 16px;z-index:25}
.gxp-cmd-box{display:flex;align-items:center;gap:8px;background:var(--g-card);border:1px solid var(--g-line);border-radius:10px;padding:0 12px;box-shadow:var(--g-shadow)}
.gxp-cmd-box:focus-within{border-color:color-mix(in srgb,var(--g-brand) 60%,transparent);box-shadow:0 0 0 3px color-mix(in srgb,var(--g-brand) 14%,transparent)}
.gxp-cmd-box>i{color:var(--g-muted);font-size:16px}
.gxp-cmd-box input{flex:1;min-width:0;border:none;outline:none;background:transparent;color:var(--g-text);font:inherit;padding:10px 0}
.gxp-cmd-box input::placeholder{color:var(--g-muted)}
.gxp-cmd-box kbd{font:11px/1 inherit;color:var(--g-muted);border:1px solid var(--g-line);border-radius:5px;padding:3px 6px;white-space:nowrap}
.gxp-cmd-list{position:absolute;left:0;right:0;top:calc(100% + 6px);background:var(--color-bg-elevated,var(--g-card));border:1px solid var(--g-line);border-radius:12px;box-shadow:var(--shadow-xl,0 16px 40px rgba(0,0,0,.18));padding:6px;max-height:min(420px,60vh);overflow:auto}
.gxp-cmd-hint{font-size:11.5px;color:var(--g-muted);padding:4px 10px}
.gxp-cmd-item{display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:8px;cursor:pointer}
.gxp-cmd-item.cur{background:var(--g-hover)}
.gxp-cmd-item>i{font-size:16px;color:var(--g-brand);width:18px;text-align:center}
.gxp-cmd-item .tx{flex:1;min-width:0;display:flex;flex-direction:column}
.gxp-cmd-item .tx b{font-weight:550;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.gxp-cmd-item .tx span{font-size:12px;color:var(--g-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.gxp-cmd-item em{font-style:normal;font-size:11px;color:var(--g-muted);border:1px solid var(--g-line);border-radius:6px;padding:0 6px}
.gxp-spin{display:inline-block;width:12px;height:12px;border:2px solid currentColor;border-right-color:transparent;border-radius:50%;animation:gxp-spin .8s linear infinite;vertical-align:-2px}
@keyframes gxp-spin{to{transform:rotate(360deg)}}
/* 系统对接卡片 */
.gxp-sys{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:12px}
.gxp-sys__card{border:1px solid var(--g-line);border-radius:var(--g-r-lg);padding:12px 14px;background:var(--g-bg);display:flex;flex-direction:column;gap:6px}
.gxp-sys__card.on{background:var(--g-card);border-color:var(--g-line2)}
.gxp-sys__head{display:flex;align-items:center;gap:8px}.gxp-sys__head b{font-size:14.5px;flex:1}
.gxp-sys__card .gxp-note{margin:0}
.gxp-sys__conn{display:flex;align-items:center;gap:6px;padding:6px 8px;border-radius:8px;background:var(--g-input)}
/* 流程进度条 */
.gxp-steps{display:flex;gap:0;margin:6px 0 4px;padding:12px 14px;border:1px solid var(--g-line);border-radius:var(--g-r-lg);background:var(--g-card);overflow-x:auto}
.gxp-steps .st{flex:1;min-width:96px;display:flex;align-items:center;gap:8px;font-size:12.5px;color:var(--g-muted);position:relative;white-space:nowrap}
.gxp-steps .st:not(:last-child)::after{content:'';flex:1;height:2px;background:var(--g-line);margin:0 8px;border-radius:2px}
.gxp-steps .st.done:not(:last-child)::after{background:color-mix(in srgb,var(--g-ok) 60%,transparent)}
.gxp-steps .dot{width:22px;height:22px;border-radius:50%;display:inline-grid;place-items:center;font-size:11.5px;font-weight:700;background:var(--g-input);color:var(--g-muted);flex:none}
.gxp-steps .done{color:var(--g-ok)}.gxp-steps .done .dot{background:var(--g-ok-bg);color:var(--g-ok)}
.gxp-steps .cur{color:var(--g-brand);font-weight:700}.gxp-steps .cur .dot{background:var(--g-brand);color:#fff}
/* 演示模式 */
.gxp-demo{position:sticky;top:0;z-index:20;margin:-22px -28px 14px;padding:10px 28px;background:color-mix(in srgb,var(--g-card) 88%,var(--g-brand));border-bottom:1px solid color-mix(in srgb,var(--g-brand) 30%,transparent);backdrop-filter:blur(6px)}
.gxp-demo .bar{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.gxp-demo .tag{background:var(--g-brand);color:#fff;border-radius:6px;padding:0 8px;font-size:12px;font-weight:600;line-height:22px}
.gxp-demo .msg{flex:1;min-width:240px;font-size:13px;color:var(--g-text)}
.gxp-demo .prog{height:3px;background:var(--g-line);border-radius:2px;margin-top:8px;overflow:hidden}.gxp-demo .prog i{display:block;height:100%;background:var(--g-brand);transition:width .4s}
.gxp-demo-steps{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:4px 12px;margin-top:8px;font-size:12px;color:var(--g-muted)}
.gxp-demo-steps .done{color:var(--g-ok)}.gxp-demo-steps .cur{color:var(--g-brand);font-weight:600}.gxp-demo-steps .fail{color:var(--g-bad)}
.gxp-flash{animation:gxp-flash 1.6s ease}
@keyframes gxp-flash{0%{box-shadow:0 0 0 0 var(--g-brand-soft)}30%{box-shadow:0 0 0 6px var(--g-brand-soft)}100%{box-shadow:var(--g-shadow)}}
`;

/** 分区卡标题前的图标：按标题关键词挑（与会议智能管理的 mm-card__ico 同款） */
const ICONS = [
  [/待审核|待我|待办/, 'ri-time-line'], [/问答|回答|提问/, 'ri-question-answer-line'], [/上传|导入/, 'ri-upload-2-line'], [/冲突|不一致/, 'ri-git-merge-line'],
  [/审计|追溯|追踪/, 'ri-shield-check-line'], [/法规|条款|差距|标准/, 'ri-scales-3-line'], [/统计|趋势|因素|分析|数据/, 'ri-bar-chart-box-line'], [/翻译|英文|术语|双语/, 'ri-translate-2'],
  [/模板|格式/, 'ri-layout-4-line'], [/对接|连接器|数据集|系统/, 'ri-plug-2-line'], [/反馈|试用|指标|结论/, 'ri-feedback-line'], [/纪要|录音|转写|会议/, 'ri-mic-line'],
  [/校稿|校对|核对|审核|异常|参数|验收|确认/, 'ri-check-double-line'], [/签署|操作人|设置|策略|口径/, 'ri-settings-3-line'], [/部署|保密|边界/, 'ri-lock-2-line'], [/成本/, 'ri-money-cny-circle-line'],
  [/智能体|技能|起草|生成/, 'ri-robot-2-line'], [/记录|文件|知识库/, 'ri-file-list-3-line'],
];
const iconFor = (title) => (ICONS.find(([re]) => re.test(title)) || [null, 'ri-file-text-line'])[1];

export function makeUi(sdk, store) {
  const { h } = sdk.vue;
  const t = (s, p) => sdk.t(s, p);

  const btn = (label, onClick, o = {}) => h('button', { class: ['gxp-btn', o.pri && 'pri', o.danger && 'danger', o.sm && 'sm'], disabled: !!o.disabled || (o.busy && store.busy[o.busy]), title: o.title || undefined, onClick }, [o.busy && store.busy[o.busy] ? h('span', { class: 'gxp-spin' }) : null, label]);
  const card = (title, children, o = {}) => h('section', { class: 'gxp-card' }, [title ? h('h3', null, [typeof title === 'string' ? h('span', { class: ['gxp-ico', o.tone || ''] }, h('i', { class: o.icon || iconFor(title) })) : null, title, ...(o.extra ? [].concat(o.extra) : [])]) : null, o.sub ? h('p', { class: 'gxp-sub' }, o.sub) : null, ...[].concat(children).filter((x) => x != null && x !== false)]);
  const table = (head, rows, o = {}) =>
    h('div', { class: 'gxp-tblwrap', style: o.maxH ? `max-height:${o.maxH}px` : '' }, [
      h('table', { class: 'gxp-tbl' }, [
        h('thead', null, h('tr', null, head.map((x) => h('th', null, x)))),
        h('tbody', null, rows.length ? rows.map((r, i) => h('tr', { class: o.onRow ? 'click' : '', onClick: o.onRow ? () => o.onRow(i) : undefined }, r.map((c) => h('td', null, c)))) : [h('tr', null, h('td', { colspan: head.length, class: 'gxp-note' }, o.empty || t('暂无')))]),
      ]),
    ]);
  const badge = (text, tone = '') => h('span', { class: ['gxp-badge', tone] }, text);
  const field = (label, control, o = {}) => h('label', { class: 'gxp-field', style: o.wide ? 'grid-column:1/-1' : '' }, [h('span', null, [label, o.req ? h('b', { class: 'req' }, ' *') : null]), control, o.hint ? h('small', { class: 'gxp-note' }, o.hint) : null]);
  const input = (model, key, o = {}) =>
    h(o.rows ? 'textarea' : 'input', { class: 'gxp-in', value: model[key] ?? '', placeholder: o.ph || '', rows: o.rows || undefined, type: o.type || 'text', onInput: (e) => { model[key] = o.type === 'number' ? (e.target.value === '' ? '' : Number(e.target.value)) : e.target.value; } });
  const select = (model, key, options, o = {}) =>
    h('select', { class: 'gxp-in', value: model[key] ?? '', onChange: (e) => { model[key] = e.target.value; o.onChange && o.onChange(e.target.value); } }, options.map((x) => (typeof x === 'object' ? h('option', { value: x.value }, x.label) : h('option', { value: x }, x))));
  const check = (model, key, label) => h('label', { class: 'gxp-row', style: 'margin:2px 0;font-size:13px;cursor:pointer' }, [h('input', { type: 'checkbox', checked: !!model[key], onChange: (e) => { model[key] = e.target.checked; } }), label]);
  /** 多选列表：items=[{value,label,sub}]；model[key] 是数组 */
  const multi = (model, key, items, o = {}) =>
    h('div', { class: 'gxp-list', style: o.maxH ? `max-height:${o.maxH}px` : '' }, items.length ? items.map((it) => h('label', null, [h('input', { type: 'checkbox', checked: (model[key] || []).includes(it.value), onChange: (e) => { const s = new Set(model[key] || []); e.target.checked ? s.add(it.value) : s.delete(it.value); model[key] = [...s]; } }), h('span', null, [it.label, it.sub ? h('small', { class: 'gxp-note' }, ` ${it.sub}`) : null])])) : [h('div', { class: 'gxp-note', style: 'padding:6px 0' }, o.empty || t('暂无可选项'))]);

  function readFiles(files) {
    return Promise.all(
      [...files].map(
        (f) =>
          new Promise((resolve, reject) => {
            if (f.size > 200 * 1024 * 1024) return reject(new Error(t('文件超过 200MB：{p0}', { p0: f.name })));
            const r = new FileReader();
            r.onload = () => resolve({ name: f.name, base64: String(r.result).split(',')[1] || '', size: f.size });
            r.onerror = () => reject(new Error(t('读取文件失败')));
            r.readAsDataURL(f);
          }),
      ),
    );
  }
  /** 文件按钮：选中后读成 base64 交给 onFiles */
  const fileBtn = (label, onFiles, o = {}) =>
    h('label', { class: ['gxp-btn', o.pri && 'pri', o.sm && 'sm'] }, [
      label,
      h('input', {
        type: 'file',
        multiple: !!o.multiple,
        accept: o.accept || '.docx,.pdf,.txt,.md,.xlsx,.csv',
        style: 'display:none',
        onChange: async (e) => {
          const fs = [...e.target.files];
          e.target.value = '';
          if (!fs.length) return;
          try {
            onFiles(await readFiles(fs));
          } catch (err) {
            sdk.notify.error(err.message);
          }
        },
      }),
    ]);
  /** 已选文件小标签，可移除 */
  const chips = (list, onRemove) => h('div', { class: 'gxp-row' }, list.map((f, i) => h('span', { class: 'gxp-badge blue' }, [f.name, onRemove ? h('a', { style: 'cursor:pointer;margin-left:6px', onClick: () => onRemove(i) }, '×') : null])));
  /** 弹窗。宿主通知条 z-index 49 低于本遮罩（60），弹窗开着时操作失败的提示会被挡住：失败原因同时写进弹窗（store.modalErr，run 负责写入） */
  const clearErr = () => { store.modalErr = null; };
  const modal = (title, body, actions, onClose) => h('div', { class: 'gxp-mask', onVnodeMounted: clearErr, onVnodeUnmounted: clearErr, onClick: (e) => { if (e.target === e.currentTarget && onClose) onClose(); } }, h('div', { class: 'gxp-modal' }, [h('h3', null, title), ...[].concat(body), store.modalErr ? h('div', { class: 'gxp-err', role: 'alert' }, store.modalErr) : null, h('div', { class: 'gxp-row', style: 'justify-content:flex-end;margin-top:14px' }, actions)]));
  const tabs = (model, key, items) => h('div', { class: 'gxp-tabs' }, items.map(([v, label]) => h('button', { class: model[key] === v ? 'cur' : '', onClick: () => { model[key] = v; } }, label)));
  const head = (title, lead, extra = []) => [h('div', { class: 'gxp-head' }, [h('h2', null, title), ...extra]), lead ? h('p', { class: 'gxp-lead' }, lead) : null];
  const urs = (ids) => h('span', { class: 'gxp-row', style: 'margin:0;gap:4px' }, ids.map((x) => badge(x, 'gray')));

  const STATUS_TONE = { draft: 'gray', review: 'amber', approved: 'green', superseded: 'gray strike', void: 'gray strike' };
  const status = (r) => badge(r.statusLabel || { draft: t('草稿'), review: t('待审核'), approved: t('已批准'), superseded: t('已替代'), void: t('已作废') }[r.status], STATUS_TONE[r.status]);
  const time = (v) => (v ? new Date(v).toLocaleString('zh-CN', { hour12: false }) : '—');
  const LEVEL_TONE = { 高: 'red', 中: 'amber', 低: 'gray' };
  const level = (l) => badge(l, LEVEL_TONE[l] || 'gray');

  return { h, t, btn, card, table, badge, field, input, select, check, multi, fileBtn, readFiles, chips, modal, tabs, head, urs, status, time, level };
}

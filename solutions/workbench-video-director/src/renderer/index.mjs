/**
 * 视频导演台界面（ESM）。不 import 'vue'：用 sdk.vue。
 * 一个项目五步：故事 → 角色与场景 → 分镜画面 → 声音 → 成片。数据和任务都在主进程，这里只显示和下指令。
 */
import CSS from './style.mjs';
import { captionPng, cardPng, CARD_COLORS } from './draw.mjs';

const BACK_KEY = 'apps/desktop-shell/src/renderer/components/PageBackButton.vue';
const SIZE = { '16:9': [1920, 1080], '9:16': [1080, 1920], '1:1': [1080, 1080], '4:3': [1440, 1080], '3:4': [1080, 1440] };
const STEPS = ['story', 'refs', 'shots', 'sound', 'film'];
/** 离开工作台再回来，停在原来的项目和步骤 */
const last = { id: '', step: 'story', shot: '' };

export default function createSolution(sdk) {
  const { defineComponent, h, ref, reactive, computed, watch, onMounted, onBeforeUnmount, markRaw } = sdk.vue;
  const t = (s, p) => sdk.t(s, p);
  if (!document.getElementById('video-director-css')) {
    const el = document.createElement('style');
    el.id = 'video-director-css';
    el.textContent = CSS;
    document.head.append(el);
  }
  const hostBack = (() => { const m = globalThis.__TOTALCLAW_SDK__?.modules?.[BACK_KEY]; const c = m && (m.default || m); return c && typeof c === 'object' ? markRaw(c) : null; })();
  const media = (path) => (path ? `totalclaw-media://local/${encodeURIComponent(path)}` : '');
  const sec = (n) => { const s = Math.round((n || 0) * 10) / 10; return s >= 60 ? `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}` : t('{n} 秒', { n: s }); };
  const live = (j) => j.status === 'running' || j.status === 'queued';

  /** 输入框：先改本地，停下来 0.7 秒或离开时才保存；正在输入时不会被后台刷新冲掉 */
  const Field = defineComponent({
    name: 'VdField',
    props: { value: { type: [String, Number], default: '' }, label: { type: String, default: '' }, rows: { type: Number, default: 0 }, placeholder: { type: String, default: '' }, type: { type: String, default: 'text' }, min: Number, max: Number, step: Number, test: String },
    emits: ['save'],
    setup(props, { emit }) {
      const v = ref(props.value);
      let focus = false;
      let timer = 0;
      const flush = () => { clearTimeout(timer); timer = 0; if (String(v.value) !== String(props.value)) emit('save', v.value); };
      watch(() => props.value, (x) => { if (!focus || !timer) v.value = x; });
      onBeforeUnmount(flush);
      return () => h('label', { class: 'vd-f' }, [
        props.label ? h('span', null, props.label) : null,
        h(props.rows ? 'textarea' : 'input', {
          class: 'vd-in', value: v.value, placeholder: props.placeholder, 'data-test': props.test, 'aria-label': props.label || props.placeholder,
          ...(props.rows ? { rows: props.rows } : { type: props.type, min: props.min, max: props.max, step: props.step }),
          onFocus: () => { focus = true; },
          onInput: (e) => { v.value = e.target.value; clearTimeout(timer); timer = setTimeout(flush, 700); },
          onBlur: () => { focus = false; flush(); },
        }),
      ]);
    },
  });

  /** 删除、覆盖这类动作：第一下变成「确定…？」，4 秒内再点才执行 */
  const Sure = defineComponent({
    name: 'VdSure',
    props: { label: String, ask: String, disabled: Boolean, cls: { type: String, default: 'vd-btn sm' }, need: { type: Boolean, default: true } },
    emits: ['yes'],
    setup(props, { emit }) {
      const on = ref(false);
      let timer = 0;
      onBeforeUnmount(() => clearTimeout(timer));
      return () => h('button', {
        type: 'button', class: [props.cls, on.value ? 'no' : ''], disabled: props.disabled,
        onClick: () => { clearTimeout(timer); if (on.value || !props.need) { on.value = false; emit('yes'); } else { on.value = true; timer = setTimeout(() => { on.value = false; }, 4000); } },
      }, on.value ? props.ask : props.label);
    },
  });

  return defineComponent({
    name: 'VideoDirectorWorkbench',
    setup() {
      const meta = ref(null);
      const list = ref(null);
      const p = ref(null);
      const page = ref('home'); // home | project | models
      const step = ref(last.step);
      const shotId = ref(last.shot);
      const busy = reactive({});
      const form = reactive({ idea: '', ratio: '16:9', seconds: 30, style: '' });
      const ask = ref('');
      const mood = ref('');
      const batch = ref('');
      const card = reactive({ open: false, text: '', color: 0 });
      const off = [];

      const btn = (label, onClick, o = {}) => h('button', { type: 'button', class: ['vd-btn', o.pri ? 'pri' : '', o.sm ? 'sm' : ''], disabled: !!o.disabled, title: o.title, 'data-test': o.test, onClick }, o.spin ? [h('span', { class: 'vd-spin' }), label] : label);
      const link = (label, onClick) => h('button', { type: 'button', class: 'vd-link', onClick }, label);
      const kindOf = (k) => (meta.value ? meta.value.models.find((m) => m.kind === k) : null) || { usable: false, caps: {}, note: '', label: '', service: '' };

      /** 所有操作走这里：出错弹提示，返回里带项目就更新 */
      async function call(action, payload, key) {
        if (key) busy[key] = true;
        try {
          const r = await sdk.invoke(action, payload);
          const q = r && (r.project || (r.shots && r.timeline ? r : null));
          if (q && p.value && q.id === p.value.id) p.value = q;
          return r;
        } catch (e) {
          sdk.notify.warn((e && e.message) || String(e));
          return null;
        } finally { if (key) busy[key] = false; }
      }
      const act = (action, extra, key) => call(action, { id: p.value.id, ...extra }, key);
      const patch = (x) => act('project.patch', { patch: x });
      const patchShot = (s, x) => act('shot.patch', { shotId: s.id, patch: x });

      const loadMeta = async () => { const m = await call('meta', {}); if (m) meta.value = m; };
      const loadList = async () => { const l = await call('project.list', {}); if (l) list.value = l; };
      async function open(id, at) {
        const q = await call('project.get', { id });
        if (!q) { last.id = ''; page.value = 'home'; void loadList(); return; }
        p.value = q;
        page.value = 'project';
        step.value = at || (q.shots.length ? 'shots' : 'story');
        if (!q.shots.some((s) => s.id === shotId.value)) shotId.value = q.shots.length ? q.shots[0].id : '';
      }
      const home = () => { p.value = null; page.value = 'home'; void loadList(); };
      watch([p, step, shotId, page], () => { if (page.value !== 'models') { last.id = page.value === 'project' && p.value ? p.value.id : ''; last.step = step.value; last.shot = shotId.value; } });
      watch(shotId, () => { card.open = false; });
      // AI 拆好分镜就带到分镜页；没成功留在原地看原因
      let cutting = '';
      watch(p, (q) => {
        const j = cutting && q && q.id === cutting && [...q.jobs].reverse().find((x) => x.kind === 'shots');
        if (!j || live(j)) return;
        cutting = '';
        if (j.status === 'done' && step.value === 'story') { shotId.value = q.shots[0].id; go('shots'); }
      });

      let timer = 0;
      let poll = 0;
      onMounted(async () => {
        void loadMeta();
        const l = await call('enter', {});
        if (l) list.value = l;
        if (last.id) await open(last.id, last.step);
        off.push(sdk.on('changed', (e) => {
          clearTimeout(timer);
          timer = setTimeout(async () => {
            if (page.value === 'home') void loadList();
            else if (p.value && e && e.id === p.value.id) { const q = await call('project.get', { id: p.value.id }); if (q && p.value && !q.shots.some((s) => s.id === shotId.value)) shotId.value = q.shots.length ? q.shots[0].id : ''; }
          }, 120);
        }));
        // 模型配置在宿主弹层里改完没有通知：停在工作台时每 5 秒看一次，变了才刷新
        poll = setInterval(async () => {
          if (document.hidden || !meta.value) return;
          try {
            const models = await sdk.invoke('models', {});
            if (!meta.value || JSON.stringify(models) === JSON.stringify(meta.value.models)) return;
            meta.value = { ...meta.value, models };
            if (p.value) await call('project.get', { id: p.value.id });
          } catch { /* 下次再看 */ }
        }, 5000);
      });
      onBeforeUnmount(() => { off.forEach((f) => f && f()); clearTimeout(timer); clearInterval(poll); });

      const job = (kind, target = '') => (p.value ? [...p.value.jobs].reverse().find((j) => j.kind === kind && j.targetId === target) : null) || null;
      const isLive = (kind, target) => { const j = job(kind, target); return !!j && live(j); };
      const liveJobs = computed(() => (p.value ? p.value.jobs.filter(live) : []));
      const shot = computed(() => (p.value && p.value.shots.find((s) => s.id === shotId.value)) || null);
      const toModels = (kind) => sdk.navigate(kind ? `/settings?section=ai-models&tab=media&media=${kind}` : '/settings?section=ai-models');

      /** 任务没成功：原因 + 下一步 */
      function jobNote(j, retry) {
        if (!j || live(j) || !j.error) return null;
        return h('div', { class: ['vd-note', j.status === 'unknown' ? 'warn' : 'bad'], role: 'alert' }, [
          h('div', null, j.error),
          h('div', { class: 'vd-row', style: 'margin-top:6px' }, [
            j.remoteId && j.status === 'unknown' ? btn(t('继续查询'), () => act('job.resume', { jobId: j.id }), { sm: true, pri: true }) : null,
            retry ? btn(j.status === 'unknown' ? t('重新生成') : t('重试'), retry, { sm: true }) : null,
            btn(t('知道了'), () => act('job.dismiss', { jobId: j.id }), { sm: true }),
          ]),
        ]);
      }
      const pic = (x, kind, o = {}) => (x && x.thumbPath && !o.controls && !o.full ? h('img', { key: x.thumbPath, src: media(x.thumbPath), alt: '', loading: 'lazy' }) : x && x.path
        ? kind === 'video' ? h('video', { key: x.path, src: media(x.path) + (o.controls ? '' : '#t=0.1'), poster: media(x.thumbPath) || undefined, controls: !!o.controls, muted: !o.controls, preload: 'metadata', playsinline: true }) : h('img', { key: x.path, src: media(x.path), alt: '' })
        : o.empty || t('还没有画面'));
      const visual = (s) => { const i = s.images.find((x) => x.id === s.imageId); const v = s.videos.find((x) => x.id === s.videoId); return (s.show === 'image' && i) || !v ? [i, 'image'] : [v, 'video']; };
      const head = (title, sub, right) => h('div', { class: 'vd-row', style: 'justify-content:space-between;align-items:flex-start' }, [h('div', { class: 'vd-head' }, [h('h2', null, title), h('p', null, sub)]), right || null]);
      const go = (s) => { step.value = s; batch.value = ''; };
      const foot = (hint, nextStep, label, ready = true) => h('div', { class: 'vd-foot' }, [h('span', { class: 'vd-m' }, hint), btn(label, () => go(nextStep), { pri: ready, test: 'next' })]);

      // ── 首页 ─────────────────────────────────────────────
      async function create(at) {
        const q = await call('project.create', { ...form, seconds: Number(form.seconds) || 30 }, 'create');
        if (!q) return;
        form.idea = ''; form.style = '';
        await open(q.id, at || 'story');
        return q;
      }
      async function createImport() {
        const q = await create('shots');
        if (q) await importShots();
      }
      async function sample() {
        const q = await call('project.create', { title: t('示例：城市早晨'), ratio: '16:9', seconds: 12, script: [t('天刚亮，城市慢慢醒来。'), t('第一家早餐店亮起了灯。'), t('热气里，一天开始了。')].join('\n') }, 'create');
        if (!q) return;
        await call('project.patch', { id: q.id, patch: { captions: false } }); // 字已经在卡片上了
        const r = await call('shots.split', { id: q.id });
        for (const [i, s] of ((r && r.shots) || []).entries()) await call('take.card', { id: q.id, shotId: s.id, text: s.title, png: cardPng(s.narration, ...SIZE['16:9'], [0, 3, 2][i % 3]) });
        await open(q.id, 'film');
      }
      const ratioSelect = (value, on) => h('label', { class: 'vd-f' }, [h('span', null, t('画幅')), h('select', { class: 'vd-in', value, onChange: (e) => on(e.target.value) }, [['16:9', t('16:9 横屏')], ['9:16', t('9:16 竖屏')], ['1:1', t('1:1 方形')], ['4:3', '4:3'], ['3:4', '3:4']].map(([v, l]) => h('option', { value: v, selected: v === value }, l)))]);

      function viewHome() {
        return [
          head(t('视频导演台'), t('从一个想法做到一条成片：写脚本、拆分镜、生成画面和配音、本机合成 MP4。')),
          h('div', { class: 'vd-card vd-col' }, [
            h('h3', null, t('做一条新片子')),
            h('textarea', { class: 'vd-in', rows: 3, 'data-test': 'idea', 'aria-label': t('你想拍什么'), placeholder: t('写下你想拍什么，例如：30 秒介绍一家社区面包店，从凌晨揉面拍到第一位客人进门'), value: form.idea, onInput: (e) => { form.idea = e.target.value; } }),
            h('div', { class: 'vd-row', style: 'align-items:flex-end' }, [
              ratioSelect(form.ratio, (v) => { form.ratio = v; }),
              h('label', { class: 'vd-f', style: 'width:110px' }, [h('span', null, t('大约几秒')), h('input', { class: 'vd-in', type: 'number', min: 5, max: 600, value: form.seconds, onInput: (e) => { form.seconds = e.target.value; } })]),
              h('label', { class: 'vd-f', style: 'flex:1;min-width:180px' }, [h('span', null, t('画面风格（可不填）')), h('input', { class: 'vd-in', value: form.style, placeholder: t('例如：暖色胶片感，浅景深'), onInput: (e) => { form.style = e.target.value; } })]),
              btn(t('开始'), () => create(), { pri: true, disabled: busy.create || !form.idea.trim(), test: 'create' }),
            ]),
            h('div', { class: 'vd-row vd-m' }, [t('没有想法也可以：'), link(t('用自己的图片和视频直接剪'), createImport), link(t('打开一个示例，先看看成片怎么出'), sample)]),
          ]),
          list.value && list.value.length ? h('h3', null, t('我的片子')) : null,
          list.value && list.value.length ? h('div', { class: 'vd-grid' }, list.value.map((x) => h('div', { class: 'vd-proj', key: x.id }, [
            h('button', { type: 'button', class: 'open', onClick: () => open(x.id) }, [
              h('div', { class: 'vd-pic' }, [pic(x.cover, x.cover && x.cover.kind)]),
              h('div', { class: 't' }, [h('b', null, x.title), h('span', { class: 'vd-m' }, x.shots ? t('{a} 镜，{b} 镜有画面 · {c}', { a: x.shots, b: x.ready, c: sec(x.total) }) : t('还没拆分镜'))]),
            ]),
            h('div', { class: 'vd-row', style: 'padding:4px 12px 10px;justify-content:space-between' }, [h('span', { class: 'vd-m' }, x.running ? t('正在生成 {n} 项', { n: x.running }) : new Date(x.updatedAt).toLocaleDateString()), h(Sure, { label: t('删除'), ask: t('连同素材一起删除？'), onYes: async () => { const l = await call('project.remove', { id: x.id }); if (l) list.value = l; } })]),
          ]))) : null,
        ];
      }

      // ── 1 故事 ───────────────────────────────────────────
      const textReady = () => !!(meta.value && meta.value.text.ready);
      function viewStory() {
        const q = p.value;
        const writing = isLive('script');
        const slicing = isLive('shots');
        const has = q.shots.length > 0;
        const cut = async (ai) => { const r = await act(ai ? 'shots.write' : 'shots.split', {}, 'cut'); if (r && ai) cutting = q.id; if (r && !ai) { shotId.value = r.shots[0].id; go('shots'); } };
        return [
          head(t('故事'), t('先有脚本，再拆成一个个镜头。脚本可以让 AI 写，也可以自己贴进来。')),
          h('div', { class: 'vd-card vd-col' }, [
            h(Field, { label: t('你想拍什么'), rows: 3, value: q.idea, placeholder: t('主题、想让谁看、想让人记住什么'), onSave: (v) => patch({ idea: v }) }),
            h('div', { class: 'vd-row', style: 'align-items:flex-end' }, [
              h('div', { style: 'width:190px' }, [h(Field, { label: t('片名'), value: q.title, onSave: (v) => patch({ title: v }) })]),
              ratioSelect(q.ratio, (v) => patch({ ratio: v })),
              h('div', { style: 'width:100px' }, [h(Field, { label: t('大约几秒'), type: 'number', min: 5, max: 600, value: q.seconds, onSave: (v) => patch({ seconds: v }) })]),
              h('div', { style: 'flex:1;min-width:170px' }, [h(Field, { label: t('画面风格（可不填）'), value: q.style, placeholder: t('例如：暖色胶片感，浅景深'), onSave: (v) => patch({ style: v }) })]),
            ]),
            h('div', { class: 'vd-row' }, [
              btn(writing ? t('正在写脚本…') : q.script ? t('让 AI 重写脚本') : t('让 AI 写脚本'), () => act('script.write'), { pri: !q.script, disabled: writing || !q.idea || !textReady(), spin: writing, test: 'write' }),
              h('span', { class: 'vd-m' }, meta.value ? t('文字模型：{m}', { m: meta.value.text.chosen || meta.value.text.label || t('跟随 App 默认') }) : ''), link(t('更换'), () => { page.value = 'models'; }),
            ]),
            jobNote(job('script'), () => act('script.write')),
          ]),
          h('div', { class: 'vd-card vd-col' }, [
            h(Field, { label: t('脚本（一段对应一个画面）'), rows: 10, value: q.script, test: 'script', placeholder: t('也可以把写好的脚本贴到这里'), onSave: (v) => patch({ script: v }) }),
            q.prevScript ? h('div', null, [link(t('换回上一版脚本'), () => act('script.restore'))]) : null,
            h('div', { class: 'vd-row' }, [
              h(Sure, { cls: ['vd-btn', q.script && !has ? 'pri' : ''].join(' '), label: slicing ? t('正在拆分镜…') : t('让 AI 拆成分镜'), ask: t('会换掉现在的 {n} 个镜头，确定？', { n: q.shots.length }), need: has, disabled: slicing || !q.script || !textReady(), onYes: () => cut(true) }),
              h(Sure, { cls: 'vd-btn', label: t('按段落直接拆'), ask: t('会换掉现在的 {n} 个镜头，确定？', { n: q.shots.length }), need: has, disabled: slicing || !q.script, onYes: () => cut(false) }),
              h('span', { class: 'vd-m' }, t('AI 会补全画面、动作和角色设定；直接拆不用模型，一段一镜。')),
            ]),
            jobNote(job('shots'), () => cut(true)),
          ]),
          foot(has ? t('已有 {n} 个镜头', { n: q.shots.length }) : t('拆好分镜后继续'), has ? 'shots' : 'shots', t('去做分镜画面'), has),
        ];
      }

      // ── 2 角色与场景 ─────────────────────────────────────────
      const REF = () => ({ character: t('角色'), scene: t('场景'), prop: t('道具'), style: t('风格') });
      function viewRefs() {
        const q = p.value;
        const m = kindOf('image');
        return [
          head(t('角色与场景'), t('反复出现的人、地方和东西，在这里定好样子。生成画面时会带上，前后镜头才像同一个人。没有就跳过。'), h('div', { class: 'vd-row' }, [btn(t('加角色'), () => act('ref.add', { kind: 'character' })), btn(t('加场景'), () => act('ref.add', { kind: 'scene' })), btn(t('加道具'), () => act('ref.add', { kind: 'prop' }))])),
          m.usable && !m.caps.imageRefs ? h('div', { class: 'vd-note warn' }, t('当前图片服务（{name}）不收参考图：生成时只会用上文字描述。想让人物更像，请在「模型」里换成支持参考图的服务。', { name: m.service })) : null,
          q.refs.length ? h('div', { class: 'vd-grid', style: 'grid-template-columns:repeat(auto-fill,minmax(300px,1fr))' }, q.refs.map((r) => {
            const run = isLive('refimage', r.id);
            const cur = r.images.find((x) => x.id === r.imageId);
            const used = q.shots.filter((s) => s.refIds.includes(r.id)).length;
            return h('div', { class: 'vd-card vd-col', key: r.id }, [
              h('div', { class: 'vd-pic', style: 'height:190px;border-radius:8px' }, [pic(cur, 'image', { empty: t('还没有图') }), run ? h('div', { class: 'vd-over' }, [h('span', null, [h('span', { class: 'vd-spin' }), t('正在生成…')])]) : null]),
              r.images.length > 1 ? takes(r.images, r.imageId, 'image', (x) => act('take.pick', { refId: r.id, kind: 'image', takeId: x.id })) : null,
              h('div', { class: 'vd-row', style: 'flex-wrap:nowrap' }, [h('select', { class: 'vd-in', style: 'width:92px', 'aria-label': t('类型'), value: r.kind, onChange: (e) => act('ref.patch', { refId: r.id, patch: { kind: e.target.value } }) }, Object.entries(REF()).map(([v, l]) => h('option', { value: v, selected: v === r.kind }, l))), h('div', { style: 'flex:1' }, [h(Field, { value: r.name, placeholder: t('名字'), onSave: (v) => act('ref.patch', { refId: r.id, patch: { name: v } }) })])]),
              h(Field, { rows: 3, value: r.desc, placeholder: t('固定的外观：年龄、发型、衣服、颜色、材质…'), onSave: (v) => act('ref.patch', { refId: r.id, patch: { desc: v } }) }),
              jobNote(job('refimage', r.id), () => act('ref.generate', { refId: r.id })),
              h('div', { class: 'vd-row' }, [
                btn(cur ? t('再画一张') : t('生成设定图'), () => act('ref.generate', { refId: r.id }), { sm: true, disabled: run || !r.desc || !m.usable, title: m.usable ? '' : m.note }),
                btn(t('上传图片'), () => act('ref.import', { refId: r.id }), { sm: true }),
                h(Sure, { label: t('删除'), ask: t('确定删除？'), disabled: run, onYes: () => act('ref.remove', { refId: r.id }) }),
                h('span', { class: 'vd-m' }, t('{n} 镜用到', { n: used })),
              ]),
            ]);
          })) : h('div', { class: 'vd-card vd-m' }, t('还没有。让 AI 拆分镜时会自动列出反复出现的角色和场景，也可以自己加。')),
          foot(t('这一步可以跳过'), 'shots', t('去做分镜画面')),
        ];
      }

      const SRC = () => ({ ai: t('AI 生成'), upload: t('上传'), card: t('文字卡'), frame: t('上一镜末帧') });
      const takes = (arr, id, kind, on) => h('div', { class: 'vd-takes' }, arr.map((x, i) => h('button', { type: 'button', key: x.id, class: ['vd-take', x.id === id ? 'on' : ''], 'aria-pressed': x.id === id, title: [x.model, x.prompt || x.name, new Date(x.at).toLocaleString()].filter(Boolean).join('\n'), onClick: () => on(x) }, [h('div', { class: 'vd-pic' }, [pic(x, kind)]), h('span', null, `${arr.length - i} · ${SRC()[x.source] || ''}`)])));

      // ── 3 分镜画面 ─────────────────────────────────────────
      async function importShots() { const r = await act('shots.import', {}, 'import'); if (r) { if (r.added) { sdk.notify.success(t('加了 {n} 个镜头', { n: r.added })); if (!shot.value) shotId.value = r.project.shots[0].id; } r.failed.forEach((m) => sdk.notify.warn(m)); } }
      async function addShot() { const r = await act('shot.add', { after: shotId.value || undefined }); if (r) shotId.value = r.shotId; }
      const lacking = (kind) => p.value.shots.filter((s) => (kind === 'tts' ? s.narration && (!s.voice || s.voiceStale) : kind === 'image' ? !s.images.length && !s.videos.length : !s.videos.length) && !isLive(kind, s.id)).length;
      const KIND = () => ({ image: t('图片'), video: t('视频'), tts: t('配音') });
      /** 批量生成会花钱：先说清楚数量和用哪家服务，再开始 */
      function batchBar(kinds) {
        const k = batch.value;
        if (!kinds.includes(k)) return null;
        const n = lacking(k);
        const m = kindOf(k);
        return h('div', { class: 'vd-note' }, [
          h('div', null, t('给还没有{what}的 {n} 个镜头各生成一次，用「{name}」，费用按你自己的账号结算。已有的不会重做。', { what: KIND()[k], n, name: m.service })),
          h('div', { class: 'vd-row', style: 'margin-top:8px' }, [
            btn(t('开始生成'), async () => { batch.value = ''; const r = await act('take.batch', { kind: k }); if (r && r.skipped.length) sdk.notify.warn(t('提交了 {a} 个；第 {list} 镜没有提交：{why}', { a: r.started, list: r.skipped.map((x) => x.index).join('、'), why: r.skipped[0].reason })); }, { pri: true, sm: true, disabled: !n, test: 'batch-go' }),
            btn(t('取消'), () => { batch.value = ''; }, { sm: true }),
          ]),
        ]);
      }
      const batchBtn = (kind, label) => { const m = kindOf(kind); return btn(label, () => { batch.value = kind; }, { disabled: !m.usable || !lacking(kind), title: m.usable ? '' : m.note, test: `batch-${kind}` }); };
      const setup = (kinds) => kinds.map(kindOf).filter((m) => meta.value && !m.usable).map((m) => h('div', { class: 'vd-note warn vd-row', key: m.kind }, [h('span', { style: 'flex:1' }, m.note), btn(t('去配置'), () => toModels(m.kind), { sm: true })]));

      function viewShots() {
        const q = p.value;
        const s = shot.value;
        const revising = isLive('revise');
        if (!q.shots.length) {
          return [head(t('分镜画面'), t('一个镜头一个画面。')), h('div', { class: 'vd-card vd-col' }, [
            h('p', null, isLive('shots') ? t('AI 正在拆分镜，好了会自动出现在这里。') : t('还没有镜头。可以从脚本拆，也可以直接导入图片和视频，每个文件一镜。')),
            h('div', { class: 'vd-row' }, [btn(t('回到故事拆分镜'), () => go('story'), { pri: true }), btn(t('导入图片 / 视频'), importShots), btn(t('加一个空镜头'), addShot)]),
          ])];
        }
        const undoText = q.undo && { shots: t('换回拆分镜之前'), revise: t('撤销这次 AI 修改'), remove: t('撤销删除'), undo: t('重做') }[q.undo.label];
        return [
          head(t('分镜画面'), t('先出图片定样子，满意了再用它生成视频。每次生成都会留一个版本，随时换回。'), h('div', { class: 'vd-row' }, [batchBtn('image', t('批量生成图片')), batchBtn('video', t('批量生成视频')), liveJobs.value.length ? btn(t('全部停止'), async () => { for (const j of liveJobs.value) await act('job.cancel', { jobId: j.id }); }) : null])),
          ...setup(['image', 'video']),
          batchBar(['image', 'video']),
          h('div', { class: 'vd-card vd-row', style: 'padding:10px 12px' }, [
            h('input', { class: 'vd-in', style: 'flex:1;min-width:220px', value: ask.value, maxlength: 1000, 'aria-label': t('让 AI 改整个分镜'), 'data-test': 'ask', placeholder: t('让 AI 改整个分镜，例如：开头加一个城市远景，后半段节奏快一点'), onInput: (e) => { ask.value = e.target.value; }, onKeydown: (e) => { if (e.key === 'Enter' && !e.isComposing) void revise(); } }),
            btn(revising ? t('正在改…') : t('让 AI 改'), revise, { disabled: revising || !ask.value.trim() || !textReady(), spin: revising }),
            undoText ? link(undoText, () => act('shots.undo')) : null,
          ]),
          jobNote(job('revise')),
          h('div', { class: 'vd-split' }, [
            h('div', { class: 'vd-col' }, [
              h('div', { class: 'vd-shots', role: 'list' }, q.shots.map((x, i) => {
                const [v, k] = visual(x);
                const run = isLive('image', x.id) || isLive('video', x.id);
                const bad = !run && [job('image', x.id), job('video', x.id)].some((j) => j && !live(j) && j.error);
                return h('button', { type: 'button', key: x.id, class: ['vd-shot', x.id === shotId.value ? 'on' : ''], 'data-test': 'shot', onClick: () => { shotId.value = x.id; } }, [
                  h('div', { class: 'vd-pic' }, [pic(v, k, { empty: '—' })]),
                  h('div', null, [h('b', null, `${i + 1}. ${x.title || x.visual || t('未命名')}`), run ? h('span', { class: 'vd-m' }, [h('span', { class: 'vd-spin' }), t('正在生成…')]) : bad ? h('span', { class: 'vd-bad' }, t('没成功，点开看原因')) : h('span', { class: 'vd-m' }, `${sec(x.length)} · ${v ? (k === 'video' ? t('视频') : t('图片')) : t('没有画面')}`)]),
                ]);
              })),
              h('div', { class: 'vd-row' }, [btn(t('加一镜'), addShot, { sm: true }), btn(t('导入素材'), importShots, { sm: true, disabled: busy.import })]),
            ]),
            s ? editor(s) : null,
          ]),
          foot(t('{a} / {b} 镜有画面', { a: q.timeline.items.length, b: q.shots.length }), 'sound', t('去做声音'), !q.timeline.missing.length),
        ];
      }
      async function revise() { if (!ask.value.trim()) return; const r = await act('shots.revise', { instruction: ask.value }); if (r) ask.value = ''; }

      function editor(s) {
        const q = p.value;
        const i = q.shots.indexOf(s);
        const [v, k] = visual(s);
        const imgRun = isLive('image', s.id);
        const vidRun = isLive('video', s.id);
        const live1 = job('image', s.id);
        const live2 = job('video', s.id);
        const polishing = isLive('polish', s.id);
        const gen = (kind) => act('take.generate', { shotId: s.id, kind });
        const why = (kind) => { const c = s.check[kind]; return c.ok ? c.notes.map((n) => h('div', { class: 'vd-m' }, n)) : [h('div', { class: 'vd-warn' }, [c.reason, ' ', c.fix === 'model' ? link(t('去配置'), () => toModels(kind)) : null])]; };
        const prev = q.shots[i - 1];
        return h('div', { class: 'vd-col', key: s.id }, [
          h('div', { class: 'vd-card vd-col' }, [
            h('div', { class: 'vd-row', style: 'justify-content:space-between' }, [
              h('strong', null, t('第 {n} 镜', { n: i + 1 })),
              h('div', { class: 'vd-row' }, [
                btn(t('前移'), () => act('shot.move', { shotId: s.id, to: i - 1 }), { sm: true, disabled: !i }), btn(t('后移'), () => act('shot.move', { shotId: s.id, to: i + 1 }), { sm: true, disabled: i === q.shots.length - 1 }),
                h(Sure, { label: t('删除这镜'), ask: t('确定删除？'), onYes: async () => { const n = q.shots[i + 1] || q.shots[i - 1]; if (await act('shot.remove', { shotId: s.id })) shotId.value = n ? n.id : ''; } }),
              ]),
            ]),
            h('div', { class: 'vd-pic vd-big' }, [
              pic(v, k, { controls: true, empty: t('还没有画面：生成一张图片，或上传自己的素材') }),
              imgRun || vidRun ? h('div', { class: 'vd-over' }, [h('div', { style: 'text-align:center' }, [h('div', null, [h('span', { class: 'vd-spin' }), (vidRun ? live2 : live1).status === 'queued' ? t('排队中…') : vidRun ? t('正在生成视频，一般要几分钟，可以先做别的') : t('正在生成图片…')]), h('div', { style: 'margin-top:8px' }, [btn(t('停止'), () => act('job.cancel', { jobId: (vidRun ? live2 : live1).id }), { sm: true })])])]) : null,
            ]),
            s.images.length ? h('div', null, [h('div', { class: 'vd-m' }, t('图片版本')), takes(s.images, s.imageId, 'image', (x) => act('take.pick', { shotId: s.id, kind: 'image', takeId: x.id }))]) : null,
            s.videos.length ? h('div', null, [h('div', { class: 'vd-m' }, t('视频版本')), takes(s.videos, s.videoId, 'video', (x) => act('take.pick', { shotId: s.id, kind: 'video', takeId: x.id }))]) : null,
            s.images.length && s.videos.length ? h('div', { class: 'vd-row' }, [h('span', { class: 'vd-m' }, t('成片里用')), ...[['video', t('视频')], ['image', t('图片')]].map(([x, l]) => h('button', { type: 'button', class: ['vd-chip', s.show === x ? 'on' : ''], onClick: () => patchShot(s, { show: x }) }, l))]) : null,
            jobNote(live1, () => gen('image')), jobNote(live2, () => gen('video')),
            h('div', { class: 'vd-two' }, [
              h('div', { class: 'vd-col', style: 'gap:4px' }, [btn(s.images.length ? t('再生成一张图片') : t('生成图片'), () => gen('image'), { pri: !s.images.length, disabled: imgRun || !s.check.image.ok, test: 'gen-image' }), ...why('image')]),
              h('div', { class: 'vd-col', style: 'gap:4px' }, [btn(s.videos.length ? t('再生成一段视频') : t('生成视频'), () => gen('video'), { pri: !!s.images.length && !s.videos.length, disabled: vidRun || !s.check.video.ok, test: 'gen-video' }), ...why('video')]),
            ]),
            h('div', { class: 'vd-row' }, [
              btn(t('上传图片 / 视频'), () => act('take.import', { shotId: s.id }), { sm: true }),
              btn(t('做成文字卡'), () => { card.open = !card.open; card.text = s.title || s.narration; }, { sm: true }),
              prev && prev.videoId ? btn(t('接上一镜的最后一帧'), () => act('take.lastFrame', { shotId: s.id }), { sm: true, title: t('把上一镜视频的最后一帧放进来作首帧，两镜的动作能接上') }) : null,
              v ? h(Sure, { label: t('移除这个版本'), ask: t('确定移除？'), onYes: () => act('take.remove', { shotId: s.id, kind: k, takeId: v.id }) }) : null,
            ]),
            card.open ? h('div', { class: 'vd-row' }, [
              h('input', { class: 'vd-in', style: 'flex:1;min-width:180px', value: card.text, 'aria-label': t('卡片上的文字'), onInput: (e) => { card.text = e.target.value; } }),
              ...CARD_COLORS.map((c, n) => h('button', { type: 'button', 'aria-label': t('底色 {n}', { n: n + 1 }), 'aria-pressed': card.color === n, style: `width:24px;height:24px;border-radius:50%;cursor:pointer;background:linear-gradient(135deg,${c[0]},${c[1]});border:2px solid ${card.color === n ? 'var(--a)' : 'var(--b)'}`, onClick: () => { card.color = n; } })),
              btn(t('用这张'), async () => { if (await act('take.card', { shotId: s.id, text: card.text, png: cardPng(card.text, ...SIZE[q.ratio], card.color) })) card.open = false; }, { sm: true, pri: true, disabled: !card.text.trim() }),
            ]) : null,
          ]),
          h('div', { class: 'vd-card vd-col' }, [
            h(Field, { label: t('标题'), value: s.title, onSave: (x) => patchShot(s, { title: x }) }),
            h(Field, { label: t('画面里有什么（主体、环境、光线、景别）'), rows: 3, value: s.visual, test: 'visual', onSave: (x) => patchShot(s, { visual: x }) }),
            h(Field, { label: t('怎么动（人物动作、镜头运动）'), rows: 2, value: s.action, onSave: (x) => patchShot(s, { action: x }) }),
            h('div', { class: 'vd-row' }, [btn(polishing ? t('正在润色…') : t('让 AI 写具体一点'), () => act('shot.polish', { shotId: s.id }), { sm: true, disabled: polishing || !textReady() || (!s.visual && !s.action), spin: polishing }), s.before ? link(t('换回原来的描述'), () => act('shot.unpolish', { shotId: s.id })) : null]),
            jobNote(job('polish', s.id)),
            q.refs.length ? h('div', { class: 'vd-row' }, [h('span', { class: 'vd-m' }, t('这一镜出现')), ...q.refs.map((r) => { const on = s.refIds.includes(r.id); return h('button', { type: 'button', key: r.id, class: ['vd-chip', on ? 'on' : ''], 'aria-pressed': on, onClick: () => patchShot(s, { refIds: on ? s.refIds.filter((x) => x !== r.id) : [...s.refIds, r.id] }) }, r.name || t('未命名')); })]) : null,
            h('div', { class: 'vd-row', style: 'align-items:flex-end' }, [
              h('div', { style: 'width:104px' }, [h(Field, { label: t('时长（秒）'), type: 'number', min: 1, max: 60, step: 0.5, value: s.duration, onSave: (x) => patchShot(s, { duration: x }) })]),
              h('label', { class: 'vd-f' }, [h('span', null, t('和上一镜的衔接')), h('select', { class: 'vd-in', value: s.transition, disabled: !i, onChange: (e) => patchShot(s, { transition: e.target.value }) }, [['cut', t('直接切')], ['fade', t('淡出淡入')]].map(([x, l]) => h('option', { value: x, selected: x === s.transition }, l)))]),
              k === 'image' || !v ? h('label', { class: 'vd-f' }, [h('span', null, t('图片的运镜')), h('select', { class: 'vd-in', value: s.motion, onChange: (e) => patchShot(s, { motion: e.target.value }) }, [['none', t('不动')], ['in', t('慢慢推近')], ['out', t('慢慢拉远')], ['left', t('向左移')], ['right', t('向右移')]].map(([x, l]) => h('option', { value: x, selected: x === s.motion }, l)))]) : h('div', { style: 'width:120px' }, [h(Field, { label: t('从第几秒开始用'), type: 'number', min: 0, step: 0.5, value: s.trimStart, onSave: (x) => patchShot(s, { trimStart: x }) })]),
            ]),
            s.length > s.duration ? h('div', { class: 'vd-m' }, t('旁白比较长，成片里这一镜会延长到 {n}', { n: sec(s.length) })) : null,
            h('div', { class: 'vd-row' }, [
              h('label', { class: 'vd-row', style: 'gap:5px' }, [h('input', { type: 'checkbox', checked: s.firstFrame, onChange: (e) => patchShot(s, { firstFrame: e.target.checked }) }), t('生成视频时用选中的图片作首帧')]),
              s.firstFrame && i < q.shots.length - 1 ? h('label', { class: 'vd-row', style: 'gap:5px' }, [h('input', { type: 'checkbox', checked: s.endFrame, onChange: (e) => patchShot(s, { endFrame: e.target.checked }) }), t('用下一镜的图片作尾帧')]) : null,
            ]),
          ]),
        ]);
      }

      // ── 4 声音 ───────────────────────────────────────────
      function viewSound() {
        const q = p.value;
        const m = kindOf('music');
        const making = isLive('music');
        const n = q.shots.filter((s) => s.narration).length;
        return [
          head(t('声音'), t('旁白、字幕和配乐。旁白可以用 AI 念，也可以上传自己录的；不需要就留空。'), h('div', { class: 'vd-row' }, [batchBtn('tts', t('批量配音'))])),
          ...setup(['tts']),
          batchBar(['tts']),
          q.shots.length ? h('div', { class: 'vd-card' }, [h('table', { class: 'vd-tb' }, [
            h('thead', null, [h('tr', null, [h('th', { style: 'width:130px' }, t('镜头')), h('th', null, t('旁白')), h('th', { style: 'width:330px' }, t('声音'))])]),
            h('tbody', null, q.shots.map((s, i) => {
              const run = isLive('tts', s.id);
              const [, k] = visual(s);
              return h('tr', { key: s.id }, [
                h('td', null, [h('div', null, `${i + 1}. ${s.title || t('未命名')}`), h('div', { class: 'vd-m' }, sec(s.length))]),
                h('td', null, [h(Field, { rows: 2, value: s.narration, placeholder: t('没有旁白'), test: 'narration', onSave: (v) => patchShot(s, { narration: v }) })]),
                h('td', null, [h('div', { class: 'vd-col', style: 'gap:6px' }, [
                  s.voice ? h('audio', { key: s.voice.path, src: media(s.voice.path), controls: true, preload: 'metadata' }) : null,
                  s.voiceStale ? h('div', { class: 'vd-warn' }, t('旁白改过了，这条还是旧的，请重新配音')) : null,
                  jobNote(job('tts', s.id), () => act('take.generate', { shotId: s.id, kind: 'tts' })),
                  h('div', { class: 'vd-row' }, [
                    btn(run ? t('正在配音…') : s.voice ? t('重新配音') : t('配音'), () => act('take.generate', { shotId: s.id, kind: 'tts' }), { sm: true, spin: run, disabled: run || !s.check.tts.ok, title: s.check.tts.reason }),
                    btn(t('上传录音'), () => act('take.import', { shotId: s.id, kind: 'audio' }), { sm: true }),
                    s.voice ? h(Sure, { label: t('去掉'), ask: t('确定去掉？'), onYes: () => act('take.remove', { shotId: s.id, kind: 'audio' }) }) : null,
                  ]),
                  k === 'video' && s.videoId ? h('label', { class: 'vd-row vd-m' }, [t('视频原声'), h('input', { type: 'range', min: 0, max: 1, step: 0.05, value: s.clipVolume, 'aria-label': t('视频原声'), onChange: (e) => patchShot(s, { clipVolume: e.target.value }) })]) : null,
                ])]),
              ]);
            })),
          ])]) : h('div', { class: 'vd-card vd-m' }, t('还没有镜头')),
          h('div', { class: 'vd-card vd-col' }, [
            h('h3', null, t('配乐')),
            q.music ? h('div', { class: 'vd-row' }, [h('audio', { key: q.music.path, src: media(q.music.path), controls: true, preload: 'metadata' }), h('span', { class: 'vd-m' }, q.music.name), h('label', { class: 'vd-row vd-m' }, [t('音量'), h('input', { type: 'range', min: 0, max: 1, step: 0.05, value: q.music.volume, 'aria-label': t('音量'), onChange: (e) => patch({ musicVolume: e.target.value }) })]), h(Sure, { label: t('去掉'), ask: t('确定去掉？'), onYes: () => act('music.remove') })]) : h('p', { class: 'vd-m' }, t('没有配乐。配乐会循环到片尾并自动淡出。')),
            h('div', { class: 'vd-row' }, [
              btn(t('上传音乐'), () => act('music.import'), {}),
              h('input', { class: 'vd-in', style: 'flex:1;min-width:200px', value: mood.value, 'aria-label': t('想要什么感觉的配乐'), placeholder: t('或者描述一下，例如：轻快的木吉他，清晨的感觉'), onInput: (e) => { mood.value = e.target.value; } }),
              btn(making ? t('正在生成…') : t('AI 生成配乐'), () => act('music.generate', { prompt: mood.value }), { spin: making, disabled: making || !m.usable || !mood.value.trim(), title: m.usable ? '' : m.note }),
              meta.value && !m.usable ? link(t('配置音乐服务'), () => toModels('music')) : null,
            ]),
            jobNote(job('music')),
          ]),
          foot(t('{a} 镜有旁白，{b} 镜已配音', { a: n, b: q.shots.filter((s) => s.voice).length }), 'film', t('去出成片'), q.timeline.items.length > 0),
        ];
      }

      // ── 5 成片 ───────────────────────────────────────────
      async function exportFilm(quality) {
        busy.export = true;
        try {
          const q = await sdk.invoke('project.get', { id: p.value.id });
          const k = quality === 'draft' ? 0.5 : 1;
          const [w, hh] = SIZE[q.ratio].map((x) => x * k);
          const overlays = {};
          for (const it of q.timeline.items) { overlays[it.id] = it.cues.map((c) => captionPng(c.text, w, hh)); await new Promise((r) => setTimeout(r, 0)); }
          await act('export.start', { quality, overlays });
        } catch (e) { sdk.notify.warn(e.message); } finally { busy.export = false; }
      }
      async function saveAs(x, srt) { const r = await act('export.save', { exportId: x.id, srt }); if (r && r.path) { sdk.notify.success(t('已保存')); void call('export.reveal', { path: r.path }); } }
      function viewFilm() {
        const q = p.value;
        const tl = q.timeline;
        const j = job('export');
        const run = j && live(j);
        const words = tl.items.some((x) => x.cues.length);
        return [
          head(t('成片'), t('按分镜顺序在本机合成 MP4，不上传，不花钱。')),
          h('div', { class: 'vd-card vd-col' }, [
            h('div', { class: 'vd-row', style: 'justify-content:space-between' }, [h('h3', { style: 'margin:0' }, t('时间线')), h('span', { class: 'vd-m' }, t('{n} 镜，共 {s}', { n: tl.items.length, s: sec(tl.total) }))]),
            tl.items.length ? h('div', { class: 'vd-tl' }, tl.items.map((x) => h('button', { type: 'button', key: x.id, style: `flex-grow:${Math.max(1, x.dur)}`, title: t('点开修改这一镜'), onClick: () => { shotId.value = x.id; go('shots'); } }, [h('div', { class: 'vd-pic' }, [pic({ path: x.file, thumbPath: x.thumbPath }, x.kind)]), h('span', null, `${x.index}. ${sec(x.dur)}`)]))) : h('p', { class: 'vd-m' }, t('还没有任何画面')),
            tl.missing.length && tl.items.length ? h('div', { class: 'vd-note warn vd-row' }, [h('span', { style: 'flex:1' }, t('第 {list} 镜还没有画面，导出时会跳过', { list: tl.missing.map((x) => x.index).join('、') })), btn(t('去补上'), () => { shotId.value = tl.missing[0].id; go('shots'); }, { sm: true })]) : null,
            q.shots.some((s) => s.voiceStale) ? h('div', { class: 'vd-note warn' }, t('有旁白改过但没有重新配音，成片里会是旧的声音')) : null,
            h('div', { class: 'vd-row' }, [
              h('label', { class: 'vd-row', style: 'gap:5px' }, [h('input', { type: 'checkbox', checked: q.captions, onChange: (e) => patch({ captions: e.target.checked }) }), t('把旁白做成字幕')]),
              h('label', { class: 'vd-row', style: 'gap:6px' }, [t('画面比例不合时'), h('select', { class: 'vd-in', style: 'width:auto', value: q.fit, onChange: (e) => patch({ fit: e.target.value }) }, [['cover', t('裁掉多出的边')], ['contain', t('完整显示，四周虚化')]].map(([v, l]) => h('option', { value: v, selected: v === q.fit }, l)))]),
            ]),
            run ? h('div', { class: 'vd-col', style: 'gap:6px' }, [h('div', { class: 'vd-bar' }, [h('i', { style: `width:${Math.round((j.progress || 0) * 100)}%` })]), h('div', { class: 'vd-row' }, [h('span', { class: 'vd-m' }, t('正在合成 {n}%', { n: Math.round((j.progress || 0) * 100) })), btn(t('停止'), () => act('job.cancel', { jobId: j.id }), { sm: true })])])
              : h('div', { class: 'vd-row' }, [
                btn(t('导出成片'), () => exportFilm('full'), { pri: true, disabled: busy.export || !tl.items.length || !meta.value || !meta.value.ffmpeg, test: 'export' }),
                btn(t('先出一版小样'), () => exportFilm('draft'), { disabled: busy.export || !tl.items.length || !meta.value || !meta.value.ffmpeg, title: t('分辨率减半，合成更快，用来看节奏'), test: 'draft' }),
                h('span', { class: 'vd-m' }, `${SIZE[q.ratio].join(' × ')} · 30fps · MP4`),
              ]),
            meta.value && !meta.value.ffmpeg ? h('div', { class: 'vd-bad' }, t('没有找到视频处理组件（ffmpeg），请在 App 的设置里修复视频组件后重试')) : null,
            jobNote(j),
          ]),
          ...q.exports.map((x, i) => h('div', { class: 'vd-card vd-col', key: x.id }, [
            h('div', { class: 'vd-row', style: 'justify-content:space-between' }, [
              h('strong', null, i === 0 ? t('最新成片') : t('成片')),
              h('span', { class: 'vd-m' }, [new Date(x.at).toLocaleString(), x.quality === 'draft' ? t('小样') : `${x.width} × ${x.height}`, sec(x.duration), `${(x.size / 1048576).toFixed(1)} MB`].join(' · ')),
            ]),
            i === 0 ? h('div', { class: 'vd-pic vd-big' }, [pic(x, 'video', { controls: true })]) : null,
            h('div', { class: 'vd-row' }, [btn(t('保存到…'), () => saveAs(x), { sm: true, pri: i === 0 }), x.srt ? btn(t('保存字幕文件'), () => saveAs(x, true), { sm: true }) : null, btn(t('在文件夹中显示'), () => call('export.reveal', { path: x.path }), { sm: true }), h(Sure, { label: t('删除'), ask: t('确定删除？'), onYes: () => act('export.remove', { exportId: x.id }) })]),
          ])),
          !q.exports.length && words && q.captions ? h('p', { class: 'vd-m' }, t('导出后还可以单独保存字幕文件（SRT）。')) : null,
        ];
      }

      // ── 模型 ─────────────────────────────────────────────
      function viewModels() {
        const m = meta.value;
        if (!m) return [h('p', { class: 'vd-m' }, t('正在读取…'))];
        const groups = [...new Set(m.text.options.map((o) => o.group || ''))];
        return [
          head(t('模型'), t('全部用你在 App「模型配置」里设好的服务和密钥，这里不用再填一遍，也不保存密钥。')),
          h('div', { class: 'vd-card' }, [h('table', { class: 'vd-tb', 'data-test': 'models' }, [
            h('thead', null, [h('tr', null, [t('用来做什么'), t('现在用的服务'), t('状态'), ''].map((x) => h('th', null, x)))]),
            h('tbody', null, [
              h('tr', null, [
                h('td', null, t('写脚本、拆分镜')),
                h('td', null, [h('select', { class: 'vd-in', 'aria-label': t('文字模型'), value: m.text.chosen, onChange: async (e) => { await call('settings.text', { model: e.target.value }); await loadMeta(); } }, [
                  h('option', { value: '', selected: !m.text.chosen }, t('跟随 App 默认')),
                  ...groups.map((g) => h('optgroup', { label: g }, m.text.options.filter((o) => (o.group || '') === g).map((o) => h('option', { value: o.value, selected: o.value === m.text.chosen }, o.label)))),
                ]), h('div', { class: 'vd-m', style: 'margin-top:4px' }, m.text.label)]),
                h('td', null, m.text.ready ? h('span', { class: 'vd-ok' }, t('可以用')) : h('span', { class: 'vd-warn' }, t('当前 App 版本不支持'))),
                h('td', null, [btn(t('打开模型配置'), () => toModels(), { sm: true })]),
              ]),
              ...m.models.map((x) => h('tr', { key: x.kind }, [
                h('td', null, x.label),
                h('td', null, [x.service || t('还没有选'), x.model ? h('div', { class: 'vd-m' }, x.model) : null]),
                h('td', null, [x.usable ? h('span', { class: 'vd-ok' }, t('可以用')) : h('span', { class: 'vd-warn' }, t('不能用')), x.note ? h('div', { class: 'vd-m' }, x.note) : null, x.usable && x.kind === 'image' ? h('div', { class: 'vd-m' }, x.caps.imageRefs ? t('支持参考图') : t('不支持参考图')) : null, x.usable && x.kind === 'video' ? h('div', { class: 'vd-m' }, t('每次 {a}–{b} 秒', { a: x.caps.minSeconds, b: x.caps.maxSeconds }) + (x.caps.endFrame ? ` · ${t('支持尾帧')}` : '')) : null]),
                h('td', null, [btn(x.usable ? t('更换') : t('去配置'), () => toModels(x.kind), { sm: true, pri: !x.usable })]),
              ])),
            ]),
          ])]),
          h('div', { class: 'vd-note' }, t('没有配置图片和视频服务也能用：上传自己的图片、视频、录音和音乐，照样可以排分镜、加字幕、合成 MP4。改完配置回到这里会自动更新。')),
          h('div', null, [btn(p.value ? t('回到项目') : t('回到首页'), () => { if (p.value) page.value = 'project'; else home(); }, { pri: true })]),
        ];
      }

      const navInfo = computed(() => {
        const q = p.value;
        if (!q) return {};
        const { items, missing } = q.timeline;
        const said = q.shots.filter((s) => s.narration);
        return {
          story: [t('故事'), q.script ? t('脚本已写好') : t('写脚本、拆分镜'), q.shots.length > 0],
          refs: [t('角色与场景'), q.refs.length ? t('{n} 个', { n: q.refs.length }) : t('可以跳过'), q.refs.length > 0 && q.refs.every((r) => r.imageId)],
          shots: [t('分镜画面'), q.shots.length ? t('{a} / {b} 镜有画面', { a: items.length, b: q.shots.length }) : t('还没有镜头'), items.length > 0 && !missing.length],
          sound: [t('声音'), said.length ? t('{a} / {b} 镜已配音', { a: said.filter((s) => s.voice).length, b: said.length }) : t('旁白、字幕、配乐'), said.length > 0 && said.every((s) => s.voice && !s.voiceStale)],
          film: [t('成片'), q.exports.length ? t('已导出 {n} 次', { n: q.exports.length }) : t('合成 MP4'), q.exports.length > 0],
        };
      });

      return () => {
        const inProject = page.value === 'project' && p.value;
        const views = { story: viewStory, refs: viewRefs, shots: viewShots, sound: viewSound, film: viewFilm };
        const content = page.value === 'models' ? viewModels() : inProject ? views[step.value]() : viewHome();
        const off1 = meta.value ? meta.value.models.filter((m) => !m.usable && m.kind !== 'music').length : 0;
        return h('div', { class: 'vd', 'data-test': 'video-director' }, [
          h('div', { class: 'vd-top' }, [
            hostBack ? h(hostBack) : h('button', { type: 'button', class: 'vd-back', 'aria-label': t('返回上一步'), onClick: () => history.back() }, '‹'),
            h('strong', null, p.value ? p.value.title : t('视频导演台')),
            p.value ? link(t('全部片子'), home) : null,
            h('span', { class: 'sp' }),
            liveJobs.value.length ? h('span', { class: 'vd-m' }, [h('span', { class: 'vd-spin' }), t('正在生成 {n} 项', { n: liveJobs.value.length })]) : null,
            btn(off1 ? t('模型（{n} 项没配置）', { n: off1 }) : t('模型'), () => { page.value = 'models'; void loadMeta(); }, { sm: true, test: 'models-open' }),
          ]),
          h('div', { class: 'vd-body' }, [
            inProject ? h('nav', { class: 'vd-nav', 'aria-label': t('制作步骤') }, STEPS.map((k, i) => { const [a, b, ok] = navInfo.value[k]; return h('button', { type: 'button', key: k, class: k === step.value ? 'on' : '', 'aria-current': k === step.value ? 'step' : undefined, 'data-step': k, onClick: () => go(k) }, [h('i', { class: ok ? 'ok' : '' }, ok ? '✓' : String(i + 1)), h('span', null, a), h('small', null, b)]); })) : null,
            h('main', { class: 'vd-main', key: page.value + step.value }, [h('div', { class: 'vd-wrap' }, content)]),
          ]),
        ]);
      };
    },
  });
}

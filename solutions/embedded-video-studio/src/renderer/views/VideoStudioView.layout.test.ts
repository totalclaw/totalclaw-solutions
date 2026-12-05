/**
 * 按钮行不许顶破卡片（2026-08-06 用户第 N 次反馈「这怎么还超出？」）。
 *
 * 复发原因固定：动作行是 flex 但没写 flex-wrap，行内按钮又统一 `flex: 0 0 auto`
 * ——两者叠加后容器的 min-content 宽度 = 所有按钮宽度之和，永远压不下去，
 * 面板一窄就横向溢出。发布按钮还会在运行时换成更长的阶段文案（「正在生成
 * 发布文案… 1:05」），把这个临界点进一步提前。
 *
 * 所以约束两条：动作行必须能换行；发布按钮的文字必须能省略。
 */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const SRC = readFileSync(join(__dirname, 'VideoStudioView.vue'), 'utf-8');
const STYLE = SRC.slice(SRC.indexOf('<style'));

/** 取某个类选择器的规则体（单行 CSS 写法，本文件通用）。 */
function ruleOf(selector: string): string {
  const idx = STYLE.indexOf(`\n${selector} {`);
  expect(idx, `找不到样式规则 ${selector}`).toBeGreaterThan(0);
  const start = idx + selector.length + 3;
  return STYLE.slice(start, STYLE.indexOf('}', start));
}

/** 横向排按钮、且会被窄面板挤到的行。新增动作行请一并登记。 */
const ACTION_ROWS = ['.submit-bar', '.submit-actions', '.publish-confirm-actions', '.preview-actions'];

describe('动作行溢出护栏', () => {
  for (const selector of ACTION_ROWS) {
    it(`${selector} 必须允许换行`, () => {
      const rule = ruleOf(selector);
      expect(rule, `${selector} 不是 flex 行，护栏名单该更新了`).toContain('display: flex');
      expect(rule, `${selector} 缺 flex-wrap，窄面板下按钮会溢出卡片`).toMatch(/flex-wrap:\s*wrap/);
    });
  }

  it('阶段计时器必须在卸载时清理（否则写已销毁组件的 ref）', () => {
    const idx = SRC.indexOf('onBeforeUnmount(');
    expect(idx, '找不到 onBeforeUnmount').toBeGreaterThan(0);
    const block = SRC.slice(idx, SRC.indexOf('});', idx));
    expect(block, 'onBeforeUnmount 未清 publishStageTimer').toContain('publishStageTimer');
  });

  it('发布按钮的阶段文案必须可省略（运行时会变长）', () => {
    const rule = ruleOf('.publish-video-button > span');
    expect(rule, '缺省略号处理').toContain('text-overflow: ellipsis');
    expect(rule, '缺宽度上限').toMatch(/max-width:/);
    // 省略只在文字被单独包一层时才生效，模板里必须真的包了
    const tpl = SRC.slice(0, SRC.indexOf('<style'));
    const labels = tpl.match(/<span>\{\{ publishing && publishStageText/g) || [];
    expect(labels.length, '发布按钮文案未包 <span>，max-width 不会生效').toBeGreaterThanOrEqual(3);
  });
});

/**
 * 2.0.27 测试报告 #26：「本地图片与成片」那行格式不对、遮罩后面的框叠在一起。
 *  - 费用说明 .preview-source 原来没有任何样式：贴着弹窗左边、粗体和说明挤成一行；
 *  - 弹窗是固定 5 行的 grid，多出「未选素材」提示 + 费用说明后，指令框掉进 auto 行、费用说明占了 1fr 行；
 *  - 滚动容器 padding-top 让吸顶进度面板停在离顶 34px，上面那条缝里滚过去的卡片和同组页签挤在一起；
 *    界面主题没有毛玻璃，82% 透明的进度面板透出下面的表单文字；右侧说明栏 top:0 吸顶，上半截压在进度面板底下。
 */
describe('制作方案预览与吸顶层不重叠（2.0.27 #26）', () => {
  it('费用说明有自己的样式：在内容区留白里，标题与说明分行', () => {
    const rule = ruleOf('.preview-source');
    expect(rule).toContain('display: grid');
    expect(rule).toMatch(/margin: 14px 24px 0/);
  });

  it('预览弹窗按内容纵向排，指令框占剩余高度，不靠固定行数', () => {
    const rule = ruleOf('.preview-dialog');
    expect(rule).toContain('flex-direction: column');
    expect(rule).not.toContain('grid-template-rows');
    expect(ruleOf('.preview-dialog > .prompt-preview')).toContain('flex: 1 1 auto');
  });

  it('滚动容器不留 padding-top；进度面板贴顶吸住，界面主题下不透明', () => {
    expect(ruleOf('.video-studio-page')).toMatch(/padding: 0 28px 40px/);
    expect(ruleOf('.job-progress-panel')).toMatch(/position: sticky; top: 0;/);
    expect(STYLE).toMatch(/:root\[data-ui-theme\] \.job-progress-panel \{ background: color-mix\(in srgb, var\(--color-bg-card\)/);
  });

  it('右侧说明栏吸顶时让开进度面板（高度实时量）', () => {
    expect(ruleOf('.studio-aside')).toContain('top: calc(var(--vsv-progress-h, 0px) + 14px)');
    const tpl = SRC.slice(0, SRC.indexOf('<style'));
    expect(tpl).toContain(`'--vsv-progress-h': \`\${progressPanelHeight}px\``);
    expect(tpl).toContain('ref="progressPanelEl"');
    expect(SRC).toContain('new ResizeObserver(measure)');
  });
});

/**
 * 6.0 B-228：底部操作条一进页面就吸底，正好压住第 1 步的标题和输入框；页头 / 右栏露内部 id。
 */
describe('底部操作条不压第 1 步、页面不露内部 id（6.0 B-228）', () => {
  const TPL = SRC.slice(0, SRC.indexOf('<style'));

  it('默认不吸底，第 1 步整块滚出视口后才浮起', () => {
    expect(ruleOf('.submit-bar')).not.toContain('sticky');
    expect(ruleOf('.submit-bar.is-floating')).toMatch(/position: sticky; bottom: 10px;/);
    expect(TPL).toContain(`:class="{ 'is-floating': submitBarFloating }"`);
    expect(TPL).toContain('ref="firstFormCardEl"');
    expect(SRC).toContain('new IntersectionObserver(');
  });

  it('模板里不出现方案 / 技能的内部 id（脚本里发给 agent 的指令可以有）', () => {
    expect(SRC.slice(0, SRC.indexOf('<script'))).not.toMatch(/totalclaw-video-studio/);
  });
});

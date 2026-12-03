<template>
  <div class="rx-tab" data-test="rx-tab-format-body">
    <div class="ch-card">
      <h4>{{ $t('目标平台与画幅') }}</h4>
      <div class="ch-form inline">
        <label class="ch-field">
          <span>{{ $t('发到哪个平台') }}</span>
          <select v-model="project.platform" class="ch-in" data-test="rx-platform">
            <option v-for="id in PLATFORM_OPTIONS" :key="id" :value="id">{{ id === 'generic' ? $t('通用') : platformName(id) }}</option>
          </select>
        </label>
      </div>
      <div class="rx-aspects" role="radiogroup" :aria-label="$t('画幅')">
        <button
          v-for="a in ASPECTS"
          :key="a"
          type="button"
          class="rx-aspect"
          :class="{ on: project.aspect === a }"
          :data-test="`rx-aspect-${a}`"
          @click="setAspect(a)"
        >
          <span class="box" :style="boxStyle(a)"></span>
          <b>{{ a }}</b>
          <small>{{ aspectHint(a) }}</small>
          <em v-if="RECOMMENDED_ASPECT[project.platform] === a">{{ $t('推荐') }}</em>
        </button>
      </div>
      <p class="ch-note">{{ $t('换画幅后镜头会按「画幅重构」方式重新铺：横屏素材转竖屏默认模糊背景填充；在「分镜台本」里可逐镜改成裁切铺满并拖动画面中心。') }}</p>
      <p class="ch-note">
        {{ $t('安全区（预览里的虚线框）：{p0} 的头像、点赞栏、文案区会盖住画面边缘，标题、字幕、角标放在框里才不会被挡。', { p0: project.platform === 'generic' ? $t('各平台') : platformName(project.platform) }) }}
      </p>
      <label class="ch-check"><input v-model="project.clean" type="checkbox" data-test="rx-clean" />{{ $t('纯净无框：标题、角标、引导条不画底框，只留描边文字') }}</label>
    </div>

    <div class="ch-card">
      <div class="ch-row">
        <h4>{{ $t('配方（不带素材的样式模板）') }}</h4>
        <span class="grow"></span>
        <button type="button" class="ch-btn sm" data-test="rx-recipe-save" @click="saveRecipe"><i class="ri-save-3-line"></i>{{ $t('把当前样式存成配方') }}</button>
        <button type="button" class="ch-btn sm ghost" @click="importRecipes"><i class="ri-download-2-line"></i>{{ $t('导入') }}</button>
        <button type="button" class="ch-btn sm ghost" :disabled="!listing.recipes.length && !listing.brandKits.length" @click="exportRecipes"><i class="ri-upload-2-line"></i>{{ $t('导出') }}</button>
      </div>
      <p class="ch-muted">{{ $t('配方记住画幅、标题框、字幕样式、配乐与配音设置、图层、调色与转场；套用时不动你的素材、台词和字幕内容。') }}</p>
      <p v-if="!listing.recipes.length" class="ch-empty">{{ $t('还没有配方') }}</p>
      <ul v-else class="ch-list rx-recipes">
        <li v-for="r in listing.recipes" :key="r.id">
          <b>{{ r.name }}</b>
          <small class="ch-muted">{{ r.aspect }} · {{ r.platform === 'generic' ? $t('通用') : platformName(r.platform) }}</small>
          <span class="grow"></span>
          <button type="button" class="ch-btn xs" :data-test="`rx-recipe-apply-${r.id}`" @click="applyRecipe(r.id)">{{ $t('套用') }}</button>
          <button type="button" class="ch-btn xs ghost" :aria-label="$t('删除')" @click="delRecipe(r.id)"><i class="ri-delete-bin-line"></i></button>
        </li>
      </ul>
    </div>

    <div class="ch-card">
      <div class="ch-row">
        <h4>{{ $t('品牌套件') }}</h4>
        <span class="grow"></span>
        <button type="button" class="ch-btn sm" data-test="rx-brand-new" @click="startKit()"><i class="ri-add-line"></i>{{ $t('新建品牌套件') }}</button>
      </div>
      <p class="ch-muted">{{ $t('角标（账号名 / 品牌名 / 小图标）放在安全区的一个角上，底部引导语贴着安全区底边；一键套到任何工程。') }}</p>
      <ul v-if="listing.brandKits.length" class="ch-list rx-recipes">
        <li v-for="k in listing.brandKits" :key="k.id">
          <span class="rx-kit-badge" :style="{ background: k.bg, color: k.color }">{{ k.badgeText || '◆' }}</span>
          <b>{{ k.name }}</b>
          <small class="ch-muted">{{ k.guideText }}</small>
          <span class="grow"></span>
          <button type="button" class="ch-btn xs" :data-test="`rx-brand-apply-${k.id}`" @click="applyKit(k.id)">{{ $t('套用') }}</button>
          <button type="button" class="ch-btn xs ghost" @click="startKit(k)">{{ $t('编辑') }}</button>
          <button type="button" class="ch-btn xs ghost" :aria-label="$t('删除')" @click="delKit(k.id)"><i class="ri-delete-bin-line"></i></button>
        </li>
      </ul>
      <div v-if="kit" class="ch-form rx-kit-form" data-test="rx-brand-form">
        <div class="ch-row wrap">
          <label class="ch-field"><span>{{ $t('名称') }}</span><input v-model="kit.name" class="ch-in" maxlength="40" /></label>
          <label class="ch-field"><span>{{ $t('角标文字') }}</span><input v-model="kit.badgeText" class="ch-in" maxlength="40" :placeholder="$t('如 @你的账号名')" data-test="rx-brand-badge" /></label>
          <label class="ch-field"><span>{{ $t('位置') }}</span>
            <select v-model="kit.corner" class="ch-in">
              <option value="tl">{{ $t('左上') }}</option><option value="tr">{{ $t('右上') }}</option><option value="bl">{{ $t('左下') }}</option><option value="br">{{ $t('右下') }}</option>
            </select>
          </label>
        </div>
        <div class="ch-row wrap">
          <label class="ch-field grow"><span>{{ $t('底部引导语') }}</span><input v-model="kit.guideText" class="ch-in" maxlength="60" :placeholder="$t('如 关注我，每周一个实用技巧')" /></label>
          <label class="ch-field"><span>{{ $t('文字色') }}</span><input v-model="kit.color" type="color" class="ch-in rx-color" /></label>
          <label class="ch-field"><span>{{ $t('底色') }}</span><input v-model="kit.bg" type="color" class="ch-in rx-color" /></label>
          <label class="ch-field"><span>{{ $t('标题框底色') }}</span><input v-model="kit.titleBg" type="color" class="ch-in rx-color" /></label>
        </div>
        <div class="ch-row">
          <button type="button" class="ch-btn sm ghost" @click="pickBadge"><i class="ri-image-add-line"></i>{{ kit.badgeImage ? baseName(kit.badgeImage) : $t('角标小图（可选）') }}</button>
          <button v-if="kit.badgeImage" type="button" class="ch-btn xs ghost" @click="kit.badgeImage = ''">{{ $t('去掉图片') }}</button>
          <span class="grow"></span>
          <button type="button" class="ch-btn sm ghost" @click="kit = null">{{ $t('取消') }}</button>
          <button type="button" class="ch-btn sm pri" data-test="rx-brand-save" @click="saveKit">{{ $t('保存') }}</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { t as i18nT } from '../../../i18n';
import { useHub } from '../console/hubContext';
import { errorMessage, platformName } from '../shared';
import { ASPECTS, CANVAS, RECOMMENDED_ASPECT, type Aspect, type BrandKit, type RemixProject } from '../../../../main/services/creatorHub/remix/model';
import { PLATFORM_OPTIONS, baseName, rx, type RemixListing } from './api';

const props = defineProps<{ project: RemixProject; listing: RemixListing }>();
const emit = defineEmits<{ replace: [p: RemixProject]; reload: [] }>();
const ctx = useHub();

function boxStyle(a: Aspect): Record<string, string> {
  const { w, h } = CANVAS[a];
  const k = 34 / Math.max(w, h);
  return { width: `${Math.round(w * k)}px`, height: `${Math.round(h * k)}px` };
}
function aspectHint(a: Aspect): string {
  return a === '9:16' ? i18nT('竖屏短视频') : a === '3:4' ? i18nT('小红书图文 / 竖版') : a === '4:5' ? i18nT('Instagram / Facebook 信息流') : a === '1:1' ? i18nT('方形') : i18nT('横屏 / YouTube / B 站');
}
function setAspect(a: Aspect): void {
  props.project.aspect = a;
  // 横屏成片默认完整显示；竖屏 / 方形默认模糊背景
  if (a === '16:9') props.project.shots.forEach((s) => { if (s.fit === 'blur') s.fit = 'fit'; });
}

async function saveRecipe(): Promise<void> {
  const name = await ctx.prompt(i18nT('配方名称'), props.project.name);
  if (name === null) return;
  try {
    await rx('save', { project: props.project });
    await rx('recipe.save', { id: props.project.id, name });
    ctx.toast('success', i18nT('已存成配方'));
    emit('reload');
  } catch (e) { ctx.toast('error', errorMessage(e)); }
}
async function applyRecipe(recipeId: string): Promise<void> {
  try {
    await rx('save', { project: props.project });
    emit('replace', await rx<RemixProject>('recipe.apply', { id: props.project.id, recipeId }));
    ctx.toast('success', i18nT('已套用配方'));
  } catch (e) { ctx.toast('error', errorMessage(e)); }
}
async function delRecipe(recipeId: string): Promise<void> {
  if (!(await ctx.confirm(i18nT('删除这个配方？'), { danger: true }))) return;
  await rx('recipe.delete', { recipeId }).catch(() => {});
  emit('reload');
}
async function exportRecipes(): Promise<void> {
  try {
    const r = await rx<{ file: string; recipes: number; brandKits: number }>('recipe.export', {});
    if (r.file) ctx.toast('success', i18nT('已导出 {a} 个配方、{b} 个品牌套件', { a: r.recipes, b: r.brandKits }));
  } catch (e) { ctx.toast('error', errorMessage(e)); }
}
async function importRecipes(): Promise<void> {
  try {
    const r = await rx<{ recipes: number; brandKits: number }>('recipe.import', {});
    if (r.recipes || r.brandKits) {
      ctx.toast('success', i18nT('已导入 {a} 个配方、{b} 个品牌套件', { a: r.recipes, b: r.brandKits }));
      emit('reload');
    }
  } catch (e) { ctx.toast('error', errorMessage(e)); }
}

const kit = ref<BrandKit | null>(null);
function startKit(k?: BrandKit): void {
  kit.value = k ? { ...k } : { id: '', name: '', badgeText: '', badgeImage: '', corner: 'tl', color: '#FFFFFF', bg: '#111111', guideText: '', titleBg: '#E8352E' };
}
async function pickBadge(): Promise<void> {
  const r = await rx<{ paths: string[] }>('pick', { kind: 'image' }).catch(() => ({ paths: [] }));
  if (r.paths[0] && kit.value) kit.value.badgeImage = r.paths[0];
}
async function saveKit(): Promise<void> {
  if (!kit.value) return;
  try {
    await rx('brand.save', { kit: kit.value });
    kit.value = null;
    ctx.toast('success', i18nT('品牌套件已保存'));
    emit('reload');
  } catch (e) { ctx.toast('error', errorMessage(e)); }
}
async function applyKit(kitId: string): Promise<void> {
  try {
    await rx('save', { project: props.project });
    emit('replace', await rx<RemixProject>('brand.apply', { id: props.project.id, kitId }));
    ctx.toast('success', i18nT('已套用品牌套件（在「画布」里可以再拖动）'));
  } catch (e) { ctx.toast('error', errorMessage(e)); }
}
async function delKit(kitId: string): Promise<void> {
  if (!(await ctx.confirm(i18nT('删除这个品牌套件？'), { danger: true }))) return;
  await rx('brand.delete', { kitId }).catch(() => {});
  emit('reload');
}
</script>

<style scoped>
.rx-tab { display: flex; flex-direction: column; gap: 12px; }
.rx-tab h4 { margin: 0 0 8px; font-size: 14px; }
.rx-aspects { display: flex; gap: 8px; flex-wrap: wrap; margin: 8px 0; }
.rx-aspect { position: relative; display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 10px 12px; min-width: 104px; border: 1px solid var(--color-border); border-radius: var(--radius-5); background: var(--color-bg-card); cursor: pointer; }
.rx-aspect.on { border-color: var(--color-brand); box-shadow: 0 0 0 1px var(--color-brand) inset; }
.rx-aspect .box { display: block; border: 2px solid currentColor; border-radius: 3px; opacity: 0.7; }
.rx-aspect small { color: var(--color-text-secondary); font-size: 11px; text-align: center; }
.rx-aspect em { position: absolute; top: 4px; right: 6px; font-style: normal; font-size: 10px; color: var(--color-brand); }
.rx-recipes li { display: flex; align-items: center; gap: 8px; }
.rx-recipes .grow, .ch-row .grow { flex: 1; }
.rx-kit-badge { padding: 2px 8px; border-radius: var(--radius-pill); font-size: 11px; }
.rx-kit-form { margin-top: 10px; padding-top: 10px; border-top: 1px dashed var(--color-border); }
.rx-color { width: 52px; padding: 2px; }
</style>

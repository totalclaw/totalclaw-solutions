<template>
  <Teleport to="body">
    <!-- 关不掉：没对应之前什么都不能做（用户 2026-12-16）。遮罩类名以 -overlay 结尾：内置浏览器看到会让出位置，不会盖在弹窗上面 -->
    <div class="mm-bind-overlay" role="dialog" aria-modal="true" :aria-label="$t('对应你在企业微信里的身份')" data-test="mm-bind-dialog">
      <section ref="boxEl" class="mm-bind" tabindex="-1">
        <header class="mm-bind__head">
          <!-- 2.10.1：不选也能离开工作台（用户「可以不选退出去」）：和页面标题前同一个返回箭头；工作台里照样什么都不能做，直到对应好 -->
          <PageBackButton v-if="!current" :label="$t('返回')" data-test="mm-bind-back" />
          <span class="mm-bind__icon" aria-hidden="true"><i class="ri-user-shared-line"></i></span>
          <h3>{{ current ? $t('更改对应') : $t('对应你在企业微信里的身份') }}</h3>
          <button v-if="current" type="button" class="mm-bind__x" :title="$t('关闭')" :aria-label="$t('关闭')" :disabled="busy" data-test="mm-bind-close" @click="emit('close')"><i class="ri-close-line"></i></button>
        </header>
        <div class="mm-bind__body">
          <p v-if="current" class="mm-bind__desc">{{ $t('登录账号 {name} 现在对应企业微信里的 {person}。改了以后电脑端按新选的这位办理。', { name: accountName, person: currentName || '-' }) }}</p>
          <p v-else class="mm-bind__desc">{{ $t('你登录的是 {name}。会议里的人都来自企业微信组织架构：选出你自己，之后按这个身份收通知、办理会议上的事。对应好之前不能做任何操作。', { name: accountName }) }}</p>
          <p v-if="loading" class="mm-bind__state"><i class="ri-loader-4-line spin" aria-hidden="true"></i>{{ $t('正在加载人员…') }}</p>
          <p v-else-if="loadError" class="ss-note danger"><i class="ri-error-warning-line"></i><span>{{ loadError }}</span></p>
          <!-- 选人与「项目成员」等处同一个组件：按部门分组、可搜索、单选 -->
          <PersonPicker v-else v-model="picked" :people="people.people" :depts="people.depts" :multiple="false" :max-height="340" />
          <p v-if="error" class="ss-note danger" role="alert" data-test="mm-bind-error"><i class="ri-error-warning-line"></i><span>{{ error }}</span></p>
        </div>
        <footer class="mm-bind__foot">
          <button v-if="current" type="button" class="ss-btn ghost" :disabled="busy" @click="emit('close')">{{ $t('取消') }}</button>
          <button type="button" class="ss-btn primary" :disabled="!picked || picked === current || busy" data-test="mm-bind-confirm" @click="confirm">
            <i :class="busy ? 'ri-loader-4-line spin' : 'ri-link'" aria-hidden="true"></i>{{ $t('确认对应') }}
          </button>
        </footer>
      </section>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
/**
 * 2.10.0：在组织里，登录账号对应企业微信组织架构里的哪一位（用户 2026-12-16「进入的时候配置完企业微信架构之后，弹窗要求对应账号和企微的关系，
 * 没对应的话就要限制所有操作，直到对应为止」）。登录账号的身份和权限由企业管理决定，会议里的人用企业微信组织架构；
 * 对应好之后电脑端按这个人办理（identity.bind）。弹窗关不掉；对应好以后只有能进「设置」的人能改。
 * 2.10.1：外框与「催办」弹窗一致，选人换成工作台通用的 PersonPicker（与「项目成员」同一个样子）。
 *   左上角加返回箭头（与页面标题前的同一个 PageBackButton）：不对应也能离开工作台。
 */
import { computed, onMounted, ref } from 'vue';
import { errorMessage, mm } from './shared';
import { loadPeople, type MmPeople } from './meetingUi';
import PersonPicker from './PersonPicker.vue';
import PageBackButton from '../../components/PageBackButton.vue';

/** current：已经对应的人（「系统设置 → 通讯录同步」里管理员更改对应时传；这时弹窗能关） */
const props = defineProps<{ accountName: string; current?: string }>();
const emit = defineEmits<{ (e: 'done', personName: string): void; (e: 'close'): void }>();

const people = ref<MmPeople>({ depts: [], people: [] });
const picked = ref('');
const loading = ref(true);
const loadError = ref('');
const error = ref('');
const busy = ref(false);
const boxEl = ref<HTMLElement | null>(null);

const pickedName = computed(() => people.value.people.find((p) => p.id === picked.value)?.name || '');
const accountName = computed(() => props.accountName || '-');
const currentName = computed(() => people.value.people.find((p) => p.id === props.current)?.name || '');

async function confirm(): Promise<void> {
  if (!picked.value || busy.value) return;
  busy.value = true;
  error.value = '';
  try {
    await mm('identity.bind', { personId: picked.value });
    emit('done', pickedName.value);
  } catch (e) {
    error.value = errorMessage(e);
  } finally {
    busy.value = false;
  }
}

onMounted(async () => {
  boxEl.value?.focus({ preventScroll: true });
  try {
    people.value = await loadPeople();
    if (props.current) picked.value = props.current;
  } catch (e) {
    loadError.value = errorMessage(e);
  } finally {
    loading.value = false;
  }
});
</script>

<style scoped>
/* 外框与 NudgeDialog（催办）同一套：遮罩、圆角、阴影、标题行、按钮靠右 */
.mm-bind:focus { outline: none; }
.mm-bind-overlay {
  position: fixed; inset: 0; z-index: 1000; display: grid; place-items: center; padding: 24px;
  background: color-mix(in srgb, var(--color-bg-overlay) 88%, #101326 12%); backdrop-filter: var(--overlay-blur);
}
.mm-bind {
  width: min(480px, 100%); max-height: calc(100vh - 48px); display: grid; grid-template-rows: auto minmax(0, 1fr) auto;
  border-radius: var(--radius-6); background: var(--color-bg-card); border: 1px solid var(--color-border);
  box-shadow: 0 24px 60px color-mix(in srgb, var(--color-text-primary) 22%, transparent);
}
.mm-bind__head { display: flex; align-items: center; gap: 8px; padding: 14px 18px 0; min-width: 0; }
.mm-bind__head :deep(.page-back) { align-self: center; margin-inline-end: 2px; }
.mm-bind__icon { display: inline-flex; font-size: 18px; color: var(--color-brand); }
.mm-bind__head h3 { flex: 1; margin: 0; font-size: 16px; font-weight: 700; letter-spacing: -.015em; }
.mm-bind__x { width: 30px; height: 30px; display: inline-grid; place-items: center; border: none; border-radius: var(--radius-3); background: transparent; color: var(--color-text-secondary); font-size: 19px; cursor: pointer; flex: none; }
.mm-bind__x:hover { background: var(--color-bg-hover); color: var(--color-text-primary); }
.mm-bind__x:focus-visible { outline: none; box-shadow: var(--mm-ring); }
.mm-bind__body { display: grid; gap: 10px; padding: 8px 18px 4px; overflow-y: auto; min-height: 0; }
.mm-bind__desc { margin: 0; font-size: 12.5px; line-height: 1.6; color: var(--color-text-secondary); }
.mm-bind__state { margin: 4px 0; display: flex; align-items: center; gap: 6px; font-size: 12.5px; color: var(--color-text-secondary); }
.mm-bind__body .ss-note { margin: 0; }
.mm-bind__foot { display: flex; justify-content: flex-end; align-items: center; gap: 8px; padding: 12px 18px 16px; }
.mm-bind__foot .ss-btn { display: inline-flex; align-items: center; gap: 4px; }
.spin { animation: mm-bind-spin 1s linear infinite; }
@keyframes mm-bind-spin { to { transform: rotate(360deg); } }
@media (prefers-reduced-motion: reduce) { .spin { animation: none; } }
</style>

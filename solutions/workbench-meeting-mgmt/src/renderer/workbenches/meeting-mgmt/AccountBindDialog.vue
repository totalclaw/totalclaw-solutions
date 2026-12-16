<template>
  <Teleport to="body">
    <!-- 关不掉：没对应之前什么都不能做（用户 2026-12-16）。遮罩类名以 -overlay 结尾：内置浏览器看到会让出位置，不会盖在弹窗上面 -->
    <div class="mm-bind-overlay" role="dialog" aria-modal="true" :aria-label="$t('对应你在企业微信里的身份')" data-test="mm-bind-dialog">
      <section ref="boxEl" class="mm-bind" tabindex="-1">
        <header class="mm-bind__head">
          <span class="mm-bind__icon" aria-hidden="true"><i class="ri-user-shared-line"></i></span>
          <div>
            <h3>{{ current ? $t('更改对应') : $t('对应你在企业微信里的身份') }}</h3>
            <p v-if="current">{{ $t('登录账号 {name} 现在对应企业微信里的 {person}。改了以后电脑端按新选的这位办理。', { name: accountName, person: currentName || '-' }) }}</p>
            <p v-else>{{ $t('你登录的是 {name}。会议里的人都来自企业微信组织架构：选出你自己，之后按这个身份收通知、办理会议上的事。对应好之前不能做任何操作。', { name: accountName }) }}</p>
          </div>
          <button v-if="current" type="button" class="mm-bind__x" :title="$t('关闭')" :aria-label="$t('关闭')" :disabled="busy" data-test="mm-bind-close" @click="emit('close')"><i class="ri-close-line"></i></button>
        </header>
        <div class="mm-bind__body">
          <input v-model="query" class="mm-bind__search" type="search" :placeholder="$t('搜索姓名')" :disabled="busy" data-test="mm-bind-search" />
          <p v-if="loading" class="mm-bind__state"><i class="ri-loader-4-line spin" aria-hidden="true"></i>{{ $t('正在加载人员…') }}</p>
          <p v-else-if="loadError" class="ss-note danger"><i class="ri-error-warning-line"></i><span>{{ loadError }}</span></p>
          <div v-else class="mm-bind__list" role="listbox" :aria-label="$t('企业微信组织架构')">
            <template v-for="g in groups" :key="g.id">
              <h5>{{ g.name }}</h5>
              <button
                v-for="p in g.people"
                :key="p.id"
                type="button"
                role="option"
                class="mm-bind__row"
                :class="{ on: picked === p.id }"
                :aria-selected="picked === p.id"
                :disabled="busy"
                :data-test="`mm-bind-${p.id}`"
                @click="picked = p.id"
              >
                <span class="mm-av" :style="{ background: avatarOf(p.name).color }">{{ avatarOf(p.name).text }}</span>
                <span class="mm-bind__name">{{ p.name }}</span>
                <small>{{ p.title || '' }}</small>
                <i v-if="picked === p.id" class="ri-check-line mm-bind__tick" aria-hidden="true"></i>
              </button>
            </template>
            <p v-if="!groups.length" class="mm-bind__state">{{ query.trim() ? $t('没有找到这个人') : $t('企业微信组织架构里还没有人') }}</p>
          </div>
          <p v-if="error" class="ss-note danger" role="alert" data-test="mm-bind-error"><i class="ri-error-warning-line"></i><span>{{ error }}</span></p>
        </div>
        <footer class="mm-bind__foot">
          <span class="mm-bind__who">{{ pickedName ? $t('{a} = 企业微信里的 {b}', { a: accountName, b: pickedName }) : $t('先在上面选出你自己') }}</span>
          <button type="button" class="ss-btn primary" :disabled="!picked || busy" data-test="mm-bind-confirm" @click="confirm">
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
 */
import { computed, onMounted, ref } from 'vue';
import { avatarOf, errorMessage, mm } from './shared';
import { groupPeopleByDept, loadPeople, type MmPeople } from './meetingUi';

/** current：已经对应的人（「系统设置 → 通讯录同步」里管理员更改对应时传；这时弹窗能关） */
const props = defineProps<{ accountName: string; current?: string }>();
const emit = defineEmits<{ (e: 'done', personName: string): void; (e: 'close'): void }>();

const people = ref<MmPeople>({ depts: [], people: [] });
const query = ref('');
const picked = ref('');
const loading = ref(true);
const loadError = ref('');
const error = ref('');
const busy = ref(false);
const boxEl = ref<HTMLElement | null>(null);

const groups = computed(() => groupPeopleByDept(people.value, query.value));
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
.mm-bind-overlay { position: fixed; inset: 0; z-index: 1200; display: grid; place-items: center; background: rgba(15, 23, 42, 0.42); padding: 24px; }
.mm-bind { width: min(560px, 100%); max-height: min(720px, calc(100vh - 48px)); display: flex; flex-direction: column; background: var(--ss-surface, #fff); border-radius: 14px; box-shadow: 0 24px 60px rgba(15, 23, 42, 0.28); outline: none; overflow: hidden; }
.mm-bind__head { display: flex; gap: 12px; padding: 18px 20px 12px; border-bottom: 1px solid var(--ss-line, #eef0f4); }
.mm-bind__head > div { flex: 1; min-width: 0; }
.mm-bind__x { flex: none; align-self: flex-start; width: 30px; height: 30px; border: 0; border-radius: 8px; background: none; cursor: pointer; font-size: 18px; color: var(--ss-muted, #64748b); }
.mm-bind__x:hover { background: var(--ss-hover, #f1f5f9); }
.mm-bind__head h3 { margin: 0 0 6px; font-size: 16px; }
.mm-bind__head p { margin: 0; font-size: 13px; line-height: 1.6; color: var(--ss-muted, #64748b); }
.mm-bind__icon { flex: none; width: 36px; height: 36px; border-radius: 10px; display: grid; place-items: center; background: var(--mm-accent-soft, #eef2ff); color: var(--mm-accent, #4f46e5); font-size: 18px; }
.mm-bind__body { display: flex; flex-direction: column; gap: 10px; padding: 14px 20px; min-height: 0; flex: 1; }
.mm-bind__search { height: 34px; padding: 0 10px; border: 1px solid var(--ss-line, #e2e8f0); border-radius: 8px; font-size: 13px; }
.mm-bind__list { overflow: auto; min-height: 160px; max-height: 380px; display: flex; flex-direction: column; gap: 2px; }
.mm-bind__list h5 { margin: 10px 4px 4px; font-size: 12px; font-weight: 600; color: var(--ss-muted, #64748b); }
.mm-bind__row { display: flex; align-items: center; gap: 10px; padding: 7px 10px; border: 1px solid transparent; border-radius: 8px; background: none; text-align: start; cursor: pointer; font-size: 13px; }
.mm-bind__row:hover { background: var(--ss-hover, #f8fafc); }
.mm-bind__row.on { border-color: var(--mm-accent, #4f46e5); background: var(--mm-accent-soft, #eef2ff); }
.mm-bind__row small { color: var(--ss-muted, #64748b); }
.mm-bind__name { font-weight: 600; }
.mm-bind__tick { margin-inline-start: auto; color: var(--mm-accent, #4f46e5); font-size: 16px; }
.mm-bind__state { margin: 8px 4px; font-size: 13px; color: var(--ss-muted, #64748b); display: flex; align-items: center; gap: 6px; }
.mm-bind__foot { display: flex; align-items: center; gap: 12px; padding: 12px 20px 16px; border-top: 1px solid var(--ss-line, #eef0f4); }
.mm-bind__who { flex: 1; min-width: 0; font-size: 13px; color: var(--ss-muted, #64748b); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
</style>

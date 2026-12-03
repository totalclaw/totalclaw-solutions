/**
 * 链接下载 · 作品页只读脚本：不含任何点击 / 提交 / 派发事件 / 读 Cookie 与存储的代码；
 * 在假页面上（happy-dom，位置用桩）读出主内容、图集顺序、封面与作者栏。全是假页面。
 */
import { afterEach, describe, expect, it } from 'vitest';
import { WORK_MEDIA_SCRIPT } from './workScript';

/** 与宿主 embeddedBrowserTabs 的 scriptTriggersInteraction 同一条规则 */
const TRIGGERS = /\.(?:click|submit|requestSubmit)\s*\(|dispatchEvent\s*\(|new\s+(?:Mouse|Pointer|Keyboard|Submit|Input)Event\b/i;
const SENSITIVE = /(?:document\.cookie|localStorage|sessionStorage|indexedDB|navigator\.clipboard|getUserMedia\s*\(|\.value\s*=|fetch\s*\(|XMLHttpRequest)/i;

function rect(el: Element, top: number, left: number, width: number, height: number): void {
  (el as HTMLElement).getBoundingClientRect = () => ({ top, left, width, height, right: left + width, bottom: top + height, x: left, y: top, toJSON() { return {}; } }) as DOMRect;
}
function natural(img: Element, w = 1080, h = 1440): void {
  Object.defineProperty(img, 'naturalWidth', { value: w, configurable: true });
  Object.defineProperty(img, 'naturalHeight', { value: h, configurable: true });
}
const run = () => JSON.parse((0, eval)(WORK_MEDIA_SCRIPT));

afterEach(() => {
  document.head.innerHTML = '';
  document.body.innerHTML = '';
});

describe('WORK_MEDIA_SCRIPT', () => {
  it('只读：不点、不提交、不派发事件、不碰 Cookie / 存储 / 网络', () => {
    expect(TRIGGERS.test(WORK_MEDIA_SCRIPT)).toBe(false);
    expect(SENSITIVE.test(WORK_MEDIA_SCRIPT)).toBe(false);
  });

  it('视频作品：主内容是最大的视频；作者栏取紧挨播放器的主页链接，评论区和固定导航里的不算', () => {
    document.head.innerHTML = '<meta property="og:image" content="https://p.example/cover.jpg"><meta property="og:title" content="周末露营">';
    document.body.innerHTML = `
      <nav><a id="me" href="https://www.douyin.com/user/self">我的主页</a></nav>
      <main>
        <div class="player"><video id="v" src="https://v.example/main.mp4"></video></div>
        <div class="author"><a id="au" href="https://www.douyin.com/user/AAA">测试号小明</a></div>
        <div class="comment-list"><a id="cm" href="https://www.douyin.com/user/BBB">评论的人</a></div>
        <div class="recommend-feed"><video id="r" src="https://v.example/next.mp4"></video></div>
      </main>`;
    rect(document.getElementById('v')!, 80, 100, 400, 700);
    rect(document.getElementById('au')!, 90, 540, 120, 24);
    rect(document.getElementById('cm')!, 200, 540, 120, 24);
    rect(document.getElementById('me')!, 85, 20, 60, 24);
    rect(document.getElementById('r')!, 80, 900, 100, 160);
    (document.querySelector('nav') as HTMLElement).style.position = 'fixed';
    const out = run();
    expect(out.mainType).toBe('video');
    expect(out.items).toEqual([{ type: 'video', src: 'https://v.example/main.mp4' }]);
    expect(out.cover).toBe('https://p.example/cover.jpg');
    expect(out.title).toBe('周末露营');
    expect(out.hints.links).toEqual([['测试号小明', 'https://www.douyin.com/user/AAA']]);
  });

  it('图集 / 轮播：同一排同样大小的按页面顺序；循环复制的、头像、推荐小图不算；没有 og:image 时封面留空', () => {
    document.body.innerHTML = `
      <div class="swiper">
        <div class="slide duplicate"><img id="d" src="https://i.example/3.jpg"></div>
        <div class="slide"><img id="a" src="https://i.example/1.jpg"></div>
        <div class="slide"><img id="b" src="https://i.example/2.jpg"></div>
        <div class="slide"><img id="c" src="https://i.example/3.jpg"></div>
      </div>
      <img id="avatar" src="https://i.example/avatar.jpg" style="border-radius:50%">
      <img id="small" src="https://i.example/thumb.jpg">`;
    for (const [id, left] of [['d', -500], ['a', 100], ['b', 600], ['c', 1100]] as const) {
      const el = document.getElementById(id)!;
      rect(el, 60, left, 480, 640);
      natural(el);
    }
    rect(document.getElementById('avatar')!, 10, 10, 200, 200);
    natural(document.getElementById('avatar')!);
    rect(document.getElementById('small')!, 60, 1700, 90, 120);
    natural(document.getElementById('small')!);
    const out = run();
    expect(out.mainType).toBe('image');
    expect(out.items.map((x: { src: string }) => x.src)).toEqual(['https://i.example/1.jpg', 'https://i.example/2.jpg', 'https://i.example/3.jpg']);
    expect(out.cover).toBe('');
  });

  it('页面上没有能看见的媒体：空结果，不把当前页地址当成媒体或封面', () => {
    document.body.innerHTML = '<video id="v"></video><p>正在加载</p>';
    rect(document.getElementById('v')!, 0, 0, 400, 300);
    const out = run();
    expect(out.items).toEqual([]);
    expect(out.cover).toBe('');
    expect(out.hints.links).toEqual([]);
  });
});

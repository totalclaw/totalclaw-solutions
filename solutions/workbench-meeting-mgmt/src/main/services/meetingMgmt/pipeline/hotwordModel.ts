/**
 * 热词增强模型（2026-12-04）：阿里 FunASR 的 SeACo-Paraformer（中文、带热词模块），我们自己导出的 ONNX，放在自建 CDN
 * （cdn2.taituai.com/meeting-models/asr-meeting-seaco-hotword/，见 setupCheck 的 CDN 直下），只给填了转写术语表的组织用。
 *
 * 为什么要它：同一段远场、带口音的业务汇报，本机几个开源模型都在把同一批行业词听错（漏扫→漏水、错分→出生、签收→轻松），
 * 只靠事后的大模型校对补不回来。SeACo 在识别时就往术语表上靠：这段录音与钉钉的逐字差异 19.7%（FireRedASR2）→ 16.6%。
 * 主转写仍是 FireRedASR2 / SenseVoice；热词模型只提供「术语表里的词」，按位置移植进主转写（glossaryTransplant.ts）。
 *
 * 模型文件固定版本 + 逐文件 SHA-256；运行只要 numpy + onnxruntime + kaldi_native_fbank（worker.py.ts 里的精简推理，
 * 与 FunASR 官方 funasr_onnx 逐字一致）。主模型 MatMul 逐通道 INT8 量化（FunASR 默认的无符号量化会把「千分之十五」听成「千分之十」）。
 */
import { statSync } from 'node:fs';
import { join } from 'node:path';

export const MEETING_HOTWORD_ID = 'asr-meeting-seaco-hotword';
export const HOTWORD_MODEL_DIRNAME = 'seaco-paraformer-zh-hotword-int8-2026-12-04';
export const HOTWORD_MODEL_FILES = [
  { file: 'model_quant.onnx', sha256: '5355403f76052eae1060f6c9a6332681c6725ee65c7603051edd9e4dc367c9a5', bytes: 319232786 },
  { file: 'model_eb.onnx', sha256: '0e68097646913ffaa2677be63a669cd1de956fce0768fd2eee6cbfc2f39465d3', bytes: 34026073 },
  { file: 'tokens.json', sha256: '2b20c2b12572d682afff84ce1c8d560f67b8b32a4c1f21567411d141ed352127', bytes: 93676 },
  { file: 'am.mvn', sha256: '29b3c740a2c0cfc6b308126d31d7f265fa2be74f3bb095cd2f143ea970896ae5', bytes: 11203 },
  { file: 'README.md', sha256: '6ef8426b800fb96f958035b670858eae039d63565f8242c44fd4e3cb58e201ee', bytes: 974 },
] as const;
export const HOTWORD_MODEL_MB = Math.round(HOTWORD_MODEL_FILES.reduce((s, f) => s + f.bytes, 0) / 1048576);

/** 落盘位置：<语音模型目录>/meeting-hotword/<版本名>/ */
export function hotwordModelTargetDir(modelsDir: string): string {
  return join(modelsDir, 'meeting-hotword', HOTWORD_MODEL_DIRNAME);
}

/** 已下好的目录（文件齐、大小对）；没下好 null */
export function hotwordModelReadyDir(modelsDir: string | null | undefined): string | null {
  if (!modelsDir) return null;
  const dir = hotwordModelTargetDir(modelsDir);
  try {
    return HOTWORD_MODEL_FILES.every((f) => statSync(join(dir, f.file)).size === f.bytes) ? dir : null;
  } catch {
    return null;
  }
}

/** 热词模型每个热词最多 10 个字（导出的热词编码器就是这么宽）；条数上限控制显存 / 偏置强度 */
export const HOTWORD_MAX_LEN = 10;
export const HOTWORD_MAX_COUNT = 200;

/**
 * 术语表 → 送进热词模型的热词：去空格、英文字母转小写（模型词表是小写，「D仓」要写成「d仓」才对得上）、
 * 「漏扫率」「签收率」这种以 率 / 量 结尾的指标再加一个去掉尾字的说法（口语里常只说「漏扫」「签收」，实测只给带「率」的认不出后半段的「漏扫」）。
 * 单个字、超过 10 个字的不要（单字会把偏置拉到到处都是）。
 */
export function hotwordsFromGlossary(glossary: readonly string[]): string[] {
  const out: string[] = [];
  const add = (w: string) => {
    const t = w.replace(/\s+/g, '').toLowerCase();
    if (t.length < 2 || t.length > HOTWORD_MAX_LEN || out.includes(t)) return;
    out.push(t);
  };
  for (const g of glossary) {
    add(g);
    const t = g.replace(/\s+/g, '');
    if (t.length >= 3 && /[率量]$/.test(t)) add(t.slice(0, -1));
    if (out.length >= HOTWORD_MAX_COUNT) break;
  }
  return out.slice(0, HOTWORD_MAX_COUNT);
}

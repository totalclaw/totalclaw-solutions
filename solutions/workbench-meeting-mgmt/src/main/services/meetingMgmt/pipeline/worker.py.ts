/**
 * 会议录音批量处理 worker 的 Python 源码：同一进程里常驻转写模型 + CAM++（声纹）。
 * 转写模型二选一：faster-whisper（模型名，如 large-v3），或 sherpa-onnx 的 SenseVoice / FireRedASR2-AED
 * （模型参数写成 `sherpa:{"kind":"sense_voice"|"fire_red_aed","dir":模型目录,"svDir":SenseVoice 目录}`）。
 *
 * 与 localAsrWorker / speakerWorker 用同一套解释器、同一份模型目录与插件目录，区别是：
 *   - 一次请求处理一批切片（按秒给起止），整段 16k wav 用 memmap 打开，切片不落盘、不走 base64；
 *   - 每个切片**单独**转写、单独提 192 维声纹（一批切片一起送进 Whisper 批量计算，但互不拼接）；
 *   - 可以起好几个并行（每个进程线程数由调用方定）。
 *
 * 协议：stdin 每行一个 JSON 请求，stdout 每行一个 `__TC_MM__{...}`。
 *   {"id":1,"op":"run","wav":路径,"slices":[[起,止],...],"asr":true,"emb":true,"lang":"zh","prompt":"..."}
 *     → 每片 {"id":1,"i":序号,"text":..,"lp":..,"ns":..,"emb":[..]|null} ，最后 {"id":1,"done":true}
 *   {"id":2,"op":"detect","wav":路径,"slices":[[起,止],...]} → {"id":2,"done":true,"lang":"zh","prob":0.9}
 *   {"id":3,"op":"overlap","wav":路径} → 至少每秒 {"id":3,"progress":[已扫窗数,总窗数]}，最后 {"id":3,"done":true,"overlaps":[[起,止],...]}
 *   请求里 Python 抛异常 → {"id":..,"done":true,"error":原文,"etype":异常类名}（MemoryError 由 TS 侧按内存不足处理）
 * 加载结果：{"ready":true,...,"asrCode"/"embCode"/"ovlCode":错误码} 或 {"ready":false,"error":..,"code":错误码}，错误码见 _err_code。
 * 热词增强（2026-12-04）：sherpa 参数里带 "hwDir"（SeACo-Paraformer 目录）和 "hotwords"（列表）时，每片转写结果多一个 "hw"
 *   （同一片带热词的转写，TS 侧只取其中的术语移植进主转写，见 glossaryTransplant.ts）；加载失败 ready 里 "hw":false + "hwError"。
 * 这里的字符串只给开发日志看（界面文案在 TS 侧按错误码给中文），所以全用英文。
 */
export const MEETING_WORKER_PY = `
import sys, json, os, re, struct, time, traceback, warnings
from contextlib import contextmanager
warnings.filterwarnings("ignore")
for _s in (sys.stdin, sys.stdout, sys.stderr):
    try:
        if hasattr(_s, "reconfigure"):
            _s.reconfigure(encoding="utf-8", errors="replace")
    except Exception:
        pass

@contextmanager
def _in_dir(d):
    prev = os.getcwd()
    try:
        if d:
            os.chdir(d)
        yield
    finally:
        try:
            os.chdir(prev)
        except Exception:
            pass

def _require_files(d, names):
    for fn in names:
        p = os.path.join(d, fn) if d else fn
        if not os.path.isfile(p) or os.path.getsize(p) <= 0:
            raise FileNotFoundError("model file missing or empty: %s" % p)

# 加载失败的错误码（TS 侧按它分类、决定能不能靠重下修好，不去匹配界面文案）：
#   dll_missing（Windows 缺 VC++ / DLL）/ oom / missing_module（运行组件没装）/ model_file（模型文件缺 / 坏）/ load_failed
def _err_code(e):
    s = "%s: %s" % (type(e).__name__, e)
    if re.search(r"DLL load failed|vcruntime|msvcp|api-ms-win", s, re.I):
        return "dll_missing"
    if isinstance(e, MemoryError) or re.search(r"bad_alloc|out of memory|Cannot allocate memory|paging file", s, re.I):
        return "oom"
    if isinstance(e, ImportError):
        return "missing_module"
    if isinstance(e, FileNotFoundError) or re.search(r"model file missing|No such file|does not exist|failed to open|unable to open|Protobuf|Load model", s, re.I):
        return "model_file"
    return "load_failed"

plugins = sys.argv[1] if len(sys.argv) > 1 else ""
model_name = sys.argv[2] if len(sys.argv) > 2 else ""
models_dir = sys.argv[3] if len(sys.argv) > 3 else ""
campp_path = sys.argv[4] if len(sys.argv) > 4 else ""
# 第二个声纹模型（ERes2NetV2，会议认人更准）：和 CAM++ 共用同一份 fbank 特征，两个都有就两个都算
campp2_path = sys.argv[6] if len(sys.argv) > 6 else ""
# 两人同时说话检测（pyannote segmentation-3.0 int8 ONNX，可选；没下载时为空，不检测重叠）
overlap_path = sys.argv[7] if len(sys.argv) > 7 else ""
threads = int(sys.argv[5]) if len(sys.argv) > 5 and sys.argv[5] else 4

def emit(obj):
    sys.stdout.write("__TC_MM__" + json.dumps(obj, ensure_ascii=False) + "\\n")
    sys.stdout.flush()

# 先加载内置 numpy，再把 py-plugins 追加到 sys.path 末尾：py-plugins 只供 sherpa_onnx /
# kaldi_native_fbank 这类内置包里没有的可选扩展，绝不能抢在标准库与内置 numpy 前面造成同名遮蔽或循环导入。
def _load_numpy():
    # 导入 numpy 之前先把 sys.path 收窄到解释器自身目录（prefix / base_prefix 之下）：
    # 剔除 .pth / 环境变量 / 当前目录等外部注入的路径，避免里面的同名 numbers.py / numpy.py 遮蔽导致循环导入。
    # 必须事前做：numpy 的 C 扩展失败后同一进程里不能再加载第二次，事后重试无效。
    roots = tuple(set(os.path.normcase(os.path.abspath(r)) + os.sep for r in (sys.prefix, sys.base_prefix, sys.exec_prefix, sys.base_exec_prefix) if r))
    inside = lambda p: bool(p) and (os.path.normcase(os.path.abspath(p)) + os.sep).startswith(roots)
    sys.path[:] = [p for p in sys.path if inside(p)]
    nb = sys.modules.get("numbers")
    if nb is not None and not inside(getattr(nb, "__file__", "") or ""):
        sys.modules.pop("numbers", None)
    try:
        import numpy as m
        return m, None, None
    except Exception as e:
        return None, e, traceback.format_exc()[-1500:]

np, _np_err, _np_tb = _load_numpy()
if np is None:
    np_file = getattr(sys.modules.get("numpy"), "__file__", None)
    detail = "exe=%s | py=%s | np_file=%s | sys.path=%s | tb=%s" % (
        sys.executable, sys.version.split()[0], np_file, sys.path[:8], _np_tb,
    )
    emit({"ready": False, "error": "numpy unavailable: %s" % _np_err, "code": "numpy", "detail": detail})
    sys.exit(0)

if plugins and plugins not in sys.path:
    sys.path.append(plugins)

# Windows：python-build-standalone 只带 vcruntime140.dll，不含 msvcp140*.dll；
# 若系统 System32\msvcp140.dll < 14.40，MSVC 14.44 编译的 onnxruntime / ctranslate2 会在首个
# std::mutex::lock() 触发 0xC0000005（无 stderr）。优先预载同运行时 _internal / native\bin 随包
# 的 msvcp140*.dll，并预载 sherpa_onnx 自带 onnxruntime.dll 防 System32\onnxruntime.dll 抢占。
if os.name == "nt":
    try:
        import ctypes
        _py_dir = os.path.dirname(os.path.abspath(sys.executable))
        _dist_dir = os.path.dirname(_py_dir)
        for _d in (_py_dir, os.path.join(_dist_dir, "_internal"), os.path.join(_dist_dir, "native", "bin")):
            if os.path.isfile(os.path.join(_d, "msvcp140.dll")):
                for _dll in ("msvcp140.dll", "msvcp140_1.dll", "msvcp140_2.dll", "msvcp140_atomic_wait.dll", "concrt140.dll"):
                    _p = os.path.join(_d, _dll)
                    if os.path.isfile(_p):
                        try:
                            ctypes.WinDLL(_p)
                        except OSError:
                            pass
                break
        if plugins and model_name.startswith("sherpa:"):
            _sh_ort = os.path.join(plugins, "sherpa_onnx", "lib", "onnxruntime.dll")
            if os.path.isfile(_sh_ort):
                try:
                    ctypes.WinDLL(_sh_ort)
                except OSError:
                    pass
    except Exception:
        pass

asr = None
asr_err = None
asr_code = None
sv_err = None
sherpa = None
sherpa_kind = None
sherpa_sv = None  # FireRedASR2 的兜底：同一片 SenseVoice 也转一遍，FireRed 漏字 / 复读 / 噪声里跑飞时用它
_hw_cfg = ("", [])  # 热词增强（SeACo-Paraformer）：模型目录与热词，见 SeacoHotword
sv_lang = "auto"
if model_name.startswith("sherpa:"):
    try:
        cfg = json.loads(model_name[len("sherpa:"):])
        _hw_cfg = (cfg.get("hwDir") or "", cfg.get("hotwords") or [])
        sherpa_kind = cfg.get("kind")
        d = cfg.get("dir") or ""
        _cfg_lang = (cfg.get("lang") or "auto").strip().lower()
        sv_lang = _cfg_lang if _cfg_lang in ("zh", "yue", "en", "ja", "ko", "auto") else "auto"
        import sherpa_onnx
        if sherpa_kind == "sense_voice":
            _require_files(d, ("model.int8.onnx", "tokens.txt"))
            with _in_dir(d):
                sherpa = sherpa_onnx.OfflineRecognizer.from_sense_voice(
                    model="model.int8.onnx", tokens="tokens.txt",
                    num_threads=threads, use_itn=True, language=sv_lang)
        elif sherpa_kind == "fire_red_aed":
            _require_files(d, ("encoder.int8.onnx", "decoder.int8.onnx", "tokens.txt"))
            with _in_dir(d):
                sherpa = sherpa_onnx.OfflineRecognizer.from_fire_red_asr(
                    encoder="encoder.int8.onnx", decoder="decoder.int8.onnx",
                    tokens="tokens.txt", num_threads=threads)
            sv_dir = cfg.get("svDir") or ""
            if sv_dir:
                try:
                    _require_files(sv_dir, ("model.int8.onnx", "tokens.txt"))
                    with _in_dir(sv_dir):
                        sherpa_sv = sherpa_onnx.OfflineRecognizer.from_sense_voice(
                            model="model.int8.onnx", tokens="tokens.txt",
                            num_threads=max(2, threads // 2), use_itn=True, language=sv_lang)
                except Exception as e_sv:
                    sherpa_sv = None
                    sv_err = "sense_voice fallback unavailable: %s" % e_sv
        else:
            raise RuntimeError("unknown sherpa model kind: %s" % sherpa_kind)
    except Exception as e:
        sherpa = None
        asr_err = "sherpa model unavailable: %s" % e
        asr_code = _err_code(e)
    model_name_for_whisper = ""
else:
    model_name_for_whisper = model_name
if model_name_for_whisper:
    try:
        import ctranslate2
        from faster_whisper import WhisperModel
        device = "cuda" if ctranslate2.get_cuda_device_count() else "cpu"
        compute = "int8" if device == "cpu" and "int8" in ctranslate2.get_supported_compute_types("cpu") else "auto"
        last = None
        for root in ([models_dir, None] if models_dir else [None]):
            try:
                kw = dict(device=device, compute_type=compute, cpu_threads=threads, local_files_only=True)
                if root:
                    kw["download_root"] = root
                asr = WhisperModel(model_name_for_whisper, **kw)
                break
            except Exception as e:
                last = e
        if asr is None:
            asr_err = "model not cached (%s): %s" % (model_name_for_whisper, last)
            asr_code = _err_code(last) if last is not None else "model_file"
            if asr_code == "load_failed":
                asr_code = "model_file"
    except Exception as e:
        asr_err = "faster-whisper unavailable: %s" % e
        asr_code = _err_code(e)

emb_model = None
emb_model2 = None
emb_err = None
emb_code = None
fbank_impl = None
if campp_path or campp2_path:
    try:
        import onnxruntime as ort
        so = ort.SessionOptions()
        so.intra_op_num_threads = 2
        so.inter_op_num_threads = 1
        if campp_path:
            cdir, cbase = os.path.dirname(campp_path), os.path.basename(campp_path)
            _require_files(cdir, (cbase,))
            with _in_dir(cdir):
                emb_model = ort.InferenceSession(cbase, sess_options=so, providers=["CPUExecutionProvider"])
        if campp2_path:
            try:
                c2dir, c2base = os.path.dirname(campp2_path), os.path.basename(campp2_path)
                _require_files(c2dir, (c2base,))
                with _in_dir(c2dir):
                    emb_model2 = ort.InferenceSession(c2base, sess_options=so, providers=["CPUExecutionProvider"])
            except Exception as e2:
                emb_err = "speaker model 2 unavailable: %s" % e2
                emb_code = _err_code(e2)
        try:
            import kaldi_native_fbank as knf
            fbank_impl = "knf"
        except Exception:
            fbank_impl = "numpy"
    except Exception as e:
        emb_err = "speaker model unavailable: %s" % e
        emb_code = _err_code(e)

ovl_model = None
ovl_err = None
ovl_code = None
if overlap_path:
    try:
        import onnxruntime as ort
        so_ovl = ort.SessionOptions()
        so_ovl.intra_op_num_threads = max(1, min(4, threads))
        so_ovl.inter_op_num_threads = 1
        odir, obase = os.path.dirname(overlap_path), os.path.basename(overlap_path)
        _require_files(odir, (obase,))
        with _in_dir(odir):
            ovl_model = ort.InferenceSession(obase, sess_options=so_ovl, providers=["CPUExecutionProvider"])
    except Exception as e:
        ovl_err = "overlap model unavailable: %s" % e
        ovl_code = _err_code(e)

# ── 热词增强：SeACo-Paraformer（FunASR，ONNX）。只用 numpy + onnxruntime + kaldi_native_fbank，
#    与官方 funasr_onnx 的 SeacoParaformer 逐字一致（2026-12-04 本机对照 52 块全同）。主转写照旧，它只给「术语表里的词」 ──
class SeacoHotword:
    MAX_HW_LEN = 10

    def __init__(self, model_dir, threads):
        import onnxruntime as ort
        import kaldi_native_fbank as _knf
        self.knf = _knf
        _require_files(model_dir, ("model_quant.onnx", "model_eb.onnx", "tokens.json", "am.mvn"))
        so = ort.SessionOptions()
        so.intra_op_num_threads = threads
        so.inter_op_num_threads = 1
        with _in_dir(model_dir):
            self.bb = ort.InferenceSession("model_quant.onnx", sess_options=so, providers=["CPUExecutionProvider"])
            self.eb = ort.InferenceSession("model_eb.onnx", sess_options=so, providers=["CPUExecutionProvider"])
            with open("tokens.json", encoding="utf-8") as f:
                self.tokens = json.load(f)
            self.cmvn = self._load_cmvn("am.mvn")
        self.vocab = {t: i for i, t in enumerate(self.tokens)}
        self.unk = len(self.tokens) - 1
        o = _knf.FbankOptions()
        o.frame_opts.samp_freq = 16000
        o.frame_opts.dither = 0.0
        o.frame_opts.window_type = "hamming"
        o.frame_opts.frame_shift_ms = 10.0
        o.frame_opts.frame_length_ms = 25.0
        o.mel_opts.num_bins = 80
        o.energy_floor = 0
        o.frame_opts.snip_edges = True
        self.opts = o
        self._hw_key = None
        self._hw_embed = None

    @staticmethod
    def _load_cmvn(path):
        with open(path, encoding="utf-8") as f:
            lines = [l for l in f.readlines() if l.split()]
        means, vars_ = [], []
        for i, l in enumerate(lines):
            it = l.split()
            nxt = lines[i + 1].split() if i + 1 < len(lines) else []
            if it[0] == "<AddShift>" and nxt and nxt[0] == "<LearnRateCoef>":
                means = nxt[3:len(nxt) - 1]
            elif it[0] == "<Rescale>" and nxt and nxt[0] == "<LearnRateCoef>":
                vars_ = nxt[3:len(nxt) - 1]
        return np.array([means, vars_], dtype=np.float64)

    def _feats(self, audio):
        fb = self.knf.OnlineFbank(self.opts)
        fb.accept_waveform(16000, (audio * 32768.0).tolist())
        fb.input_finished()
        n = fb.num_frames_ready
        if n == 0:
            return None
        x = np.stack([fb.get_frame(i) for i in range(n)]).astype(np.float32)
        # LFR：7 帧拼 1 帧、步长 6（左补 3 帧首帧，末尾不够用末帧补）；再按 am.mvn 归一化
        m, st = 7, 6
        T = x.shape[0]
        t_lfr = int(np.ceil(T / st))
        x = np.vstack([np.tile(x[0], ((m - 1) // 2, 1)), x])
        T += (m - 1) // 2
        rows = []
        for i in range(t_lfr):
            if m <= T - i * st:
                rows.append(x[i * st:i * st + m].reshape(-1))
            else:
                fr = x[i * st:].reshape(-1)
                rows.append(np.hstack([fr] + [x[-1]] * (m - (T - i * st))))
        f = np.vstack(rows).astype(np.float32)
        d = f.shape[1]
        return ((f + self.cmvn[0:1, :d]) * self.cmvn[1:2, :d]).astype(np.float32)

    def _bias(self, hotwords):
        key = tuple(hotwords)
        if key == self._hw_key:
            return self._hw_embed
        hws = [h[:self.MAX_HW_LEN] for h in hotwords if h]
        lens = [len(h) - 1 for h in hws] + [0]
        ids = [[self.vocab.get(c, self.unk) for c in h] for h in hws] + [[1]]
        pad = np.zeros((len(ids), self.MAX_HW_LEN), dtype=np.int32)
        for i, r in enumerate(ids):
            pad[i, :len(r)] = r
        emb = self.eb.run(None, {self.eb.get_inputs()[0].name: pad})[0]
        emb = emb.transpose(1, 0, 2)[np.arange(len(ids)), np.array(lens)]
        self._hw_key, self._hw_embed = key, emb.astype(np.float32)
        return self._hw_embed

    def __call__(self, audio, hotwords):
        f = self._feats(np.asarray(audio, dtype=np.float32))
        if f is None or f.shape[0] < 1:
            return ""
        out = self.bb.run(None, {"speech": f[None], "speech_lengths": np.array([f.shape[0]], dtype=np.int32), "bias_embed": self._bias(hotwords)[None]})
        ids = [i for i in out[0][0].argmax(-1).tolist() if i not in (0, 2)]
        n = int(np.asarray(out[1]).reshape(-1)[0]) - 1  # predictor_bias = 1
        toks = [self.tokens[i] for i in ids][:max(0, n)]
        return "".join(t.replace("@@", "") for t in toks if t not in ("<s>", "</s>", "<unk>", "<blank>"))

seaco = None
hw_err = None
hw_words = [str(w) for w in (_hw_cfg[1] or []) if w][:200]
if _hw_cfg[0] and hw_words:
    try:
        seaco = SeacoHotword(_hw_cfg[0], max(1, min(4, threads)))
    except Exception as e:
        seaco = None
        hw_err = "hotword model unavailable: %s" % e

has_asr = asr is not None or sherpa is not None
if model_name and not has_asr and not (campp_path or campp2_path):
    emit({"ready": False, "error": asr_err, "code": asr_code or "load_failed"})
    sys.exit(0)

# ── 16k 单声道 16 位 wav：memmap 打开，切片直接取 ──
_pcm_cache = {}
def open_pcm(path):
    if path in _pcm_cache:
        return _pcm_cache[path]
    size = os.path.getsize(path)
    with open(path, "rb") as f:
        head = f.read(12)
        if head[:4] != b"RIFF" or head[8:12] != b"WAVE":
            raise ValueError("not a wav file")
        fmt = None
        pos = 12
        while pos + 8 <= size:
            f.seek(pos)
            ch = f.read(8)
            cid = ch[:4]
            csize = struct.unpack("<I", ch[4:8])[0]
            if cid == b"fmt ":
                fmt = f.read(min(csize, 40))
            elif cid == b"data":
                off = pos + 8
                avail = size - off
                n = avail if (csize == 0 or csize == 0xFFFFFFFF or csize > avail) else csize
                if fmt is None:
                    raise ValueError("wav without fmt")
                chs = struct.unpack("<H", fmt[2:4])[0]
                sr = struct.unpack("<I", fmt[4:8])[0]
                bits = struct.unpack("<H", fmt[14:16])[0]
                if chs != 1 or sr != 16000 or bits != 16:
                    raise ValueError("wav must be 16k mono s16")
                mm = np.memmap(path, dtype="<i2", mode="r", offset=off, shape=(n // 2,))
                _pcm_cache.clear()
                _pcm_cache[path] = mm
                return mm
            pos += 8 + csize + (csize % 2)
    raise ValueError("wav without data chunk")

def cut(pcm, s, e):
    a = max(0, int(s * 16000))
    b = min(len(pcm), int(e * 16000))
    return np.asarray(pcm[a:b], dtype=np.float32) / 32768.0

# ── 两人同时说话：pyannote segmentation-3.0 按 10 秒窗 / 2.5 秒步扫全程，powerset 输出里「两人」三类的概率相加，
#    各窗平均后 > thr 的连续帧（≥ min_sec）记为重叠区间。帧移 270 采样点（16.9ms），与模型元数据一致。
def detect_overlaps(pcm, min_sec=0.1, thr=0.5, on_step=None):
    win, step, shift = 160000, 40000, 270
    n = len(pcm)
    if ovl_model is None or n < 16000:
        return []
    nf = n // shift + 2
    acc = np.zeros(nf)
    cnt = np.zeros(nf)
    starts = list(range(0, max(1, n - win) + 1, step))
    if starts[-1] + win < n:
        starts.append(n - win)
    in_name = ovl_model.get_inputs()[0].name
    for si, st in enumerate(starts):
        x = np.asarray(pcm[st:st + win], dtype=np.float32) / 32768.0
        if len(x) < win:
            x = np.pad(x, (0, win - len(x)))
        p = np.exp(ovl_model.run(None, {in_name: x[None, None, :]})[0][0])
        two = p[:, 4:].sum(axis=1)
        k = np.arange(len(two)) + int(round(st / shift))
        ok = k < nf
        acc[k[ok]] += two[ok]
        cnt[k[ok]] += 1
        if on_step is not None:
            on_step(si + 1, len(starts))
    cnt[cnt == 0] = 1
    pred = (acc / cnt) > thr
    fr = shift / 16000.0
    out = []
    i = 0
    while i < nf:
        if pred[i]:
            j = i
            while j < nf and pred[j]:
                j += 1
            if (j - i) * fr >= min_sec:
                out.append([round(i * fr, 3), round(min(j * fr, n / 16000.0), 3)])
            i = j
        else:
            i += 1
    return out

# ── 声纹：Kaldi fbank（与 speakerWorker 同参数）→ CAM++ ──
def _fbank_numpy(audio):
    # Kaldi 兼容的 80 维 fbank（kaldi_native_fbank 不在时兜底）：25ms 窗 / 10ms 移，去直流，预加重 0.97，povey 窗，512 点 FFT
    frame_len, shift, nfft = 400, 160, 512
    if len(audio) < frame_len:
        return np.zeros((0, 80), dtype=np.float32)
    n = 1 + (len(audio) - frame_len) // shift
    idx = np.arange(frame_len)[None, :] + shift * np.arange(n)[:, None]
    frames = audio[idx].astype(np.float64)
    frames = frames - frames.mean(axis=1, keepdims=True)
    pre = np.concatenate([frames[:, :1] * (1 - 0.97), frames[:, 1:] - 0.97 * frames[:, :-1]], axis=1)
    win = np.power(0.5 - 0.5 * np.cos(2 * np.pi * np.arange(frame_len) / (frame_len - 1)), 0.85)
    spec = np.abs(np.fft.rfft(pre * win, n=nfft)) ** 2
    def mel(f):
        return 1127.0 * np.log(1.0 + f / 700.0)
    lo, hi = mel(20.0), mel(8000.0)
    centers = np.linspace(lo, hi, 82)
    fft_mel = mel(np.arange(nfft // 2 + 1) * 16000.0 / nfft)
    bank = np.zeros((80, nfft // 2 + 1))
    for m in range(80):
        l, c, r = centers[m], centers[m + 1], centers[m + 2]
        up = (fft_mel - l) / (c - l)
        down = (r - fft_mel) / (r - c)
        bank[m] = np.maximum(0, np.minimum(up, down))
    feats = np.log(np.maximum(spec @ bank.T, 1e-12))
    return feats.astype(np.float32)

def fbank(audio):
    if fbank_impl == "knf":
        opts = knf.FbankOptions()
        opts.frame_opts.dither = 0
        opts.frame_opts.snip_edges = True
        opts.frame_opts.samp_freq = 16000
        opts.mel_opts.num_bins = 80
        opts.mel_opts.high_freq = 0
        f = knf.OnlineFbank(opts)
        f.accept_waveform(16000, audio.tolist())
        f.input_finished()
        if f.num_frames_ready == 0:
            return np.zeros((0, 80), dtype=np.float32)
        return np.stack([f.get_frame(i) for i in range(f.num_frames_ready)])
    return _fbank_numpy(audio)

def _run_emb(model, m):
    v = model.run(None, {model.get_inputs()[0].name: m[np.newaxis].astype(np.float32)})[0].reshape(-1)
    norm = float(np.linalg.norm(v))
    if not np.isfinite(v).all() or norm < 1e-8:
        return None
    return [round(float(x), 6) for x in (v / norm)]

def _run_emb_batch(model, feats_list, digits=4):
    """同长 fbank 窗口批量过声纹模型（每批最多 64 窗）；不支持动态 batch 的模型自动退回逐窗。"""
    if model is None or not feats_list:
        return []
    in_name = model.get_inputs()[0].name
    out_all = []
    for pos in range(0, len(feats_list), 64):
        chunk = feats_list[pos:pos + 64]
        try:
            arr = np.stack(chunk, axis=0).astype(np.float32)
            arr = arr - arr.mean(axis=1, keepdims=True)
            vecs = model.run(None, {in_name: arr})[0]
            norms = np.linalg.norm(vecs, axis=1, keepdims=True)
            for row, n in zip(vecs, norms.reshape(-1)):
                if not np.isfinite(row).all() or float(n) < 1e-8:
                    out_all.append(None)
                else:
                    out_all.append([round(float(x), digits) for x in (row / float(n))])
        except Exception:
            for m in chunk:
                m0 = m - m.mean(axis=0, keepdims=True)
                v = _run_emb(model, m0)
                out_all.append([round(x, digits) for x in v] if v is not None else None)
    return out_all

def embeddings(audio):
    """(CAM++ 声纹, ERes2NetV2 声纹)：同一份 fbank（去均值）送进两个模型；哪个模型没有就是 None"""
    if (emb_model is None and emb_model2 is None) or len(audio) < 16000 * 0.3:
        return None, None
    m = fbank(audio)
    if len(m) < 10:
        return None, None
    m = m - m.mean(axis=0, keepdims=True)
    return (_run_emb(emb_model, m) if emb_model is not None else None,
            _run_emb(emb_model2, m) if emb_model2 is not None else None)

def scan_slice(audio, start_sec, win_sec=1.0, hop_sec=0.2, want_windows=True):
    """一次 fbank 同时产出整片声纹和滑动窗口声纹（供插话 / 换人切分使用）。"""
    if (emb_model is None and emb_model2 is None) or len(audio) < 16000 * 0.3:
        return None, None, []
    fb = fbank(audio)
    if len(fb) < 10:
        return None, None, []
    m0 = fb - fb.mean(axis=0, keepdims=True)
    e1 = _run_emb(emb_model, m0) if emb_model is not None else None
    e2 = _run_emb(emb_model2, m0) if emb_model2 is not None else None
    windows = []
    if want_windows:
        win_f = max(20, int(round(win_sec * 100)))
        hop_f = max(5, int(round(hop_sec * 100)))
        if len(fb) >= win_f + hop_f:
            starts = list(range(0, len(fb) - win_f + 1, hop_f))
            if starts[-1] < len(fb) - win_f:
                starts.append(len(fb) - win_f)
            scan_model = emb_model2 if emb_model2 is not None else emb_model
            embs = _run_emb_batch(scan_model, [fb[st:st + win_f] for st in starts])
            for st, emb in zip(starts, embs):
                if emb is not None:
                    windows.append([round(start_sec + st * 0.01, 3), round(start_sec + (st + win_f) * 0.01, 3), emb])
    return e1, e2, windows

def embedding(audio):
    return embeddings(audio)[0]

# ── 转写：每个切片单独转写（切片已经按停顿切好，不再跑 VAD；静音幻听按 Whisper 自己的置信过滤）──
#
# 不把几片拼进一个 30 秒窗口一起转：实测（用户 67 分钟录音）拼窗后遇到难懂的一窗，Whisper 只出一个
# 跨 20 秒的段、十来个字，后面的话整段跳过；逐片转写同样的音频每片都有字。
# 逐片转写的代价是每片都要过一次 30 秒的编码器；用 BatchedInferencePipeline + clip_timestamps 把一批切片
# 一起送进编码器 / 解码器（每片仍是独立的输入，互不影响，只是批量计算），比一片一片地跑快。
def keep_segment(s):
    lp = float(getattr(s, "avg_logprob", 0.0) or 0.0)
    ns = float(getattr(s, "no_speech_prob", 0.0) or 0.0)
    if ns > 0.66 and lp < -0.8:
        return False
    if (getattr(s, "compression_ratio", 0.0) or 0.0) > 2.4:
        return False
    return True

def join_text(parts):
    text = ""
    for t in parts:
        t = t.strip()
        if not t:
            continue
        # 中文直接接；两边都是西文才补空格
        if text and text[-1].isascii() and not text[-1].isspace() and t[:1].isascii() and t[:1].isalnum():
            text += " "
        text += t
    return text

def summarize(segs):
    parts, lps, nss = [], [], []
    dropped = 0
    last = None
    for s in segs:
        t = (s.text or "").strip()
        if not t or t == last:
            continue
        last = t
        if not keep_segment(s):
            dropped += 1
            continue
        parts.append(t)
        lps.append(float(getattr(s, "avg_logprob", 0.0) or 0.0))
        nss.append(float(getattr(s, "no_speech_prob", 0.0) or 0.0))
    return {
        "text": join_text(parts),
        "lp": round(sum(lps) / len(lps), 3) if lps else None,
        "ns": round(sum(nss) / len(nss), 3) if nss else None,
        "dropped": dropped,
    }

def transcribe_one(audio, lang, prompt, beam):
    kw = {
        "beam_size": beam,
        "vad_filter": False,
        "condition_on_previous_text": False,
        "without_timestamps": True,
        "temperature": 0,
        "task": "transcribe",
    }
    if lang:
        kw["language"] = lang
    if prompt:
        kw["initial_prompt"] = prompt
    segs, info = asr.transcribe(audio, **kw)
    out = summarize(list(segs))
    return out, info.language, round(float(getattr(info, "language_probability", 0.0) or 0.0), 3)

batched = None
if asr is not None:
    try:
        from faster_whisper import BatchedInferencePipeline
        batched = BatchedInferencePipeline(asr)
    except Exception:
        batched = None

def transcribe_many(pieces, lang, prompt, beam):
    global batched
    if batched is None or len(pieces) < 2 or not lang:
        return [transcribe_one(a, lang, prompt, beam)[0] for a in pieces]
    cat = np.concatenate(pieces)
    clips = []
    pos = 0.0
    for a in pieces:
        d = len(a) / 16000.0
        clips.append({"start": pos, "end": pos + d})
        pos += d
    try:
        segs, _ = batched.transcribe(cat, language=lang, clip_timestamps=clips, batch_size=len(pieces), beam_size=beam,
                                     without_timestamps=True, initial_prompt=prompt, vad_filter=False, log_progress=False, temperature=0)
        segs = list(segs)
    except TypeError:
        # 旧版 faster-whisper 没有这些参数：退回逐片
        batched = None
        return [transcribe_one(a, lang, prompt, beam)[0] for a in pieces]
    groups = [[] for _ in pieces]
    starts = [c["start"] for c in clips]
    for s in segs:
        k = min(range(len(starts)), key=lambda j: abs(starts[j] - float(s.start)))
        groups[k].append(s)
    return [summarize(g) for g in groups]

# ── sherpa-onnx 引擎：一批一起解码；FireRedASR2 同一批再用 SenseVoice 转一遍做兜底与标点/校对参考 ──
_SPECIAL_TOK = re.compile(r"<\\|[^|]*\\|>|<(?:sil|unk|sos|eos|blank|pad|noise)>", re.I)
_LOOP = re.compile(r"(.{2,12}?)\\1{2,}")
_HAS_WORD = re.compile(r"[\\u3400-\\u9fffA-Za-z]")
_STUTTER = re.compile(r"([\\u4e00-\\u9fff])\\1{3,}")
_STUTTER_HARD = re.compile(r"([\\u4e00-\\u9fff])\\1{4,}")
_ALLCAPS_HALLU = re.compile(r"(?<![A-Za-z])[A-Z][A-Z']*(?:[\\s,.-]+[A-Z][A-Z']*){2,}(?![A-Za-z])")
_EMBED_LATIN = re.compile(r"(?<=[\\u4e00-\\u9fff])[a-z]{1,3}(?=[\\u4e00-\\u9fff])")
_CJK_RE = re.compile(r"[\\u4e00-\\u9fff]")
_LATIN_RE = re.compile(r"[A-Za-z]")
_NOISE_EN_WORD = re.compile(r"^(?:A|I|AN|THE|AND|OR|OF|TO|IN|IT|IS|UM|UH|OH|AH|HM+|ER|YEAH|YEP)$", re.I)
_LANG = {"zh": "zh", "yue": "yue", "en": "en", "ja": "ja", "ko": "ko", "chinese": "zh", "cantonese": "yue", "english": "en", "japanese": "ja", "korean": "ko"}

def _sherpa_lang(r):
    raw = (getattr(r, "lang", "") or "").strip().strip("<|>").lower()
    return _LANG.get(raw, raw if re.fullmatch(r"[a-z]{2,3}", raw or "") else None)

def _has_word_loop(t):
    return any(_HAS_WORD.search(m.group(1)) for m in _LOOP.finditer(t or ""))

def _is_allcaps_hallu(run):
    if len(_LATIN_RE.findall(run)) < 10:
        return False
    words = [w for w in re.split(r"[\\s,.'-]+", run.strip()) if w]
    if len(words) >= 4:
        return True
    return len(words) >= 3 and ("'" in run or any(len(w) >= 4 for w in words))

def _clean_sherpa(text, seconds):
    t = _SPECIAL_TOK.sub(" ", text or "").strip()
    # 自回归解码在强噪声下偶尔复读同一小段或连续口吃：压回 1 次（不破坏纯数字串 1000000 和省略号）
    t = _LOOP.sub(lambda m: m.group(1) if _HAS_WORD.search(m.group(1)) else m.group(0), t)
    t = _STUTTER.sub(lambda m: m.group(1), t)
    t = re.sub(r"\\s+", " ", t).strip()
    # 语速上限：再长就是解码跑飞了，截掉。中文每秒 12 字 + 20；英文按字母算（正常语速每秒 14~17 个字符，
    # 按 12 算会把每块英文的尾巴截掉），以拉丁字母为主的按每秒 28 个字符 + 40
    latin = len(_LATIN_RE.findall(t))
    cap = int(seconds * 28) + 40 if latin > 2 * len(_CJK_RE.findall(t)) else int(seconds * 12) + 20
    return t[:cap] if len(t) > cap else t

def _decode_batch(rec, pieces):
    streams = []
    for a in pieces:
        s = rec.create_stream()
        s.accept_waveform(16000, a)
        streams.append(s)
    rec.decode_streams(streams)
    return [s.result for s in streams]

def _plain(t):
    return re.sub(r"[\\s\\W_]+", "", _SPECIAL_TOK.sub("", t or ""))

def _choose(q_raw, s_text):
    """FireRedASR2 和 SenseVoice 同一片的结果里挑一个。
    自回归 AED 在强噪声/口音下可能整句漏字、复读、冒出全大写英文幻听、混入碎拉丁子词，或脱轨编造无关中文；
    非自回归 SenseVoice 紧贴局部声学不会凭空编造，上述情况切 SenseVoice。返回 (文字, 是否用了兜底)。"""
    qc = _SPECIAL_TOK.sub(" ", q_raw or "").strip()
    sc = _SPECIAL_TOK.sub(" ", s_text or "").strip()
    q, s = _plain(qc), _plain(sc)
    if sv_lang != "en" and _NOISE_EN_WORD.match(q):
        if not s or _NOISE_EN_WORD.match(s):
            return "", True
        if _CJK_RE.search(s):
            return sc, True
    if not s:
        return qc, False
    if _has_word_loop(qc) or _STUTTER_HARD.search(qc):
        return sc, True
    if len(s) >= 8 and len(q) < 0.5 * len(s):
        return sc, True
    if len(q) > 2 * len(s) + 10:
        return sc, True
    s_cjk = len(_CJK_RE.findall(s))
    s_lat = len(_LATIN_RE.findall(s))
    q_lat = len(_LATIN_RE.findall(q))
    if s_cjk >= 4 and s_lat / max(1, len(s)) < 0.15:
        if any(_is_allcaps_hallu(m.group(0)) for m in _ALLCAPS_HALLU.finditer(qc)):
            return sc, True
        if q_lat >= 12 and s_lat <= 2 and q_lat / max(1, len(q)) >= 0.25:
            return sc, True
        if len(_EMBED_LATIN.findall(qc)) >= 2 and not _EMBED_LATIN.search(sc):
            return sc, True
    if len(q) >= 12 and len(s) >= 12:
        sq, ss = set(q.lower()), set(s.lower())
        if len(sq & ss) / max(1, min(len(sq), len(ss))) < 0.18:
            return sc, True
    return qc, False

def _with_hw(items, pieces):
    # 热词增强：同一片带热词再转一遍，结果放 hw（TS 侧只把其中的术语按位置移植进主转写）；失败不影响主转写
    if seaco is None or not hw_words:
        return items
    for it, a in zip(items, pieces):
        try:
            it["hw"] = seaco(a, hw_words)
        except Exception as e:
            it["hwError"] = str(e)[:200]
    return items

def sherpa_many(pieces):
    if sherpa_kind == "sense_voice":
        results = _decode_batch(sherpa, pieces)
        return _with_hw([{"text": _clean_sherpa(r.text, len(a) / 16000.0), "lp": None, "ns": None, "dropped": 0, "lang": _sherpa_lang(r)}
                for a, r in zip(pieces, results)], pieces)
    sv_results = _decode_batch(sherpa_sv, pieces) if sherpa_sv is not None else [None] * len(pieces)
    main_results = _decode_batch(sherpa, pieces)
    outs = []
    for a, svr, mr in zip(pieces, sv_results, main_results):
        q_raw = (mr.text or "").strip()
        sec = len(a) / 16000.0
        alt = ""
        if svr is not None:
            sv_raw = (svr.text or "").strip()
            text, fb = _choose(q_raw, sv_raw)
            lang = _sherpa_lang(svr)
            if not fb and sv_raw:
                alt = _clean_sherpa(sv_raw, sec)
        else:
            text, fb, lang = q_raw, False, None
        item = {"text": _clean_sherpa(text, sec), "lp": None, "ns": None, "dropped": 0, "lang": lang, "fb": fb}
        if alt:
            item["alt"] = alt
        outs.append(item)
    return _with_hw(outs, pieces)

emit({"ready": True, "asr": has_asr, "engine": sherpa_kind or ("whisper" if asr is not None else None), "asrError": asr_err, "asrCode": asr_code, "emb": emb_model is not None or emb_model2 is not None, "emb2": emb_model2 is not None, "embError": emb_err, "embCode": emb_code, "fbank": fbank_impl, "model": model_name, "ovl": ovl_model is not None, "ovlError": ovl_err, "ovlCode": ovl_code, "svError": sv_err, "hw": seaco is not None, "hwError": hw_err})

for line in sys.stdin:
    line = line.strip()
    if not line:
        continue
    try:
        req = json.loads(line)
    except Exception:
        continue
    rid = req.get("id")
    try:
        pcm = open_pcm(req["wav"])
        slices = req.get("slices") or []
        op = req.get("op") or "run"
        if op == "detect":
            votes = {}
            if asr is None and sherpa is not None and sherpa_kind == "sense_voice":
                # 没有 Whisper：用 SenseVoice 自带的语种判断（一片一票，按票数）
                for r in sherpa_many([cut(pcm, s, min(e, s + 28)) for s, e in slices]):
                    if r.get("lang"):
                        votes.setdefault(r["lang"], []).append(1.0)
            for s, e in slices:
                if asr is None:
                    break
                _, lang, prob = transcribe_one(cut(pcm, s, min(e, s + 28)), None, None, 1)
                if lang:
                    votes.setdefault(lang, []).append(prob)
            if votes:
                lang = max(votes, key=lambda k: (len(votes[k]), sum(votes[k])))
                total = sum(len(v) for v in votes.values())
                emit({"id": rid, "done": True, "lang": lang, "prob": round(sum(votes[lang]) / len(votes[lang]), 3),
                      "share": round(len(votes[lang]) / float(total), 3), "n": total})
            else:
                emit({"id": rid, "done": True, "lang": None, "prob": 0})
            continue
        if op == "overlap":
            # 长录音（3 小时约 4300 窗）要扫一阵：至少每秒回报一次进度，TS 侧按「多久没进度」判卡死，而不是固定总时长
            _ovl_last = [0.0]
            def _ovl_step(done_n, total_n, _rid=rid, _last=_ovl_last):
                now = time.perf_counter()
                if done_n >= total_n or now - _last[0] >= 1.0:
                    _last[0] = now
                    emit({"id": _rid, "progress": [done_n, total_n]})
            emit({"id": rid, "done": True, "overlaps": detect_overlaps(pcm, on_step=_ovl_step)})
            continue
        if op == "scan":
            win_sec = float(req.get("winSec") or 1.0)
            hop_sec = float(req.get("hopSec") or 0.2)
            want_win = bool(req.get("windows", True))
            started = time.perf_counter()
            for k, (s, e) in enumerate(slices):
                item = {"id": rid, "i": k}
                try:
                    a = cut(pcm, s, e)
                    e1, e2, wins = scan_slice(a, float(s), win_sec, hop_sec, want_win)
                    item["emb"] = e1
                    if emb_model2 is not None:
                        item["emb2"] = e2
                    if want_win:
                        item["windows"] = wins
                except Exception as ex:
                    item["emb"] = None
                    item["embError"] = str(ex)[:200]
                item["ms"] = round((time.perf_counter() - started) * 1000)
                emit(item)
            emit({"id": rid, "done": True})
            continue
        want_asr = bool(req.get("asr")) and has_asr
        want_emb = bool(req.get("emb")) and (emb_model is not None or emb_model2 is not None)
        lang = req.get("lang") or None
        prompt = (req.get("prompt") or "").strip() or None
        beam = int(req.get("beam") or 1)
        started = time.perf_counter()
        pieces = [cut(pcm, s, e) for s, e in slices]
        outs = [{"id": rid, "i": k} for k in range(len(pieces))]
        if want_asr:
            usable = [k for k, a in enumerate(pieces) if len(a) >= 1600]
            if usable:
                try:
                    chosen = [pieces[k] for k in usable]
                    res = sherpa_many(chosen) if sherpa is not None else transcribe_many(chosen, lang, prompt, beam)
                    for k, r in zip(usable, res):
                        outs[k].update(r)
                except Exception as ex:
                    if len(usable) > 1:
                        # 一批里有一片让模型报错（或一起算内存不够）：逐片重转，只让真正坏的那片带 asrError，不连累同批其它片
                        for k in usable:
                            try:
                                one = sherpa_many([pieces[k]]) if sherpa is not None else transcribe_many([pieces[k]], lang, prompt, beam)
                                outs[k].update(one[0])
                            except Exception as ex1:
                                outs[k]["asrError"] = str(ex1)[:200]
                                outs[k]["etype"] = type(ex1).__name__
                    else:
                        for k in usable:
                            outs[k]["asrError"] = str(ex)[:200]
                            outs[k]["etype"] = type(ex).__name__
        if want_emb:
            for k, a in enumerate(pieces):
                try:
                    e1, e2 = embeddings(a)
                    outs[k]["emb"] = e1
                    if emb_model2 is not None:
                        outs[k]["emb2"] = e2
                except Exception as ex:
                    outs[k]["emb"] = None
                    outs[k]["embError"] = str(ex)[:200]
        ms = round((time.perf_counter() - started) * 1000)
        for o in outs:
            o["ms"] = ms
            emit(o)
        emit({"id": rid, "done": True})
    except Exception as e:
        emit({"id": rid, "done": True, "error": str(e)[:300], "etype": type(e).__name__})
`;

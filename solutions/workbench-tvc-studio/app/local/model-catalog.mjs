// 本地模型目录：用户在「模型配置 → 本地模型」里按需下载，存到工作目录「本地模型/<id>/」，在浏览器里用 onnxruntime-web 运行。
// 方案本身不带模型文件。每个文件都写明大小和 sha256，下载完逐个校验，对不上就不用。
// mirrors：主地址下载失败时依次换用（同样校验 sha256，内容不一致的不会被采用）。

/** 本地推理引擎：onnxruntime-web 1.31.1 的 WebAssembly 文件（约 14.8 MB）。
 *  方案仓库单个文件不能超过 2 MB，所以页面脚本（ort.wasm.min.mjs 和 ort-wasm-simd-threaded.mjs）随方案放在 public/vendor/ort/，
 *  这个 .wasm 和模型一样，第一次安装任意本地模型时一起下载。 */
export const ORT_RUNTIME = {
  id: 'onnxruntime-web',
  label: '本地推理引擎（onnxruntime-web 1.31.1）',
  license: 'MIT',
  source: 'npm · onnxruntime-web 1.31.1',
  files: [{
    name: 'ort-wasm-simd-threaded.wasm',
    url: 'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.31.1/dist/ort-wasm-simd-threaded.wasm',
    mirrors: [
      'https://registry.npmmirror.com/onnxruntime-web/1.31.1/files/dist/ort-wasm-simd-threaded.wasm',
      'https://unpkg.com/onnxruntime-web@1.31.1/dist/ort-wasm-simd-threaded.wasm',
    ],
    size: 14848852,
    sha256: '4b884c203b0fa48d057be3332c65513ff85aa3c5bddd6946acc0fab7ecda001d',
  }],
}

export const MODEL_CATALOG = [
  {
    id: 'ultraface',
    label: '人脸检测（UltraFace RFB-320）',
    feature: 'face',
    license: 'MIT',
    source: 'GitHub · Linzaer/Ultra-Light-Fast-Generic-Face-Detector-1MB',
    files: [{
      name: 'version-RFB-320.onnx',
      url: 'https://raw.githubusercontent.com/Linzaer/Ultra-Light-Fast-Generic-Face-Detector-1MB/master/models/onnx/version-RFB-320.onnx',
      mirrors: ['https://cdn.jsdelivr.net/gh/Linzaer/Ultra-Light-Fast-Generic-Face-Detector-1MB@master/models/onnx/version-RFB-320.onnx'],
      size: 1270727,
      sha256: '34cd7e60aeff28744c657de7a3dc64e872d506741de66987f3426f2b79f88017',
    }],
  },
  {
    id: 'chinese-clip',
    label: '中文图文向量（Chinese-CLIP ViT-B/16）',
    feature: 'search',
    // 代码仓库 OFA-Sys/Chinese-CLIP 是 MIT；Hugging Face 上的权重（OFA-Sys 原版和 Xenova 的 ONNX 版）都没有单独标许可证
    license: 'MIT（OFA-Sys/Chinese-CLIP 代码仓库；HF 权重页未单独标注）',
    source: 'Hugging Face · Xenova/chinese-clip-vit-base-patch16（基于 OFA-Sys/chinese-clip-vit-base-patch16）',
    // 图文合一的单个 ONNX（4 位量化权重 + fp16），分词只用 vocab.txt
    files: [
      {name: 'model_q4f16.onnx', url: 'https://huggingface.co/Xenova/chinese-clip-vit-base-patch16/resolve/main/onnx/model_q4f16.onnx',
        mirrors: ['https://hf-mirror.com/Xenova/chinese-clip-vit-base-patch16/resolve/main/onnx/model_q4f16.onnx'],
        size: 131794439, sha256: 'bec0c439e38110cb3a1aa95f1358ef79ceda8459b02f7f20a2a09900450c101a'},
      {name: 'vocab.txt', url: 'https://huggingface.co/Xenova/chinese-clip-vit-base-patch16/resolve/main/vocab.txt',
        mirrors: ['https://hf-mirror.com/Xenova/chinese-clip-vit-base-patch16/resolve/main/vocab.txt'],
        size: 109540, sha256: '45bbac6b341c319adc98a532532882e91a9cefc0329aa57bac9ae761c27b291c'},
      {name: 'config.json', url: 'https://huggingface.co/Xenova/chinese-clip-vit-base-patch16/resolve/main/config.json',
        mirrors: ['https://hf-mirror.com/Xenova/chinese-clip-vit-base-patch16/resolve/main/config.json'],
        size: 844, sha256: '19447ad8c20d274f0644a6663af56286be98bd2d0e5f9472fcb318e04fcd6961'},
      {name: 'preprocessor_config.json', url: 'https://huggingface.co/Xenova/chinese-clip-vit-base-patch16/resolve/main/preprocessor_config.json',
        mirrors: ['https://hf-mirror.com/Xenova/chinese-clip-vit-base-patch16/resolve/main/preprocessor_config.json'],
        size: 546, sha256: '61a78fdd2c7ac17b54b6190c0f4cb23423192c535003d52528d01e318a47608b'},
    ],
  },
  {
    id: 'modnet',
    label: '人像抠图（MODNet）',
    feature: 'matting',
    license: 'Apache-2.0',
    source: 'Hugging Face · Xenova/modnet（基于 ZHKKKe/MODNet）',
    // 8 位量化的 ONNX：输入 1×3×H×W（[-1,1]），输出 1×1×H×W 的 alpha；长边太大时量化模型会输出 NaN / 全 0，页面按长边 512 跑（最长 640）
    files: [{
      name: 'model_quantized.onnx',
      url: 'https://huggingface.co/Xenova/modnet/resolve/main/onnx/model_quantized.onnx',
      mirrors: ['https://hf-mirror.com/Xenova/modnet/resolve/main/onnx/model_quantized.onnx'],
      size: 6632188,
      sha256: '92e49898c3e05a6d7a944fc67a8cb87c4aad754ffb6ebd949528c7d1105fee3a',
    }],
  },
]

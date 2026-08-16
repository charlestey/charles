import React, { useState, useRef } from 'react';
import { Camera, Upload, Sparkles, AlertCircle, RefreshCw, CheckCircle2, Plus, Trash2, Layers, Image as ImageIcon } from 'lucide-react';
import { AiParseResponse, Product, UploadedImage } from '../types';

interface PhotoLedgerInputProps {
  products?: Product[];
  onParsed: (result: AiParseResponse) => void;
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
  apiKey?: string;
  onOpenApiKeyModal?: () => void;
}

export const PhotoLedgerInput: React.FC<PhotoLedgerInputProps> = ({
  products = [],
  onParsed,
  isLoading,
  setIsLoading,
  apiKey,
  onOpenApiKeyModal,
}) => {
  const [images, setImages] = useState<UploadedImage[]>([]);
  const [extraText, setExtraText] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Helper to handle multiple image files load
  const handleFilesSelected = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;

    setErrorMessage(null);
    const newImages: UploadedImage[] = [];
    const validFiles = Array.from(fileList).filter((f) => f.type.startsWith('image/'));

    if (validFiles.length === 0) {
      setErrorMessage('请上传有效的图片文件 (JPG / PNG)');
      return;
    }

    let loadedCount = 0;
    validFiles.forEach((file, index) => {
      const reader = new FileReader();
      reader.onload = () => {
        newImages.push({
          id: `${Date.now()}_${index}_${Math.random().toString(36).slice(2, 7)}`,
          base64: reader.result as string,
          mimeType: file.type || 'image/jpeg',
          name: file.name || `账本照片 ${images.length + index + 1}`,
        });

        loadedCount++;
        if (loadedCount === validFiles.length) {
          setImages((prev) => [...prev, ...newImages]);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const handleRemoveImage = (id: string) => {
    setImages((prev) => prev.filter((img) => img.id !== id));
  };

  const handleClearAllImages = () => {
    setImages([]);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // Preset sample generator for 1 or 2 pages
  const loadPresetSample = (presetType: 'single_tally' | 'two_pages_morning_evening' | 'front_back') => {
    setErrorMessage(null);

    const generatePage = (title: string, lines: string[], subtitle: string) => {
      const canvas = document.createElement('canvas');
      canvas.width = 600;
      canvas.height = 420;
      const ctx = canvas.getContext('2d');
      if (!ctx) return '';

      // Draw lined paper background
      ctx.fillStyle = '#fefcf6';
      ctx.fillRect(0, 0, 600, 420);

      // Draw horizontal notebook lines
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 1;
      for (let y = 50; y < 420; y += 35) {
        ctx.beginPath();
        ctx.moveTo(30, y);
        ctx.lineTo(570, y);
        ctx.stroke();
      }

      // Vertical red margin
      ctx.strokeStyle = '#fca5a5';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(70, 0);
      ctx.lineTo(70, 420);
      ctx.stroke();

      // Title
      ctx.fillStyle = '#1e293b';
      ctx.font = 'bold 20px "PingFang SC", "Kaiti", cursive, sans-serif';
      ctx.fillText(title, 90, 40);

      // Items
      ctx.font = '18px "PingFang SC", "Kaiti", cursive, sans-serif';
      lines.forEach((line, idx) => {
        ctx.fillText(line, 90, 85 + idx * 35);
      });

      ctx.fillStyle = '#64748b';
      ctx.font = '13px sans-serif';
      ctx.fillText(`(${subtitle})`, 90, 390);

      return canvas.toDataURL('image/jpeg');
    };

    if (presetType === 'single_tally') {
      const img1 = generatePage(
        '8月14日 档口手写日记 (单页正字记账)',
        [
          '1号 健康配套： 正 正 正 (15粒)',
          '2号 肉干肉丝： 正 正 正 正 (20粒)',
          '3号 肉干肉丝蛋： 正 正 丅 (12粒)',
          '4号 热狗蛋： 正 丅 (7粒)',
          '5号 火腿蛋： 正 正 (10粒)',
          '8号 至尊： 3粒',
          '9号 乌达： 正 正 11粒',
        ],
        '包含“正”字与数字混合'
      );
      setImages([
        {
          id: 'preset_1',
          base64: img1,
          mimeType: 'image/jpeg',
          name: '第1页_正字记账.jpg',
        },
      ]);
    } else if (presetType === 'two_pages_morning_evening') {
      const img1 = generatePage(
        '8月14日 早市档口手写记录 (第1张/共2张)',
        [
          '1号 健康： 正 正 (10粒)',
          '2号 肉干肉丝： 正 正 丅 (12粒)',
          '3号 肉干蛋： 正 正 (10粒)',
          '4号 热狗蛋： 5粒',
          '5号 火腿蛋： 正 (5粒)',
          '9号 乌达： 正 (5粒)',
        ],
        '早市分段记账，待与晚市合并'
      );

      const img2 = generatePage(
        '8月14日 晚市档口手写记录 (第2张/共2张)',
        [
          '1号 健康： 5粒',
          '2号 肉干肉丝： 正 正 (10粒)',
          '3号 肉干蛋： 正 (5粒)',
          '6号 热狗火腿： 4粒',
          '7号 热狗火腿蛋： 6粒',
          '8号 至尊： 4粒',
          '9号 乌达： 正 正 (10粒)',
        ],
        '晚市分段记账，AI将自动合并累加'
      );

      setImages([
        {
          id: 'preset_morning',
          base64: img1,
          mimeType: 'image/jpeg',
          name: '早市记录_第1页.jpg',
        },
        {
          id: 'preset_evening',
          base64: img2,
          mimeType: 'image/jpeg',
          name: '晚市记录_第2页.jpg',
        },
      ]);
    } else {
      const img1 = generatePage(
        '手写账本 - 正面（面包与经典单品）',
        [
          '1号 健康配套： 正 正 正 (15粒)',
          '2号 肉干肉丝： 正 正 正 (15粒)',
          '3号 肉干蛋： 正 正 正 (15粒)',
          '4号 热狗蛋： 8粒',
        ],
        '账本正面'
      );
      const img2 = generatePage(
        '手写账本 - 反面（加蛋/乌达/至尊）',
        [
          '5号 火腿蛋： 10粒',
          '7号 热狗火腿蛋： 8粒',
          '8号 至尊： 5粒',
          '9号 乌达： 15粒',
        ],
        '账本反面'
      );
      setImages([
        {
          id: 'preset_front',
          base64: img1,
          mimeType: 'image/jpeg',
          name: '账本正面_第1张.jpg',
        },
        {
          id: 'preset_back',
          base64: img2,
          mimeType: 'image/jpeg',
          name: '账本反面_第2张.jpg',
        },
      ]);
    }
  };

  // Trigger Gemini API scan for all images
  const handleAnalyzePhotos = async () => {
    if (images.length === 0) return;

    setIsLoading(true);
    setErrorMessage(null);

    try {
      const payloadImages = images.map((img) => ({
        imageBase64: img.base64,
        mimeType: img.mimeType,
      }));

      const keyToSend = apiKey || localStorage.getItem('gemini_api_key') || '';
      const res = await fetch('/api/parse-ledger', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-gemini-api-key': keyToSend,
        },
        body: JSON.stringify({
          images: payloadImages,
          textInput: extraText,
          products,
          apiKey: keyToSend,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || '解析失败，请检查网络或重新拍摄照片');
      }

      onParsed(data);
    } catch (err: any) {
      setErrorMessage(err.message || '系统繁忙，请稍后再试');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl p-5 border border-amber-200/80 shadow-xs space-y-4">
      {/* Description & Multi-photo Header */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-base font-bold text-amber-950 flex items-center gap-2">
              <Camera className="w-5 h-5 text-amber-600" />
              妈妈手写账本【多张多页】AI 智能识别
            </h3>
            {images.length > 0 && (
              <span className="px-2 py-0.5 bg-amber-800 text-amber-100 text-xs font-bold rounded-full">
                已选 {images.length} 张照片
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500 mt-1">
            支持同时上传<strong>多张照片</strong>（如多页账本、正反面、早晚市记录），AI 会自动识别并<strong>合并累加总销量</strong>。
          </p>
        </div>

        {/* Preset Samples */}
        <div className="flex flex-wrap gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => loadPresetSample('two_pages_morning_evening')}
            className="px-2.5 py-1 text-xs font-semibold bg-amber-50 text-amber-900 hover:bg-amber-100 border border-amber-300 rounded-lg transition-colors cursor-pointer"
          >
            📑 早市+晚市 2张账本示例
          </button>
          <button
            type="button"
            onClick={() => loadPresetSample('front_back')}
            className="px-2.5 py-1 text-xs font-semibold bg-amber-50 text-amber-900 hover:bg-amber-100 border border-amber-300 rounded-lg transition-colors cursor-pointer"
          >
            🔄 正反面 2页示例
          </button>
          <button
            type="button"
            onClick={() => loadPresetSample('single_tally')}
            className="px-2.5 py-1 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
          >
            单页正字示例
          </button>
        </div>
      </div>

      {/* Upload Zone / Multi-photo Gallery */}
      {images.length > 0 ? (
        <div className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {images.map((img, index) => (
              <div
                key={img.id}
                className="relative group rounded-xl border border-amber-300 bg-amber-50/20 overflow-hidden shadow-xs flex flex-col"
              >
                {/* Index badge */}
                <div className="absolute top-2 left-2 z-10 px-2 py-0.5 bg-amber-900/80 text-white rounded text-[11px] font-bold backdrop-blur-xs">
                  照片 #{index + 1}
                </div>

                {/* Delete button */}
                <button
                  type="button"
                  onClick={() => handleRemoveImage(img.id)}
                  className="absolute top-2 right-2 z-10 p-1.5 bg-rose-600/90 text-white rounded-lg hover:bg-rose-700 transition-colors shadow-xs cursor-pointer"
                  title="删除这张照片"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>

                <div className="h-44 w-full bg-slate-900/5 flex items-center justify-center overflow-hidden">
                  <img
                    src={img.base64}
                    alt={`账本照片 ${index + 1}`}
                    className="max-h-full max-w-full object-contain"
                  />
                </div>

                <div className="p-2 bg-white border-t border-amber-200/80 flex items-center justify-between text-xs text-slate-600">
                  <span className="truncate max-w-[160px] font-medium">{img.name}</span>
                  <span className="text-[11px] text-emerald-700 font-semibold flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> 已就绪
                  </span>
                </div>
              </div>
            ))}

            {/* Add More Button Tile */}
            <div
              onClick={() => fileInputRef.current?.click()}
              className="h-44 border-2 border-dashed border-amber-300 hover:border-amber-500 rounded-xl flex flex-col items-center justify-center p-4 bg-amber-50/40 hover:bg-amber-50/80 transition-colors cursor-pointer text-center group"
            >
              <div className="w-10 h-10 rounded-full bg-amber-200 text-amber-900 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                <Plus className="w-6 h-6" />
              </div>
              <span className="text-xs font-bold text-amber-900">
                + 继续添加更多照片
              </span>
              <span className="text-[11px] text-slate-500 mt-0.5">
                （支持多页/反面/早晚市）
              </span>
            </div>
          </div>

          {/* Action row */}
          <div className="flex items-center justify-between pt-1">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="text-xs text-amber-800 hover:text-amber-950 font-semibold flex items-center gap-1 cursor-pointer underline"
              >
                <Upload className="w-3.5 h-3.5" />
                添加更多照片
              </button>
              <span className="text-slate-300">|</span>
              <button
                type="button"
                onClick={handleClearAllImages}
                className="text-xs text-slate-500 hover:text-rose-600 cursor-pointer"
              >
                清空所有照片
              </button>
            </div>
            <span className="text-xs text-emerald-700 font-semibold flex items-center gap-1">
              <Layers className="w-4 h-4" />
              已载入 {images.length} 张手写账本，AI 将合并分析
            </span>
          </div>
        </div>
      ) : (
        <div
          onClick={() => fileInputRef.current?.click()}
          className="border-2 border-dashed border-amber-300 hover:border-amber-400 rounded-2xl p-8 transition-colors bg-amber-50/30 text-center cursor-pointer space-y-3"
        >
          <div className="w-14 h-14 bg-amber-100 text-amber-700 rounded-full flex items-center justify-center mx-auto shadow-inner">
            <Upload className="w-7 h-7" />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-800">
              点击拍照或从相册选择账本照片（可一次选多张）
            </p>
            <p className="text-xs text-slate-500 mt-1">
              支持多页账本、正反面、早市晚市分段手写记录，AI 将自动归类并累加计算
            </p>
          </div>
        </div>
      )}

      {/* Hidden File Input supporting multiple files */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={(e) => handleFilesSelected(e.target.files)}
        className="hidden"
      />

      {/* Optional comment */}
      {images.length > 0 && (
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            补充备注说明（选填）：
          </label>
          <input
            type="text"
            placeholder="如：第1张是早市，第2张是晚市；或某行字迹补充说明..."
            value={extraText}
            onChange={(e) => setExtraText(e.target.value)}
            className="w-full text-xs px-3 py-2 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 bg-white"
          />
        </div>
      )}

      {/* Error display */}
      {errorMessage && (
        <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 space-y-2">
          <div className="flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-500 mt-0.5" />
            <span className="leading-relaxed">{errorMessage}</span>
          </div>
          {(errorMessage.includes('GEMINI_API_KEY') || errorMessage.includes('API Key') || errorMessage.includes('API 金钥')) && onOpenApiKeyModal && (
            <div className="pt-1">
              <button
                type="button"
                onClick={onOpenApiKeyModal}
                className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg font-bold text-xs shadow-xs transition-colors inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                點此填入 / 設定 Gemini API Key
              </button>
            </div>
          )}
        </div>
      )}

      {/* Action Button */}
      <button
        type="button"
        disabled={images.length === 0 || isLoading}
        onClick={handleAnalyzePhotos}
        className={`w-full py-3.5 px-4 rounded-xl font-bold text-sm flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer ${
          images.length === 0 || isLoading
            ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
            : 'bg-amber-600 hover:bg-amber-700 text-white shadow-amber-600/20 active:scale-[0.99]'
        }`}
      >
        {isLoading ? (
          <>
            <RefreshCw className="w-4 h-4 animate-spin text-white" />
            <span>AI 正在多图综合识别与累加核算中 ({images.length} 张照片)...</span>
          </>
        ) : (
          <>
            <Sparkles className="w-4 h-4 text-amber-200" />
            <span>
              {images.length > 1
                ? `启动 AI 综合识别（合并 ${images.length} 张账本数据）`
                : '启动 AI 拍照核账与利润算报'}
            </span>
          </>
        )}
      </button>
    </div>
  );
};

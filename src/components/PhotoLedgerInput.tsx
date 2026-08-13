import React, { useState, useRef } from 'react';
import { Camera, Upload, Sparkles, AlertCircle, RefreshCw, CheckCircle2, Image as ImageIcon } from 'lucide-react';
import { AiParseResponse } from '../types';

interface PhotoLedgerInputProps {
  onParsed: (result: AiParseResponse) => void;
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
}

export const PhotoLedgerInput: React.FC<PhotoLedgerInputProps> = ({
  onParsed,
  isLoading,
  setIsLoading,
}) => {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState<string>('image/jpeg');
  const [extraText, setExtraText] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Helper to handle image file load
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setErrorMessage('请上传有效的图片文件 (JPG / PNG)');
      return;
    }

    setErrorMessage(null);
    setMimeType(file.type);

    const reader = new FileReader();
    reader.onload = () => {
      setSelectedImage(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  // Preset sample handwritten note image generator (creates a realistic handwritten canvas data URL)
  const loadPresetSample = (sampleType: 'tallies' | 'shorthand') => {
    setErrorMessage(null);
    const canvas = document.createElement('canvas');
    canvas.width = 600;
    canvas.height = 450;
    const ctx = canvas.getContext('2d');

    if (!ctx) return;

    // Draw lined paper background
    ctx.fillStyle = '#fefcf6';
    ctx.fillRect(0, 0, 600, 450);

    // Draw horizontal notebook lines
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1;
    for (let y = 50; y < 450; y += 35) {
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
    ctx.lineTo(70, 450);
    ctx.stroke();

    // Handwritten title & items
    ctx.fillStyle = '#1e293b';
    ctx.font = 'bold 22px "PingFang SC", "Kaiti", cursive, sans-serif';

    if (sampleType === 'tallies') {
      ctx.fillText('妈妈手写账本 (8月13日档口日记)', 90, 40);
      ctx.font = '20px "PingFang SC", "Kaiti", cursive, sans-serif';
      ctx.fillText('1号 健康配套： 正 正 正 (15粒)', 90, 85);
      ctx.fillText('2号 肉干肉丝： 正 正 正 正 (20粒)', 90, 120);
      ctx.fillText('3号 肉干肉丝蛋： 正 正 丅 (12粒)', 90, 155);
      ctx.fillText('4号 热狗蛋： 正 丅 (7粒)', 90, 190);
      ctx.fillText('5号 火腿蛋： 正 正 (10粒)', 90, 225);
      ctx.fillText('7号 热狗火腿蛋： 正 (5粒)', 90, 260);
      ctx.fillText('8号 至尊面包： 三粒 (3粒)', 90, 295);
      ctx.fillText('9号 乌达： 正 正 11粒', 90, 330);
      ctx.fillStyle = '#64748b';
      ctx.font = '14px sans-serif';
      ctx.fillText('（AI将识别手写字、阿拉伯数字与“正”字划线记号）', 90, 380);
    } else {
      ctx.fillText('档口今日卖出明细记录', 90, 40);
      ctx.font = '20px "PingFang SC", "Kaiti", cursive, sans-serif';
      ctx.fillText('健康配套 8', 90, 85);
      ctx.fillText('肉干肉丝 14', 90, 120);
      ctx.fillText('肉干蛋 10', 90, 155);
      ctx.fillText('热狗蛋 6', 90, 190);
      ctx.fillText('火腿蛋 5', 90, 225);
      ctx.fillText('热狗火腿 4', 90, 260);
      ctx.fillText('狗腿蛋 8', 90, 295);
      ctx.fillText('至尊 2', 90, 330);
      ctx.fillText('乌达 15', 90, 365);
    }

    const dataUrl = canvas.toDataURL('image/jpeg');
    setSelectedImage(dataUrl);
    setMimeType('image/jpeg');
  };

  // Trigger Gemini API scan
  const handleAnalyzePhoto = async () => {
    if (!selectedImage) return;

    setIsLoading(true);
    setErrorMessage(null);

    try {
      const res = await fetch('/api/parse-ledger', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: selectedImage,
          mimeType,
          textInput: extraText,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || '解析失败，请检查网络或重新拍摄图片');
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
      {/* Description */}
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="text-base font-bold text-amber-950 flex items-center gap-2">
            <Camera className="w-5 h-5 text-amber-600" />
            妈妈手写账本照片 AI 智能识别
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            直接拍下手写账本或从相册上传，Gemini AI 能够精准辨识手写文字、编号及“正”字划线计划。
          </p>
        </div>

        {/* Sample presets */}
        <div className="flex flex-col sm:flex-row gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => loadPresetSample('tallies')}
            className="px-2.5 py-1 text-xs font-medium bg-amber-50 text-amber-800 hover:bg-amber-100 border border-amber-300 rounded-lg transition-colors cursor-pointer text-nowrap"
          >
            看“正”字手写账本示例
          </button>
          <button
            type="button"
            onClick={() => loadPresetSample('shorthand')}
            className="px-2.5 py-1 text-xs font-medium bg-amber-50 text-amber-800 hover:bg-amber-100 border border-amber-300 rounded-lg transition-colors cursor-pointer text-nowrap"
          >
            看数字速记账本示例
          </button>
        </div>
      </div>

      {/* Upload Zone */}
      <div className="border-2 border-dashed border-amber-200 hover:border-amber-400 rounded-2xl p-4 transition-colors bg-amber-50/30 text-center">
        {selectedImage ? (
          <div className="space-y-3">
            <div className="relative inline-block max-w-md w-full rounded-xl overflow-hidden border border-amber-300 shadow-md bg-white">
              <img
                src={selectedImage}
                alt="手写账本预览"
                className="max-h-72 w-full object-contain bg-slate-50"
              />
              <button
                type="button"
                onClick={() => {
                  setSelectedImage(null);
                  if (fileInputRef.current) fileInputRef.current.value = '';
                }}
                className="absolute top-2 right-2 bg-slate-900/80 text-white text-xs px-2.5 py-1 rounded-lg hover:bg-slate-900 transition-colors shadow-xs cursor-pointer"
              >
                重选照片
              </button>
            </div>
            <p className="text-xs text-emerald-700 font-semibold flex items-center justify-center gap-1">
              <CheckCircle2 className="w-4 h-4" />
              已载入账本照片，点击下方“启动 AI 拍照核账”即可解析
            </p>
          </div>
        ) : (
          <div
            onClick={() => fileInputRef.current?.click()}
            className="py-8 px-4 cursor-pointer space-y-3"
          >
            <div className="w-14 h-14 bg-amber-100 text-amber-700 rounded-full flex items-center justify-center mx-auto shadow-inner">
              <Upload className="w-7 h-7" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-800">
                点击拍照或上传手写账本照片
              </p>
              <p className="text-xs text-slate-400 mt-1">
                支持 JPG、PNG 格式（支持标准手写、画圈计数与“正”字记号）
              </p>
            </div>
          </div>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={handleFileChange}
          className="hidden"
        />
      </div>

      {/* Optional comment */}
      {selectedImage && (
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            补充备注说明（选填）：
          </label>
          <input
            type="text"
            placeholder="如：今天3号多送了1粒，或部分字迹模糊补充..."
            value={extraText}
            onChange={(e) => setExtraText(e.target.value)}
            className="w-full text-xs px-3 py-2 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 bg-white"
          />
        </div>
      )}

      {/* Error display */}
      {errorMessage && (
        <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Action Button */}
      <button
        type="button"
        disabled={!selectedImage || isLoading}
        onClick={handleAnalyzePhoto}
        className={`w-full py-3 px-4 rounded-xl font-bold text-sm flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer ${
          !selectedImage || isLoading
            ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
            : 'bg-amber-600 hover:bg-amber-700 text-white shadow-amber-600/20 active:scale-[0.99]'
        }`}
      >
        {isLoading ? (
          <>
            <RefreshCw className="w-4 h-4 animate-spin text-white" />
            <span>AI 正在识别妈妈的手写账本中...</span>
          </>
        ) : (
          <>
            <Sparkles className="w-4 h-4 text-amber-200" />
            <span>启动 AI 拍照核账与利润算报</span>
          </>
        )}
      </button>
    </div>
  );
};

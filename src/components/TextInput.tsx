import React, { useState } from 'react';
import { MessageSquareText, Sparkles, AlertCircle, RefreshCw } from 'lucide-react';
import { AiParseResponse, Product } from '../types';

interface TextInputProps {
  products: Product[];
  onParsed: (result: AiParseResponse) => void;
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
  apiKey?: string;
  onOpenApiKeyModal?: () => void;
}

export const TextInput: React.FC<TextInputProps> = ({
  products,
  onParsed,
  isLoading,
  setIsLoading,
  apiKey,
  onOpenApiKeyModal,
}) => {
  const [textValue, setTextValue] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const sampleTexts = [
    '1号15个，2号20个，3号12个，4号7个，5号10个，7号5，8号3，9号11',
    '今天档口销售：健康配套 10粒，肉干肉丝 18，肉干肉丝蛋 8，热狗蛋 5，火腿蛋 12，乌达 15粒',
    '早市：1号 10、2号 15、3号 8；晚市：1号 5、2号 10、8号至尊 4、9号乌达 10',
  ];

  const handleAnalyzeText = async () => {
    if (!textValue.trim()) {
      setErrorMessage('请输入今天的销售文字内容或选填范例');
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);

    try {
      const keyToSend = apiKey || localStorage.getItem('gemini_api_key') || '';
      const res = await fetch('/api/parse-ledger', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-gemini-api-key': keyToSend,
        },
        body: JSON.stringify({
          textInput: textValue,
          products,
          apiKey: keyToSend,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || '解析失败，请检查数据重试');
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
      <div>
        <h3 className="text-base font-bold text-amber-950 flex items-center gap-2">
          <MessageSquareText className="w-5 h-5 text-amber-600" />
          文字速记 / 口述销售智能解析
        </h3>
        <p className="text-xs text-slate-500 mt-1">
          可以直接输入或粘贴微信/口述速记文本，例如：“1号10个，2号15，肉干蛋8...”，AI 会自动对应编号计算。
        </p>
      </div>

      {/* Preset example pill tags */}
      <div className="space-y-1.5">
        <label className="text-xs font-semibold text-slate-600">点击一键填入范例：</label>
        <div className="flex flex-wrap gap-2">
          {sampleTexts.map((sample, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => {
                setTextValue(sample);
                setErrorMessage(null);
              }}
              className="text-xs px-2.5 py-1 bg-amber-50 text-amber-900 border border-amber-200 rounded-lg hover:bg-amber-100 transition-colors cursor-pointer text-left"
            >
              范例 {idx + 1}: “{sample.slice(0, 18)}...”
            </button>
          ))}
        </div>
      </div>

      {/* Text area */}
      <div>
        <textarea
          rows={4}
          value={textValue}
          onChange={(e) => {
            setTextValue(e.target.value);
            setErrorMessage(null);
          }}
          placeholder="请输入今天的销售记录，如：1号 15，2号 20，3号 12，4号 7，5号 10，8号 3，9号 11..."
          className="w-full text-xs sm:text-sm p-3 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 bg-white font-mono"
        />
      </div>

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
        disabled={!textValue.trim() || isLoading}
        onClick={handleAnalyzeText}
        className={`w-full py-3 px-4 rounded-xl font-bold text-sm flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer ${
          !textValue.trim() || isLoading
            ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
            : 'bg-amber-600 hover:bg-amber-700 text-white shadow-amber-600/20 active:scale-[0.99]'
        }`}
      >
        {isLoading ? (
          <>
            <RefreshCw className="w-4 h-4 animate-spin text-white" />
            <span>AI 正在分析文字销售记录...</span>
          </>
        ) : (
          <>
            <Sparkles className="w-4 h-4 text-amber-200" />
            <span>解析文字销售数据并生成财务报表</span>
          </>
        )}
      </button>
    </div>
  );
};

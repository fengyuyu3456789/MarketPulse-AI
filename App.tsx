import React, { useState, useEffect } from 'react';
import { Stock, ViewState, AnalysisResult } from './types';
import { DEFAULT_STOCKS, APP_TITLE, APP_SUBTITLE } from './constants';
import { StockCard } from './components/StockCard';
import { analyzeStocks } from './services/geminiService';
import MarkdownRenderer from './components/MarkdownRenderer';

const App: React.FC = () => {
  // State
  const [stocks, setStocks] = useState<Stock[]>(() => {
    const saved = localStorage.getItem('my_stocks');
    return saved ? JSON.parse(saved) : DEFAULT_STOCKS;
  });
  
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set(DEFAULT_STOCKS.map(s => s.id)));
  const [newSymbol, setNewSymbol] = useState('');
  const [newName, setNewName] = useState('');
  
  const [viewState, setViewState] = useState<ViewState>(ViewState.IDLE);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string>('');

  // Persist stocks
  useEffect(() => {
    localStorage.setItem('my_stocks', JSON.stringify(stocks));
  }, [stocks]);

  // Handlers
  const handleAddStock = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSymbol.trim()) return;
    
    const newStock: Stock = {
      id: Date.now().toString(),
      symbol: newSymbol.toUpperCase().trim(),
      name: newName.trim() || newSymbol.toUpperCase().trim(),
    };
    
    setStocks(prev => [...prev, newStock]);
    setSelectedIds(prev => new Set(prev).add(newStock.id)); // Auto-select new stock
    setNewSymbol('');
    setNewName('');
  };

  const handleDeleteStock = (id: string) => {
    setStocks(prev => prev.filter(s => s.id !== id));
    setSelectedIds(prev => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  };

  const handleToggleSelect = (id: string) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleSelectAll = () => {
    if (selectedIds.size === stocks.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(stocks.map(s => s.id)));
    }
  };

  const handleAnalyze = async () => {
    const selectedSymbols = stocks
      .filter(s => selectedIds.has(s.id))
      .map(s => `${s.symbol} ${s.name}`);

    if (selectedSymbols.length === 0) {
      alert("请至少选择一支股票。");
      return;
    }

    setViewState(ViewState.LOADING);
    setAnalysisResult(null);
    setErrorMsg('');

    try {
      const result = await analyzeStocks(selectedSymbols);
      setAnalysisResult(result);
      setViewState(ViewState.SUCCESS);
    } catch (err: any) {
      setErrorMsg(err.message || "Something went wrong");
      setViewState(ViewState.ERROR);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-sans transition-colors duration-300">
      
      {/* Header */}
      <header className="sticky top-0 z-10 backdrop-blur-md bg-white/80 dark:bg-slate-900/80 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center text-white font-bold shadow-lg shadow-blue-500/30">
              AI
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white leading-none">
                {APP_TITLE}
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                {APP_SUBTITLE}
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
             <span className="text-xs px-2 py-1 bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 rounded font-medium border border-green-200 dark:border-green-800">
               Gemini 2.5 Flash
             </span>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Sidebar: Stock Management */}
        <div className="lg:col-span-4 xl:col-span-3 space-y-6">
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-5 shadow-sm border border-slate-100 dark:border-slate-700">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-lg">自选股列表</h2>
              <button 
                onClick={handleSelectAll}
                className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline"
              >
                {selectedIds.size === stocks.length ? '取消全选' : '全选'}
              </button>
            </div>

            {/* Add Stock Form */}
            <form onSubmit={handleAddStock} className="mb-6 space-y-2 bg-slate-50 dark:bg-slate-900/50 p-3 rounded-xl border border-dashed border-slate-300 dark:border-slate-600">
              <input
                type="text"
                placeholder="代码 (如: BABA)"
                value={newSymbol}
                onChange={(e) => setNewSymbol(e.target.value)}
                className="w-full px-3 py-2 rounded-lg text-sm bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-blue-500 outline-none"
              />
              <input
                type="text"
                placeholder="名称 (如: 阿里巴巴)"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="w-full px-3 py-2 rounded-lg text-sm bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-blue-500 outline-none"
              />
              <button 
                type="submit"
                disabled={!newSymbol}
                className="w-full py-2 bg-slate-900 dark:bg-slate-700 text-white rounded-lg text-sm font-medium hover:bg-slate-800 dark:hover:bg-slate-600 disabled:opacity-50 transition-colors"
              >
                添加自选
              </button>
            </form>

            {/* List */}
            <div className="space-y-2 max-h-[500px] overflow-y-auto custom-scrollbar pr-1">
              {stocks.length === 0 ? (
                <p className="text-center text-slate-400 text-sm py-4">暂无自选股，请添加。</p>
              ) : (
                stocks.map(stock => (
                  <StockCard
                    key={stock.id}
                    stock={stock}
                    isSelected={selectedIds.has(stock.id)}
                    onToggle={handleToggleSelect}
                    onDelete={handleDeleteStock}
                  />
                ))
              )}
            </div>

            {/* Action Button */}
            <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-700 sticky bottom-0 bg-white dark:bg-slate-800">
              <button
                onClick={handleAnalyze}
                disabled={selectedIds.size === 0 || viewState === ViewState.LOADING}
                className={`
                  w-full py-3.5 rounded-xl text-white font-bold shadow-lg shadow-blue-500/20 transition-all transform active:scale-95 flex items-center justify-center gap-2
                  ${viewState === ViewState.LOADING 
                    ? 'bg-slate-400 cursor-not-allowed' 
                    : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500'}
                `}
              >
                {viewState === ViewState.LOADING ? (
                  <>
                    <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <span>智能分析中...</span>
                  </>
                ) : (
                  <>
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                    <span>获取动态分析 ({selectedIds.size})</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Right Content: Analysis Results */}
        <div className="lg:col-span-8 xl:col-span-9">
          {viewState === ViewState.IDLE && (
            <div className="h-full flex flex-col items-center justify-center text-slate-400 min-h-[400px] border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-3xl bg-slate-50/50 dark:bg-slate-900/50">
              <div className="w-20 h-20 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mb-4">
                <svg className="w-10 h-10 text-slate-300 dark:text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <p className="text-lg font-medium">在左侧选择股票，点击“获取动态分析”</p>
              <p className="text-sm mt-2 max-w-md text-center">AI 将实时检索全网最新财经新闻，按时间线整理并生成深度动态研报。</p>
            </div>
          )}

          {viewState === ViewState.ERROR && (
             <div className="p-6 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-2xl text-center">
               <div className="text-red-600 dark:text-red-400 font-bold mb-2">分析失败</div>
               <p className="text-sm text-red-500 dark:text-red-300">{errorMsg}</p>
             </div>
          )}

          {viewState === ViewState.LOADING && (
            <div className="space-y-6 animate-pulse">
               <div className="h-8 bg-slate-200 dark:bg-slate-700 rounded w-1/3"></div>
               <div className="space-y-3">
                 <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-full"></div>
                 <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-5/6"></div>
                 <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-4/6"></div>
               </div>
               <div className="h-64 bg-slate-200 dark:bg-slate-700 rounded-2xl"></div>
            </div>
          )}

          {viewState === ViewState.SUCCESS && analysisResult && (
            <div className="space-y-6 fade-in">
              <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-xl shadow-slate-200/50 dark:shadow-none border border-slate-100 dark:border-slate-700 overflow-hidden">
                {/* Report Header */}
                <div className="bg-gradient-to-r from-slate-50 to-white dark:from-slate-800 dark:to-slate-900 border-b border-slate-100 dark:border-slate-700 px-8 py-6">
                  <h2 className="text-2xl font-bold text-slate-800 dark:text-white flex items-center gap-3">
                    📊 智投动态研报
                  </h2>
                  <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
                    生成时间: {new Date().toLocaleString('zh-CN')}
                  </p>
                </div>

                {/* Report Content */}
                <div className="p-8">
                  <MarkdownRenderer content={analysisResult.markdown} />
                </div>

                {/* Grounding Sources (Footer) */}
                {analysisResult.groundingChunks && analysisResult.groundingChunks.length > 0 && (
                  <div className="bg-slate-50 dark:bg-slate-900/50 px-8 py-6 border-t border-slate-100 dark:border-slate-700">
                    <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">信息来源 (Google Grounding)</h4>
                    <div className="flex flex-wrap gap-2">
                      {analysisResult.groundingChunks.map((chunk, idx) => (
                        chunk.web?.uri && (
                          <a 
                            key={idx}
                            href={chunk.web.uri}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs flex items-center gap-1.5 px-3 py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded-full text-blue-600 dark:text-blue-400 hover:border-blue-300 transition-colors truncate max-w-[200px]"
                            title={chunk.web.title}
                          >
                            <svg className="w-3 h-3 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                            </svg>
                            <span className="truncate">{chunk.web.title || "Source"}</span>
                          </a>
                        )
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default App;

import React, { useState, useEffect } from 'react';
import { 
  LayoutGrid, 
  FileText, 
  Facebook, 
  MessageSquare, 
  Search, 
  Download, 
  Settings as SettingsIcon, 
  Plus, 
  History, 
  Trash2, 
  Copy, 
  Check,
  Loader2,
  ChevronRight,
  RefreshCw,
  Cpu,
  Zap,
  Share2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useStore } from './store/useStore';
import { SEO_PROMPTS } from './lib/prompts';
import { Project } from './types';
import { generateText } from './services/geminiService';

declare global {
  interface Window {
    aistudio?: {
      hasSelectedApiKey: () => Promise<boolean>;
      openSelectKey: () => Promise<void>;
    };
  }
}

export default function App() {
  const { 
    projects, 
    currentProject, 
    settings, 
    loadInitial, 
    saveProject, 
    setCurrentProject, 
    deleteProject, 
    clearHistory,
    setSettings
  } = useStore();

  const [activeTab, setActiveTab] = useState('seo');
  const [isGenerating, setIsGenerating] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [inputKeyword, setInputKeyword] = useState('');
  const [secondaryContent, setSecondaryContent] = useState('');
  const [articleGoal, setArticleGoal] = useState('Tối ưu SEO');
  const [toneOfVoice, setToneOfVoice] = useState('Chuyên nghiệp');
  const [topicType, setTopicType] = useState('Chia sẻ kiến thức');
  const [articleLength, setArticleLength] = useState('1500-3000');
  const [copied, setCopied] = useState<string | null>(null);
  const [testStatus, setTestStatus] = useState<Record<string, 'pending' | 'success' | 'error'>>({});
  const [hasApiKey, setHasApiKey] = useState(true);

  useEffect(() => {
    loadInitial();
    checkApiKey();
  }, []);

  const checkApiKey = async () => {
    if (window.aistudio?.hasSelectedApiKey) {
      const has = await window.aistudio.hasSelectedApiKey();
      setHasApiKey(has);
    }
  };

  const handleSelectKey = async () => {
    if (window.aistudio?.openSelectKey) {
      await window.aistudio.openSelectKey();
      setHasApiKey(true);
    }
  };

  const handleNewProject = () => {
    const newProj: Project = {
      id: Date.now().toString(),
      name: 'New Project',
      keyword: '',
      createdAt: Date.now(),
    };
    setCurrentProject(newProj);
    setInputKeyword('');
    setSecondaryContent('');
    setArticleGoal('Tối ưu SEO');
    setToneOfVoice('Chuyên nghiệp');
    setTopicType('Chia sẻ kiến thức');
    setArticleLength('1500-3000');
    setActiveTab('seo');
  };

  const handleGenerate = async () => {
    if (!inputKeyword) return alert('Vui lòng nhập từ khóa');
    setIsGenerating(true);
    
    const proj: Project = currentProject || {
      id: Date.now().toString(),
      name: inputKeyword,
      keyword: inputKeyword,
      createdAt: Date.now(),
      data: {}
    };

    try {
      // Parallelize independent steps and use Flash for faster auxiliary tasks
      const [keywordMap, outline] = await Promise.all([
        generateText(SEO_PROMPTS.KEYWORD_INTEL(inputKeyword), "You are a Senior SEO Strategist.", "gemini-3-flash-preview"),
        generateText(SEO_PROMPTS.OUTLINE_BUILDER(inputKeyword), "You are a Content Architect.", "gemini-3-flash-preview")
      ]);

      // Article Writer stays on Pro for maximum quality
      const article = await generateText(
        SEO_PROMPTS.ARTICLE_WRITER(inputKeyword, outline, {
          secondaryContent,
          goal: articleGoal,
          tone: toneOfVoice,
          topic: topicType,
          length: articleLength
        }), 
        "You are a Professional Content Writer specializing in SEO 2025.", 
        settings.textModel
      );
      
      // Repurpose can use Flash for speed
      const repurpose = await generateText(SEO_PROMPTS.REPURPOSE(article), "You are a Social Media Marketing Expert.", "gemini-3-flash-preview");

      // Robust parsing for repurpose content
      let facebook = "";
      let zalo = "";
      
      if (repurpose?.includes('B) Zalo OA Version:')) {
        const parts = repurpose.split('B) Zalo OA Version:');
        facebook = parts[0].replace('A) Facebook Version:', '').trim();
        zalo = parts[1].trim();
      } else {
        facebook = repurpose || "";
        zalo = repurpose || "";
      }

      const updatedProject: Project = {
        ...proj,
        name: inputKeyword,
        keyword: inputKeyword,
        secondaryContent,
        articleGoal,
        toneOfVoice,
        topicType,
        articleLength,
        data: {
          ...proj.data,
          keywordMap,
          outline,
          article,
          facebook,
          zalo,
        }
      };
      saveProject(updatedProject);
      setCurrentProject(updatedProject);
    } catch (error: any) {
      alert(`Lỗi: ${error.message}`);
    } finally {
      setIsGenerating(false);
    }
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className="flex h-screen bg-[#F8F9FA] text-[#1A1A1A] font-sans">
      {/* Sidebar */}
      <aside className="w-72 bg-white border-r border-[#E5E7EB] flex flex-col">
        <div className="p-6 border-b border-[#E5E7EB]">
          <h1 className="text-xl font-bold tracking-tight flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white">
              <Zap size={18} />
            </div>
            DUY MINH GENSEO <span className="text-xs font-normal opacity-50">Cloud</span>
          </h1>
        </div>
        
        <div className="flex-1 overflow-y-auto p-4 space-y-6">
          <button onClick={handleNewProject} className="w-full py-3 px-4 bg-indigo-600 text-white rounded-xl font-medium flex items-center justify-center gap-2 hover:bg-indigo-700 transition-all shadow-sm">
            <Plus size={18} /> New Project
          </button>

          <div>
            <h3 className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider mb-3 px-2 flex items-center gap-2">
              <History size={12} /> History
            </h3>
            <div className="space-y-1">
              {projects.map(p => (
                <div key={p.id} onClick={() => { 
                  setCurrentProject(p); 
                  setInputKeyword(p.keyword); 
                  setSecondaryContent(p.secondaryContent || '');
                  setArticleGoal(p.articleGoal || 'Tối ưu SEO');
                  setToneOfVoice(p.toneOfVoice || 'Chuyên nghiệp');
                  setTopicType(p.topicType || 'Chia sẻ kiến thức');
                  setArticleLength(p.articleLength || '1500-3000');
                }} className={`group flex items-center justify-between p-3 rounded-xl cursor-pointer transition-all ${currentProject?.id === p.id ? 'bg-indigo-50 text-indigo-700' : 'hover:bg-zinc-50'}`}>
                  <div className="flex items-center gap-3 overflow-hidden">
                    <FileText size={16} className="shrink-0 opacity-40" />
                    <span className="truncate text-sm font-medium">{p.name}</span>
                  </div>
                  <button onClick={(e) => { e.stopPropagation(); deleteProject(p.id); }} className="opacity-0 group-hover:opacity-100 p-1 hover:text-red-500 transition-all">
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="p-4 border-t border-[#E5E7EB] space-y-2">
          <button onClick={() => setShowSettings(true)} className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-zinc-100 transition-all text-sm font-medium">
            <SettingsIcon size={18} className="opacity-60" /> Settings
          </button>
          <button onClick={clearHistory} className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-red-50 text-red-600 transition-all text-sm font-medium">
            <Trash2 size={18} className="opacity-60" /> Clear History
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 bg-white border-b border-[#E5E7EB] flex items-center justify-between px-8">
          <div className="flex items-center gap-4">
            <span className="text-sm font-medium text-zinc-400">Workspace</span>
            <ChevronRight size={14} className="text-zinc-300" />
            <span className="text-sm font-semibold">{currentProject?.name || 'Untitled'}</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-50 rounded-full text-xs font-medium text-emerald-700 border border-emerald-100">
              <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
              Cloud AI Active
            </div>
          </div>
        </header>

        <div className="flex-1 flex overflow-hidden">
          {/* Left: Input Form */}
          <div className="w-[400px] border-r border-[#E5E7EB] bg-white p-8 overflow-y-auto">
            <div className="space-y-8">
              {!hasApiKey && (
                <div className="bg-amber-50 border border-amber-200 p-4 rounded-2xl space-y-3">
                  <div className="flex items-center gap-3 text-amber-700">
                    <Zap size={18} className="shrink-0" />
                    <span className="text-xs font-bold uppercase tracking-wider">Hết hạn mức (Quota)</span>
                  </div>
                  <p className="text-xs text-amber-600 leading-relaxed">
                    Hệ thống đang quá tải. Vui lòng cấu hình API Key cá nhân để tiếp tục sử dụng không giới hạn.
                  </p>
                  <button onClick={handleSelectKey} className="w-full py-2 bg-amber-600 text-white rounded-xl text-xs font-bold hover:bg-amber-700 transition-all">
                    Cấu hình API Key
                  </button>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-zinc-400 uppercase tracking-widest mb-4">Target Keyword</label>
                <div className="relative">
                  <input type="text" value={inputKeyword} onChange={(e) => setInputKeyword(e.target.value)} placeholder="e.g. Cách làm SEO 2025" className="w-full p-4 bg-zinc-50 border border-zinc-200 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all font-medium" />
                  <Search className="absolute right-4 top-4 text-zinc-300" size={20} />
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-zinc-400 uppercase tracking-widest mb-2">Mục tiêu bài viết</label>
                  <select value={articleGoal} onChange={(e) => setArticleGoal(e.target.value)} className="w-full p-3 bg-zinc-50 border border-zinc-200 rounded-xl text-sm outline-none">
                    <option value="Tối ưu SEO">Tối ưu SEO</option>
                    <option value="Tăng traffic web">Tăng traffic web</option>
                    <option value="Lead form">Lead form</option>
                    <option value="Branding">Branding</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-400 uppercase tracking-widest mb-2">Giọng văn</label>
                  <select value={toneOfVoice} onChange={(e) => setToneOfVoice(e.target.value)} className="w-full p-3 bg-zinc-50 border border-zinc-200 rounded-xl text-sm outline-none">
                    <option value="Chuyên nghiệp">Chuyên nghiệp</option>
                    <option value="Nhẹ nhàng">Nhẹ nhàng</option>
                    <option value="Hài hước">Hài hước</option>
                    <option value="Trang trọng">Trang trọng</option>
                    <option value="Thân thiện">Thân thiện</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-400 uppercase tracking-widest mb-2">Chủ đề</label>
                  <select value={topicType} onChange={(e) => setTopicType(e.target.value)} className="w-full p-3 bg-zinc-50 border border-zinc-200 rounded-xl text-sm outline-none">
                    <option value="Chia sẻ kiến thức">Chia sẻ kiến thức</option>
                    <option value="Giới thiệu sản phẩm">Giới thiệu sản phẩm</option>
                    <option value="Khuyến mãi">Khuyến mãi</option>
                    <option value="Tin tức">Tin tức</option>
                    <option value="Review">Review</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-400 uppercase tracking-widest mb-2">Độ dài (từ)</label>
                  <input type="text" value={articleLength} onChange={(e) => setArticleLength(e.target.value)} placeholder="Ví dụ: 1500-3000" className="w-full p-3 bg-zinc-50 border border-zinc-200 rounded-xl text-sm outline-none" />
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-400 uppercase tracking-widest mb-2">Nội dung phụ (Không bắt buộc)</label>
                  <textarea value={secondaryContent} onChange={(e) => setSecondaryContent(e.target.value)} placeholder="Thêm các ý chính hoặc thông tin bổ sung..." className="w-full p-3 bg-zinc-50 border border-zinc-200 rounded-xl text-sm outline-none min-h-[100px] resize-none" />
                </div>
              </div>

              <button onClick={handleGenerate} disabled={isGenerating} className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-bold text-lg flex items-center justify-center gap-3 hover:bg-indigo-700 disabled:bg-zinc-300 transition-all shadow-lg shadow-indigo-200">
                {isGenerating ? <Loader2 className="animate-spin" size={20} /> : <Cpu size={20} />}
                Generate with Gemini
              </button>

              <div className="pt-8 border-t border-zinc-100">
                <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-widest mb-6">Engine Steps</h4>
                <div className="space-y-4">
                  {['Keyword Intel', 'Outline Builder', 'Article Writer', 'Social Repurpose'].map((step, i) => (
                    <div key={i} className="flex items-center justify-between">
                      <span className="text-sm font-medium text-zinc-600">{step}</span>
                      <div className={`w-2 h-2 rounded-full ${isGenerating ? 'bg-indigo-400 animate-pulse' : 'bg-zinc-200'}`} />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Right: Tabs & Output */}
          <div className="flex-1 bg-[#F8F9FA] flex flex-col overflow-hidden">
            <div className="px-8 pt-6 bg-white border-b border-[#E5E7EB]">
              <div className="flex gap-8">
                {[
                  { id: 'seo', label: 'SEO Article', icon: FileText },
                  { id: 'fb', label: 'Facebook', icon: Facebook },
                  { id: 'zalo', label: 'Zalo OA', icon: MessageSquare },
                  { id: 'map', label: 'Keyword Map', icon: Search },
                  { id: 'export', label: 'Export', icon: Download },
                ].map(tab => (
                  <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`pb-4 text-sm font-semibold flex items-center gap-2 transition-all relative ${activeTab === tab.id ? 'text-indigo-600' : 'text-zinc-400 hover:text-zinc-600'}`}>
                    <tab.icon size={16} />
                    {tab.label}
                    {activeTab === tab.id && <motion.div layoutId="activeTab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-600" />}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-8">
              <AnimatePresence mode="wait">
                <motion.div key={activeTab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="max-w-4xl mx-auto">
                  {activeTab === 'seo' && (
                    <div className="bg-white rounded-3xl border border-zinc-200 shadow-sm overflow-hidden">
                      <div className="p-6 border-b border-zinc-100 flex justify-between items-center bg-zinc-50/50">
                        <h3 className="font-bold text-lg">SEO Article Content</h3>
                        <button onClick={() => copyToClipboard(currentProject?.data?.article || '', 'seo')} className="p-2 hover:bg-white rounded-xl border border-zinc-200 transition-all flex items-center gap-2 text-xs font-bold">
                          {copied === 'seo' ? <Check size={14} className="text-emerald-500" /> : <Copy size={14} />}
                          {copied === 'seo' ? 'Copied' : 'Copy'}
                        </button>
                      </div>
                      <div className="p-10 prose prose-zinc max-w-none text-zinc-700">
                        {currentProject?.data?.article ? <div className="whitespace-pre-wrap leading-relaxed">{currentProject.data.article}</div> : <div className="text-center py-20 text-zinc-300 italic">Chưa có nội dung.</div>}
                      </div>
                    </div>
                  )}

                  {activeTab === 'fb' && (
                    <div className="bg-white rounded-3xl border border-zinc-200 shadow-sm p-8">
                      <div className="flex justify-between items-center mb-8">
                        <h3 className="font-bold text-lg flex items-center gap-2"><Facebook className="text-blue-600" /> Facebook Repurpose</h3>
                        <button onClick={() => copyToClipboard(currentProject?.data?.facebook || '', 'fb')} className="p-2 hover:bg-zinc-100 rounded-xl border border-zinc-200 transition-all flex items-center gap-2 text-xs font-bold">
                          {copied === 'fb' ? <Check size={14} className="text-emerald-500" /> : <Copy size={14} />}
                          Copy Post
                        </button>
                      </div>
                      <div className="p-6 bg-zinc-50 rounded-2xl border border-zinc-100 whitespace-pre-wrap font-medium text-zinc-800">
                        {currentProject?.data?.facebook || 'Generate content to see Facebook version.'}
                      </div>
                    </div>
                  )}

                  {activeTab === 'zalo' && (
                    <div className="bg-white rounded-3xl border border-zinc-200 shadow-sm p-8">
                      <div className="flex justify-between items-center mb-8">
                        <h3 className="font-bold text-lg flex items-center gap-2"><MessageSquare className="text-blue-500" /> Zalo OA Version</h3>
                        <button onClick={() => copyToClipboard(currentProject?.data?.zalo || '', 'zalo')} className="p-2 hover:bg-zinc-100 rounded-xl border border-zinc-200 transition-all flex items-center gap-2 text-xs font-bold">
                          {copied === 'zalo' ? <Check size={14} className="text-emerald-500" /> : <Copy size={14} />}
                          Copy Post
                        </button>
                      </div>
                      <div className="p-6 bg-zinc-50 rounded-2xl border border-zinc-100 whitespace-pre-wrap font-medium text-zinc-800">
                        {currentProject?.data?.zalo || 'Generate content to see Zalo version.'}
                      </div>
                    </div>
                  )}

                  {activeTab === 'export' && (
                    <div className="bg-white rounded-3xl border border-zinc-200 p-12 text-center space-y-8">
                      <Download size={48} className="mx-auto text-indigo-500" />
                      <h3 className="text-2xl font-bold">Export Project</h3>
                      <div className="flex justify-center gap-4">
                        <button onClick={() => {
                          const blob = new Blob([currentProject?.data?.article || ''], { type: 'text/markdown' });
                          const url = URL.createObjectURL(blob);
                          const a = document.createElement('a');
                          a.href = url;
                          a.download = `${currentProject?.name}.md`;
                          a.click();
                        }} className="px-8 py-4 bg-indigo-600 text-white rounded-2xl font-bold">Download Markdown</button>
                      </div>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </main>

      {/* Settings Modal */}
      <AnimatePresence>
        {showSettings && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="bg-white w-full max-w-md rounded-[32px] shadow-2xl overflow-hidden">
              <div className="p-8 border-b border-zinc-100 flex justify-between items-center">
                <h3 className="text-xl font-bold">AI Settings</h3>
                <button onClick={() => setShowSettings(false)} className="p-2 hover:bg-zinc-100 rounded-full transition-all"><Plus size={24} className="rotate-45" /></button>
              </div>
              <div className="p-8 space-y-6">
                <div>
                  <label className="block text-xs font-bold text-zinc-400 uppercase tracking-widest mb-2">Text Model</label>
                  <select value={settings.textModel} onChange={(e) => setSettings({ ...settings, textModel: e.target.value })} className="w-full p-3 bg-zinc-50 border border-zinc-200 rounded-xl text-sm outline-none">
                    <option value="gemini-3.1-pro-preview">Gemini 3.1 Pro (Best for SEO)</option>
                    <option value="gemini-3-flash-preview">Gemini 3 Flash (Fast)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-zinc-400 uppercase tracking-widest mb-2">Image Model</label>
                  <select value={settings.imageModel} onChange={(e) => setSettings({ ...settings, imageModel: e.target.value })} className="w-full p-3 bg-zinc-50 border border-zinc-200 rounded-xl text-sm outline-none">
                    <option value="gemini-2.5-flash-image">Gemini 2.5 Flash Image</option>
                  </select>
                </div>
              </div>
              <div className="p-8 bg-zinc-50 border-t border-zinc-100">
                <button onClick={() => setShowSettings(false)} className="w-full py-4 bg-black text-white rounded-2xl font-bold">Save & Close</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

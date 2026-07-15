import React, { useState, useEffect } from 'react';
import { 
  X, 
  Search, 
  Book, 
  Trash2, 
  Download, 
  Edit3, 
  ArrowRight, 
  FileText, 
  Printer, 
  Save, 
  Copy, 
  Check, 
  CheckCircle2, 
  GraduationCap,
  ChevronRight
} from 'lucide-react';
import { SavedExplanation, ConceptExplanation } from '../types';
import { motion, AnimatePresence } from 'motion/react';

interface NotebookModalProps {
  isOpen: boolean;
  onClose: () => void;
  savedExplanations: SavedExplanation[];
  onDeleteSaved: (id: string) => void;
  onUpdateSaved: (id: string, updated: Partial<SavedExplanation>) => void;
  onSelectSaved: (topicName: string) => void;
  theme: 'light' | 'dark' | 'sepia';
  themeStyle: any;
}

export function NotebookModal({
  isOpen,
  onClose,
  savedExplanations,
  onDeleteSaved,
  onUpdateSaved,
  onSelectSaved,
  theme,
  themeStyle
}: NotebookModalProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [editingNotesId, setEditingNotesId] = useState<string | null>(null);
  const [tempNotes, setTempNotes] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showSaveSuccess, setShowSaveSuccess] = useState<string | null>(null);

  // Initialize selected item on load
  useEffect(() => {
    if (savedExplanations.length > 0 && !selectedItemId) {
      setSelectedItemId(savedExplanations[0].id);
    }
  }, [savedExplanations, selectedItemId]);

  if (!isOpen) return null;

  // Filter explanations by search query
  const filteredItems = savedExplanations.filter(item => 
    item.topicName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (item.explanation.subjectName && item.explanation.subjectName.toLowerCase().includes(searchQuery.toLowerCase())) ||
    item.explanation.coreIdea.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (item.customNotes && item.customNotes.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const selectedItem = savedExplanations.find(item => item.id === selectedItemId) || filteredItems[0] || null;

  const handleCopyText = (item: SavedExplanation) => {
    const textToCopy = `📚 SimpliLearn Study Guide: ${item.topicName}
Subject: ${item.explanation.subjectName || "Multi-Disciplinary"}
Saved on: ${new Date(item.savedAt).toLocaleDateString()}

💡 Core Idea:
${item.explanation.coreIdea}

✨ Analogy (${item.explanation.analogyTitle}):
"${item.explanation.analogy}"

📝 Summary In a Nutshell:
"${item.explanation.summaryText}"

🔑 Key Takeaways:
${item.explanation.keyPoints.map((kp, idx) => `${idx + 1}. ${kp}`).join('\n')}

✍️ My Notes:
${item.customNotes || "No annotations."}`;

    navigator.clipboard.writeText(textToCopy);
    setCopiedId(item.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleExportSingleMarkdown = (item: SavedExplanation) => {
    const filename = `${item.topicName.toLowerCase().replace(/[^a-z0-9]+/g, '_')}_study_guide.md`;
    const content = `# 📚 ${item.topicName} — Study Guide
*Subject: ${item.explanation.subjectName || "Science/Academic"}*
*Archived on: ${new Date(item.savedAt).toLocaleString()}*

---

## 💡 The Core Idea
${item.explanation.coreIdea}

## ✨ Mental Analogy: ${item.explanation.analogyTitle}
> "${item.explanation.analogy}"

## 📜 In a Nutshell Summary
**${item.explanation.summaryText}**

## 🔑 Key Takeaways & Milestones
${item.explanation.keyPoints.map((kp, idx) => `- **[${idx + 1}]** ${kp}`).join('\n')}

---

## ✍️ Custom Comments & Classroom Annotations
${item.customNotes ? `*"${item.customNotes}"*` : "_No personalized study comments added yet._"}

---
*Generated using SimpliLearn — Making Complex Concepts Understandable*`;

    const blob = new Blob([content], { type: 'text/markdown;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExportAllMarkdown = () => {
    if (savedExplanations.length === 0) return;

    let content = `# 📚 SimpliLearn Unified Notebook
*Total Saved Concepts: ${savedExplanations.length}*
*Created on: ${new Date().toLocaleDateString()}*

==================================================

`;

    savedExplanations.forEach((item, index) => {
      content += `## [${index + 1}] Concept: ${item.topicName}
*Subject: ${item.explanation.subjectName || "Multi-Disciplinary"}*
*Date Saved: ${new Date(item.savedAt).toLocaleString()}*

### 💡 Core Concept
${item.explanation.coreIdea}

### ✨ Relatable Analogy: ${item.explanation.analogyTitle}
> "${item.explanation.analogy}"

### 📜 nutshell Summary
> "${item.explanation.summaryText}"

### 🔑 Key Takeaways
${item.explanation.keyPoints.map((kp, idx) => `${idx + 1}. ${kp}`).join('\n')}

### ✍️ Footnotes & Annotations
${item.customNotes ? `"${item.customNotes}"` : "_No footnotes write-ups added yet._"}

==================================================

`;
    });

    const blob = new Blob([content], { type: 'text/markdown;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `SimpliLearn_Complete_Study_Notebook.md`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrint = (item: SavedExplanation) => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      window.print();
      return;
    }
    
    printWindow.document.write(`
      <html>
        <head>
          <title>${item.topicName} — Study Guide</title>
          <style>
            body { 
              font-family: system-ui, -apple-system, sans-serif; 
              color: #1e293b; 
              padding: 40px; 
              line-height: 1.6; 
              max-width: 800px; 
              margin: 0 auto; 
            }
            h1 { 
              color: #4f46e5; 
              border-bottom: 2px solid #e2e8f0; 
              padding-bottom: 12px; 
              margin-bottom: 8px; 
              font-size: 28px; 
              letter-spacing: -0.02em;
            }
            .subtitle {
              font-size: 14px;
              color: #64748b;
              margin-bottom: 30px;
              font-weight: 500;
              text-transform: uppercase;
              letter-spacing: 0.05em;
            }
            .section { 
              margin-bottom: 30px; 
            }
            .section-title { 
              font-weight: 700; 
              font-size: 13px; 
              text-transform: uppercase; 
              letter-spacing: 0.1em; 
              color: #475569; 
              margin-bottom: 12px; 
              border-left: 4px solid #4f46e5; 
              padding-left: 12px; 
            }
            .bubble { 
              background: #fafafa; 
              border: 1px solid #e2e8f0;
              border-radius: 12px; 
              padding: 16px;
              font-size: 15px;
            }
            .analogy-bubble { 
              background: #fffbeb; 
              border: 1px dashed #fef3c7; 
              border-radius: 12px; 
              padding: 18px; 
              font-style: italic; 
              color: #78350f; 
              font-size: 15px;
            }
            .points { 
              list-style: decimal; 
              padding-left: 20px; 
              margin: 0;
            }
            .points li { 
              margin-bottom: 10px; 
              font-size: 14px; 
            }
            .notes-box { 
              background: #f8fafc; 
              border-radius: 12px; 
              padding: 16px; 
              border: 1px solid #e2e8f0; 
              font-style: italic; 
              font-size: 14px;
            }
            @media print {
              body { padding: 20px; }
              button { display: none; }
            }
          </style>
        </head>
        <body>
          <h1>${item.topicName}</h1>
          <div class="subtitle">Subject: ${item.explanation.subjectName || "Science / Academic"} | Saved: ${new Date(item.savedAt).toLocaleDateString()}</div>
          
          <div class="section">
            <div class="section-title">💡 General Concept / Core Idea</div>
            <div class="bubble">${item.explanation.coreIdea}</div>
          </div>
          
          <div class="section">
            <div class="section-title">✨ Mental Analogy: ${item.explanation.analogyTitle}</div>
            <div class="analogy-bubble">"${item.explanation.analogy}"</div>
          </div>
          
          <div class="section">
            <div class="section-title">📜 nutshell Summary</div>
            <div class="bubble"><strong>${item.explanation.summaryText}</strong></div>
          </div>
          
          <div class="section">
            <div class="section-title">🔑 Key takeaways</div>
            <ol class="points">
              ${item.explanation.keyPoints.map(p => `<li>${p}</li>`).join('')}
            </ol>
          </div>
          
          <div class="section">
            <div class="section-title">✍️ Personal Study Comments</div>
            <div class="notes-box">${item.customNotes || "_No annotations saved._"}</div>
          </div>
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
      printWindow.close();
    }, 350);
  };

  const handleStartEditingNotes = (item: SavedExplanation) => {
    setEditingNotesId(item.id);
    setTempNotes(item.customNotes || "");
  };

  const handleSaveNotes = (id: string) => {
    onUpdateSaved(id, { customNotes: tempNotes });
    setEditingNotesId(null);
    setShowSaveSuccess(id);
    setTimeout(() => setShowSaveSuccess(null), 2000);
  };

  const cardStyle = theme === 'dark' 
    ? 'bg-slate-900 border-slate-800 text-white' 
    : theme === 'sepia' 
      ? 'bg-[#faf6f0] border-[#e6d9c5] text-[#433422]' 
      : 'bg-white border-slate-200 text-slate-900';

  const modalBg = theme === 'dark' 
    ? 'bg-[#0f172a] border-slate-800 text-white' 
    : theme === 'sepia' 
      ? 'bg-[#fcf8f2] border-[#e6d9c5] text-[#433422]' 
      : 'bg-slate-50 border-slate-200 text-slate-900';

  const contentCardBg = theme === 'dark' 
    ? 'bg-slate-900/40 border-slate-800 text-slate-300' 
    : theme === 'sepia' 
      ? 'bg-[#f5efe6] border-[#e6d9c5] text-[#5c4a37]' 
      : 'bg-white border-slate-200 text-slate-600';

  const innerThemeStyles = {
    light: {
      accent: 'indigo-600',
      accentText: 'text-indigo-600',
      accentBg: 'bg-indigo-50/50',
      accentHover: 'hover:bg-indigo-50',
      textSec: 'text-slate-400',
      border: 'border-slate-200',
      input: 'bg-white border-slate-200 hover:border-slate-300 focus:border-indigo-500'
    },
    dark: {
      accent: 'indigo-500',
      accentText: 'text-indigo-400',
      accentBg: 'bg-indigo-950/25',
      accentHover: 'hover:bg-indigo-950/40',
      textSec: 'text-slate-400',
      border: 'border-slate-800',
      input: 'bg-slate-800 border-slate-700 hover:border-slate-600 focus:border-indigo-500 text-white'
    },
    sepia: {
      accent: 'indigo-800',
      accentText: 'text-amber-900',
      accentBg: 'bg-[#f0e6d6]',
      accentHover: 'hover:bg-[#eae0cf]',
      textSec: 'text-[#8a765e]',
      border: 'border-[#e6d9c5]',
      input: 'bg-[#faf6f0] border-[#e6d9c5] hover:border-[#ebd2b1] focus:border-amber-800 text-[#433422]'
    }
  };

  const innerStyle = innerThemeStyles[theme];

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Underlay Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-[#020617]/70 backdrop-blur-sm"
        />

        {/* Modal Window Container */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          transition={{ type: 'spring', damping: 25, stiffness: 350 }}
          className={`relative w-full max-w-6xl h-[85vh] rounded-2xl flex flex-col overflow-hidden shadow-2xl border ${modalBg}`}
        >
          {/* Top Panel Actions Header */}
          <div className={`p-4 md:px-6 flex items-center justify-between border-b ${innerStyle.border} shrink-0`}>
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/15">
                <Book className="w-5 h-5 text-white" />
              </div>
              <div className="text-left">
                <h2 className="text-base font-extrabold tracking-tight font-display">My Study Notebook</h2>
                <p className="text-[10px] uppercase font-mono tracking-widest text-slate-400">Archived Study Companion Guides</p>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              {savedExplanations.length > 0 && (
                <button
                  onClick={handleExportAllMarkdown}
                  className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border border-transparent bg-slate-900 dark:bg-slate-800 text-white hover:bg-indigo-600 transition-colors text-xs font-bold cursor-pointer"
                  title="Archive all explanations into a single markdown file"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Export Entire Notebook (.md)</span>
                  <span className="sm:hidden">Export All</span>
                </button>
              )}

              <button
                onClick={onClose}
                className="p-1 px-1.5 rounded-lg hover:bg-red-500/10 hover:text-red-500 transition-colors cursor-pointer text-slate-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Main Workspace Frame */}
          <div className="flex-1 flex min-h-0 divide-x divide-slate-100 dark:divide-slate-800">
            
            {/* Left side column: Archive Search + Items List */}
            <div className="w-full md:w-80 lg:w-96 shrink-0 flex flex-col min-h-0 h-full p-4 space-y-4">
              
              {/* Notebook Local Search */}
              <div className="relative shrink-0">
                <input
                  type="text"
                  placeholder="Search by topic, notes, content..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className={`w-full pl-9 pr-4 py-2 text-xs rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 border transition-all ${innerStyle.input}`}
                />
                <Search className="absolute left-3.5 top-3 w-3.5 h-3.5 text-slate-400" />
              </div>

              {/* Items directory count list */}
              <div className="flex-1 overflow-y-auto space-y-2 pr-1.5">
                {savedExplanations.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center p-6 border-2 border-dashed border-slate-200/50 dark:border-slate-800 rounded-xl">
                    <Book className="w-10 h-10 text-slate-300 mb-2" />
                    <h4 className="text-xs font-bold text-slate-500">No Explanations Bookmarked</h4>
                    <p className="text-[10px] text-slate-400 mt-1 max-w-[200px]">Click the standard "Save to Notebook" footer button during active guides.</p>
                  </div>
                ) : filteredItems.length === 0 ? (
                  <div className="text-center py-12">
                    <p className="text-xs font-bold text-slate-400">No matches for current query.</p>
                  </div>
                ) : (
                  filteredItems.map((item) => {
                    const isSelected = selectedItemId === item.id;
                    return (
                      <div
                        key={item.id}
                        onClick={() => setSelectedItemId(item.id)}
                        className={`p-3.5 rounded-xl border transition-all text-left group relative cursor-pointer ${
                          isSelected 
                            ? 'bg-indigo-600/10 border-indigo-500 text-indigo-700 dark:bg-indigo-950/20 dark:border-indigo-400' 
                            : 'bg-white hover:bg-slate-100/50 border-slate-200 dark:bg-slate-900/40 dark:border-slate-800'
                        }`}
                      >
                        <h4 className="text-xs font-bold font-display line-clamp-1 truncate pr-6 sm:max-w-[240px]">
                          {item.topicName}
                        </h4>
                        
                        <p className="text-[10px] text-slate-400 mt-0.5 font-sans line-clamp-1 pr-6">
                          {item.explanation.coreIdea}
                        </p>

                        {item.customNotes && (
                          <div className={`mt-2 p-1 px-1.5 rounded text-[9px] line-clamp-1 italic ${
                            isSelected ? 'bg-indigo-50/50 text-indigo-900 border border-indigo-100' : 'bg-amber-50 text-amber-900 border border-amber-100/60'
                          }`}>
                            Notes: "{item.customNotes}"
                          </div>
                        )}

                        <div className="flex items-center justify-between mt-2 pt-1.5 border-t border-slate-100 dark:border-slate-800/60">
                          <span className={`text-[8px] font-bold px-1.5 py-0.5 rounded ${
                            isSelected ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-100 text-slate-500 dark:bg-slate-800/80'
                          }`}>
                            {item.explanation.subjectName || "Science"}
                          </span>
                          <span className="text-[8px] font-mono text-slate-400">
                            {new Date(item.savedAt).toLocaleDateString()}
                          </span>
                        </div>

                        {/* Quick Trash delete hook */}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteSaved(item.id);
                            if (selectedItemId === item.id) {
                              setSelectedItemId(null);
                            }
                          }}
                          className="absolute top-3.5 right-3 p-1 rounded-md text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                          title="Remove concept from archive"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Right side panel: Selected Explanation detailed study cards */}
            <div className="flex-1 h-full flex flex-col min-h-0 bg-white/40 dark:bg-slate-900/40 divide-y divide-slate-100 dark:divide-slate-800">
              {selectedItem ? (
                <div className="flex-1 flex flex-col min-h-0">
                  {/* Detailed Item Header controls */}
                  <div className={`p-4 md:px-6 flex flex-col sm:flex-row items-start sm:items-center sm:justify-between border-b ${innerStyle.border} shrink-0 bg-slate-50/50 dark:bg-slate-900/30 gap-4 sm:gap-0`}>
                    <div className="text-left">
                      <div className="flex items-center space-x-2">
                        <span className="text-[9px] bg-indigo-600 text-white font-extrabold px-2 py-0.5 rounded">
                          {selectedItem.explanation.subjectName || "General Academic"}
                        </span>
                        <span className="text-[10px] font-mono text-slate-400 font-medium tracking-wide">
                          Saved {new Date(selectedItem.savedAt).toLocaleDateString()}
                        </span>
                      </div>
                      <h3 className="text-lg font-extrabold tracking-tight font-display mt-1 text-slate-900 dark:text-white">
                        {selectedItem.topicName}
                      </h3>
                    </div>

                    <div className="flex items-center space-x-1.5 shrink-0">
                      <button
                        onClick={() => {
                          onSelectSaved(selectedItem.topicName);
                          onClose();
                        }}
                        className={`flex items-center space-x-1 px-3 py-1.5 rounded-lg border text-xs font-bold cursor-pointer transition-colors ${innerStyle.accentBg} ${innerStyle.accentText} ${innerStyle.accentHover}`}
                        title="Load study sandbox metrics of active topic"
                      >
                        <span>Study Live</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={() => handleCopyText(selectedItem)}
                        className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 cursor-pointer"
                        title={copiedId === selectedItem.id ? "Copied" : "Copy layout guide"}
                      >
                        {copiedId === selectedItem.id ? (
                          <Check className="w-4 h-4 text-emerald-500" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                      </button>

                      <button
                        onClick={() => handleExportSingleMarkdown(selectedItem)}
                        className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 cursor-pointer"
                        title="Download Markdown guide (.md)"
                      >
                        <Download className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => handlePrint(selectedItem)}
                        className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 cursor-pointer"
                        title="Print / Save card as PDF layout"
                      >
                        <Printer className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => {
                          onDeleteSaved(selectedItem.id);
                          setSelectedItemId(null);
                        }}
                        className="p-1.5 rounded-lg border border-red-200 dark:border-red-950/20 bg-red-50/50 dark:bg-red-950/10 text-red-500 hover:bg-red-500 hover:text-white dark:hover:bg-red-600 transition-colors cursor-pointer"
                        title="Delete from archive"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Scroller pane showing breakdown details */}
                  <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6 text-left">
                    
                    {/* Core idea card row */}
                    <div className={`p-5 rounded-2xl border ${contentCardBg}`}>
                      <div className="flex items-center space-x-2 mb-3">
                        <div className="w-2 h-4 bg-sky-500 rounded-full"></div>
                        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 font-display">Core Concept / Main Idea</h4>
                      </div>
                      <p className="text-slate-700 dark:text-slate-300 text-sm leading-relaxed font-sans">
                        {selectedItem.explanation.coreIdea}
                      </p>
                    </div>

                    {/* Analogy Card Row */}
                    <div className={`p-5 rounded-2xl border ${contentCardBg} bg-[#fffbf0]/40`}>
                      <div className="flex items-center space-x-2 mb-3">
                        <div className="w-2 h-4 bg-amber-500 rounded-full"></div>
                        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 font-display">Relatable Analogy: {selectedItem.explanation.analogyTitle}</h4>
                      </div>
                      <div className="bg-amber-50/60 dark:bg-amber-950/25 border border-amber-100/70 dark:border-amber-900/30 rounded-xl p-4">
                        <p className="text-amber-950/90 dark:text-amber-300 text-sm italic leading-relaxed font-sans">
                          "{selectedItem.explanation.analogy}"
                        </p>
                      </div>
                    </div>

                    {/* nutshell Summary Block */}
                    <div className={`p-5 rounded-2xl border ${contentCardBg}`}>
                      <div className="flex items-center space-x-2 mb-3">
                        <div className="w-2 h-4 bg-indigo-500 rounded-full"></div>
                        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 font-display">In a nutshell Summary</h4>
                      </div>
                      <p className="text-slate-700 dark:text-slate-300 text-sm leading-relaxed italic font-sans pl-4 border-l-2 border-indigo-200">
                        "{selectedItem.explanation.summaryText}"
                      </p>
                    </div>

                    {/* Key Takeaways Point-by-Point */}
                    <div className={`p-5 rounded-2xl border ${contentCardBg}`}>
                      <div className="flex items-center space-x-2 mb-4">
                        <div className="w-2 h-4 bg-emerald-500 rounded-full"></div>
                        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 font-display">Key Takeaways & Details</h4>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        {selectedItem.explanation.keyPoints.map((point, index) => (
                          <div key={index} className="flex items-start space-x-3 bg-slate-50/50 dark:bg-slate-900 p-3 rounded-xl border border-slate-100 dark:border-slate-800">
                            <span className="shrink-0 w-6 h-6 rounded-lg bg-indigo-50 dark:bg-slate-800 flex items-center justify-center font-bold text-[10px] text-indigo-600 dark:text-indigo-400 font-display">
                              {index + 1}
                            </span>
                            <p className="text-slate-600 dark:text-slate-400 text-xs leading-relaxed font-sans">
                              {point}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Custom Highlights editing sandbox block */}
                    <div className="p-5 rounded-2xl border border-[#ebd2b1] dark:border-slate-800 bg-[#fffdfa]/50 dark:bg-slate-900/30">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center space-x-2">
                          <Edit3 className="w-4 h-4 text-amber-600" />
                          <h4 className="text-xs font-extrabold uppercase tracking-wide text-amber-800 dark:text-amber-400 font-display">Personal Notes & Field Comments</h4>
                        </div>
                        {editingNotesId !== selectedItem.id && (
                          <button
                            onClick={() => handleStartEditingNotes(selectedItem)}
                            className="text-[10px] font-bold text-indigo-600 hover:text-indigo-800 hover:underline cursor-pointer"
                          >
                            Update Notes
                          </button>
                        )}
                      </div>

                      {editingNotesId === selectedItem.id ? (
                        <div className="space-y-3">
                          <textarea
                            value={tempNotes}
                            onChange={(e) => setTempNotes(e.target.value)}
                            placeholder="Add formulas, mnemonic memory notes, or study tags here..."
                            rows={4}
                            className="w-full text-xs p-3 border border-amber-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-1 focus:ring-amber-500 bg-white dark:bg-slate-800 text-slate-800 dark:text-white font-sans resize-none leading-relaxed"
                          />
                          <div className="flex space-x-2">
                            <button
                              onClick={() => handleSaveNotes(selectedItem.id)}
                              className="flex items-center space-x-1.5 bg-indigo-600 text-white font-bold text-[11px] px-3 py-1.5 rounded-lg hover:bg-indigo-700 transition-colors shadow-xs cursor-pointer"
                            >
                              <Save className="w-3 h-3" />
                              <span>Save Footnotes</span>
                            </button>
                            <button
                              onClick={() => setEditingNotesId(null)}
                              className="px-2.5 py-1.5 text-[11px] font-semibold text-slate-500 hover:text-slate-800 border border-slate-200 rounded-lg cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div>
                          {selectedItem.customNotes ? (
                            <p className="text-slate-700 dark:text-slate-300 text-sm italic font-sans border-l-2 border-amber-300/60 pl-3 leading-relaxed">
                              "{selectedItem.customNotes}"
                            </p>
                          ) : (
                            <p className="text-xs text-slate-400 italic">
                              Add notes, test preparation triggers, formulas, or reminders to stay fully prepared!
                            </p>
                          )}
                        </div>
                      )}

                      {showSaveSuccess === selectedItem.id && (
                        <div className="mt-2.5 text-[10px] text-emerald-600 dark:text-emerald-400 font-bold flex items-center space-x-1 animate-pulse">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                          <span>Custom study notes updated!</span>
                        </div>
                      )}
                    </div>

                  </div>
                </div>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-center p-12">
                  <Book className="w-16 h-16 text-slate-200 mb-3 animate-pulse" />
                  <h3 className="text-sm font-extrabold text-slate-500">No Concept Selected</h3>
                  <p className="text-xs text-slate-400 mt-1.5 max-w-[280px]">Pick an explanation from the sidebar on the left to start reviewing study guide flashcards!</p>
                </div>
              )}
            </div>

          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

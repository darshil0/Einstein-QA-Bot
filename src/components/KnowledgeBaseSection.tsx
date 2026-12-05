import React, { useState, useEffect } from 'react';
import { KnowledgeArticle } from '../types';
import {
  BookOpen,
  Plus,
  Search,
  Edit2,
  Trash2,
  RotateCcw,
  Tag,
  X,
  Bot,
} from 'lucide-react';

interface KnowledgeBaseSectionProps {
  articles: KnowledgeArticle[];
  onAddArticle: (article: Omit<KnowledgeArticle, 'id' | 'viewCount' | 'lastUpdated'>) => void;
  onUpdateArticle: (article: KnowledgeArticle) => void;
  onDeleteArticle: (id: string) => void;
  onResetArticles: () => void;
  onTestArticleInSimulator: (sampleQuery: string) => void;
}

export const KnowledgeBaseSection: React.FC<KnowledgeBaseSectionProps> = ({
  articles,
  onAddArticle,
  onUpdateArticle,
  onDeleteArticle,
  onResetArticles,
  onTestArticleInSimulator,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedStatus, setSelectedStatus] = useState<string>('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingArticle, setEditingArticle] = useState<KnowledgeArticle | null>(null);

  // Form state
  const [formTitle, setFormTitle] = useState('');
  const [formCategory, setFormCategory] = useState<KnowledgeArticle['category']>('Returns & Refunds');
  const [formSummary, setFormSummary] = useState('');
  const [formBody, setFormBody] = useState('');
  const [formKeywords, setFormKeywords] = useState('');
  const [formPublished, setFormPublished] = useState(true);

  useEffect(() => {
    if (!isModalOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsModalOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isModalOpen]);

  const categories = [
    'All',
    'Returns & Refunds',
    'Shipping & Delivery',
    'Product & Warranty',
    'Billing & Accounts',
    'General Store Policy',
  ];

  const filteredArticles = articles.filter((art) => {
    const matchCat = selectedCategory === 'All' || art.category === selectedCategory;
    const matchStatus =
      selectedStatus === 'All' ||
      (selectedStatus === 'Published' && art.isPublished) ||
      (selectedStatus === 'Draft' && !art.isPublished);

    const q = searchQuery.toLowerCase();
    const matchSearch =
      searchQuery === '' ||
      art.id.toLowerCase().includes(q) ||
      art.title.toLowerCase().includes(q) ||
      art.summary.toLowerCase().includes(q) ||
      art.body.toLowerCase().includes(q) ||
      art.keywords.some((k) => k.toLowerCase().includes(q));

    return matchCat && matchStatus && matchSearch;
  });

  const handleOpenCreateModal = () => {
    setEditingArticle(null);
    setFormTitle('');
    setFormCategory('Returns & Refunds');
    setFormSummary('');
    setFormBody('');
    setFormKeywords('');
    setFormPublished(true);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (art: KnowledgeArticle) => {
    setEditingArticle(art);
    setFormTitle(art.title);
    setFormCategory(art.category);
    setFormSummary(art.summary);
    setFormBody(art.body);
    setFormKeywords(art.keywords.join(', '));
    setFormPublished(art.isPublished);
    setIsModalOpen(true);
  };

  const handleSaveArticle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim() || !formSummary.trim()) return;

    const parsedKeywords = formKeywords
      .split(',')
      .map((k) => k.trim().toLowerCase())
      .filter(Boolean);

    if (editingArticle) {
      onUpdateArticle({
        ...editingArticle,
        title: formTitle.trim(),
        category: formCategory,
        summary: formSummary.trim(),
        body: formBody.trim() || formSummary.trim(),
        keywords: parsedKeywords.length > 0 ? parsedKeywords : [formTitle.trim().toLowerCase()],
        isPublished: formPublished,
        lastUpdated: new Date().toISOString().slice(0, 10),
      });
    } else {
      onAddArticle({
        title: formTitle.trim(),
        category: formCategory,
        summary: formSummary.trim(),
        body: formBody.trim() || formSummary.trim(),
        keywords: parsedKeywords.length > 0 ? parsedKeywords : [formTitle.trim().toLowerCase()],
        isPublished: formPublished,
      });
    }

    setIsModalOpen(false);
  };

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
      {/* Top Banner */}
      <div className="mb-6 bg-white border border-slate-200 rounded-xl p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-medium text-blue-600 mb-1">
            <span>Salesforce Knowledge Integration</span>
            <span aria-hidden="true">·</span>
            <span>Knowledge__kav Article Repository</span>
          </div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900">
            Support Buddy Knowledge Base &amp; FAQ Management
          </h1>
          <p className="text-xs text-slate-600 mt-1 max-w-2xl leading-relaxed">
            Simulate the Salesforce Knowledge repository referenced by Einstein Bots during customer chats. Articles published here are immediately queryable by Support Buddy via keyword extraction and the FAQ search flow.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={onResetArticles}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 rounded-lg transition-colors cursor-pointer"
            title="Reset to default pre-seeded articles"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Defaults</span>
          </button>
          <button
            onClick={handleOpenCreateModal}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors cursor-pointer shadow-xs"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Knowledge Article</span>
          </button>
        </div>
      </div>

      {/* How Einstein Bots Use Knowledge Callout */}
      <div className="mb-6 bg-slate-900 text-white rounded-xl p-5 shadow-xs border border-slate-800">
        <div className="flex items-start gap-3">
          <BookOpen className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
          <div className="text-xs leading-relaxed">
            <h3 className="font-bold text-white text-sm mb-1">
              Salesforce Einstein Bots &amp; Knowledge Architecture
            </h3>
            <p className="text-slate-300">
              In native Salesforce Einstein Bots, bots utilize the <strong>Search Knowledge</strong> action (or Call Flow against the <code className="font-mono bg-slate-800 text-blue-300 px-1 py-0.5 rounded">Knowledge__kav</code> standard object). When a customer asks an informational question (e.g., <em>"What is your return policy?"</em> or <em>"How long does delivery take?"</em>), the bot extracts keywords, queries active published articles, and presents the title and summary with a resolution verification prompt.
            </p>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="mb-6 bg-white border border-slate-200 rounded-xl p-4 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          {/* Category Filter */}
          <div className="flex items-center gap-1.5 text-xs">
            <label htmlFor="kb-category-filter" className="text-slate-600 font-medium">
              Category:
            </label>
            <select
              id="kb-category-filter"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div className="flex items-center gap-1.5 text-xs">
            <label htmlFor="kb-status-filter" className="text-slate-600 font-medium">
              Status:
            </label>
            <select
              id="kb-status-filter"
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              <option value="All">All Statuses</option>
              <option value="Published">Published Only</option>
              <option value="Draft">Draft Only</option>
            </select>
          </div>
        </div>

        {/* Search Bar */}
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search title, keywords, or ID..."
              aria-label="Search Knowledge Base articles"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-800 placeholder:text-slate-500 focus:outline-none focus:ring-1 focus:ring-blue-500 w-64"
            />
          </div>
        </div>
      </div>

      {/* Articles Grid / List */}
      <div className="space-y-4">
        {filteredArticles.map((art) => (
          <div
            key={art.id}
            className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs hover:border-slate-300 transition-all space-y-3"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="font-mono text-xs font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                  {art.id}
                </span>
                <span className="text-xs font-medium text-slate-600 bg-slate-100 px-2 py-0.5 rounded">
                  {art.category}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateArticle({
                      ...art,
                      isPublished: !art.isPublished,
                      lastUpdated: new Date().toISOString().slice(0, 10),
                    })
                  }
                  className={`text-[10px] font-semibold px-2 py-0.5 rounded cursor-pointer transition-colors ${
                    art.isPublished
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                      : 'bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100'
                  }`}
                  title={art.isPublished ? 'Click to switch to Draft' : 'Click to Publish'}
                  aria-label={`Toggle publish status for ${art.title}`}
                >
                  {art.isPublished ? 'Published' : 'Draft (Hidden from Bot)'}
                </button>
              </div>

              <div className="flex items-center gap-1.5">
                {art.isPublished && (
                  <button
                    onClick={() => onTestArticleInSimulator(art.keywords[0] || art.title)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-md transition-colors cursor-pointer"
                    title="Launch Support Buddy and ask about this article"
                  >
                    <Bot className="w-3 h-3 text-blue-600" />
                    <span>Test in Bot</span>
                  </button>
                )}

                <button
                  onClick={() => handleOpenEditModal(art)}
                  className="p-1.5 text-slate-500 hover:text-slate-800 rounded-md hover:bg-slate-100 cursor-pointer focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none"
                  title="Edit Article"
                  aria-label={`Edit article ${art.id}`}
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => onDeleteArticle(art.id)}
                  className="p-1.5 text-slate-500 hover:text-red-600 rounded-md hover:bg-red-50 cursor-pointer focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:outline-none"
                  title="Delete Article"
                  aria-label={`Delete article ${art.id}`}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div>
              <h2 className="text-sm sm:text-base font-bold text-slate-900">{art.title}</h2>
              <p className="text-xs text-slate-700 mt-1 leading-relaxed bg-slate-50 p-3 rounded-lg border border-slate-100">
                {art.summary}
              </p>
            </div>

            {/* Keyword tags */}
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <span className="text-[10px] text-slate-600 flex items-center gap-1 mr-1">
                <Tag className="w-3 h-3" /> Search Keywords:
              </span>
              {art.keywords.map((kw, i) => (
                <span
                  key={i}
                  className="text-[10px] font-mono bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded"
                >
                  {kw}
                </span>
              ))}
            </div>
          </div>
        ))}

        {filteredArticles.length === 0 && (
          <div className="bg-white border border-slate-200 rounded-xl p-12 text-center text-slate-500 shadow-xs">
            <BookOpen className="w-8 h-8 mx-auto text-slate-400 mb-2" />
            <div className="font-semibold text-sm text-slate-800">No Knowledge Articles Found</div>
            <p className="text-xs text-slate-600 mt-1">
              Try adjusting your search query or add a new article using the button above.
            </p>
          </div>
        )}
      </div>

      {/* Modal: Create or Edit Article */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setIsModalOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="kb-modal-title"
        >
          <div
            className="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 sm:px-6 border-b border-slate-200 flex items-center justify-between bg-slate-50 shrink-0">
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-blue-600" />
                <h3 id="kb-modal-title" className="text-sm font-bold text-slate-900">
                  {editingArticle ? `Edit Article ${editingArticle.id}` : 'Create Knowledge Article / FAQ'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="text-slate-500 hover:text-slate-700 p-1 rounded-lg cursor-pointer focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveArticle} className="p-6 space-y-4 text-xs overflow-y-auto">
              <div>
                <label htmlFor="kb-form-title" className="block font-semibold text-slate-700 mb-1">
                  Article Title / FAQ Question *
                </label>
                <input
                  id="kb-form-title"
                  type="text"
                  required
                  placeholder="e.g. Can I return sale items within 30 days?"
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-xs text-slate-900 placeholder:text-slate-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="kb-form-category" className="block font-semibold text-slate-700 mb-1">
                    Category *
                  </label>
                  <select
                    id="kb-form-category"
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value as KnowledgeArticle['category'])}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  >
                    <option value="Returns & Refunds">Returns &amp; Refunds</option>
                    <option value="Shipping & Delivery">Shipping &amp; Delivery</option>
                    <option value="Product & Warranty">Product &amp; Warranty</option>
                    <option value="Billing & Accounts">Billing &amp; Accounts</option>
                    <option value="General Store Policy">General Store Policy</option>
                  </select>
                </div>

                <div>
                  <span className="block font-semibold text-slate-700 mb-1">Status</span>
                  <label
                    htmlFor="kb-form-published"
                    className="flex items-center gap-2 p-2 border border-slate-200 rounded-lg bg-slate-50 cursor-pointer"
                  >
                    <input
                      id="kb-form-published"
                      type="checkbox"
                      checked={formPublished}
                      onChange={(e) => setFormPublished(e.target.checked)}
                      className="rounded text-blue-600 focus:ring-blue-500"
                    />
                    <span className="font-medium text-slate-800">
                      Published (Available in Einstein Bot)
                    </span>
                  </label>
                </div>
              </div>

              <div>
                <label htmlFor="kb-form-summary" className="block font-semibold text-slate-700 mb-1">
                  Summary / Bot Quick Answer *
                </label>
                <textarea
                  id="kb-form-summary"
                  required
                  rows={2}
                  placeholder="The concise answer Support Buddy will display to the customer..."
                  value={formSummary}
                  onChange={(e) => setFormSummary(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-xs text-slate-900 placeholder:text-slate-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div>
                <label htmlFor="kb-form-body" className="block font-semibold text-slate-700 mb-1">
                  Detailed Resolution Body (Optional)
                </label>
                <textarea
                  id="kb-form-body"
                  rows={3}
                  placeholder="Full detailed policy steps or additional troubleshooting..."
                  value={formBody}
                  onChange={(e) => setFormBody(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-xs text-slate-900 placeholder:text-slate-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div>
                <label htmlFor="kb-form-keywords" className="block font-semibold text-slate-700 mb-1">
                  Search Keywords (comma-separated tags)
                </label>
                <input
                  id="kb-form-keywords"
                  type="text"
                  placeholder="e.g. return, exchange, money back, store credit"
                  value={formKeywords}
                  onChange={(e) => setFormKeywords(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-xs text-slate-900 placeholder:text-slate-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
                <span className="text-[10px] text-slate-500 mt-1 block">
                  When users type these terms in the chat, Support Buddy will surface this article.
                </span>
              </div>

              <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-3 py-2 text-xs font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg cursor-pointer shadow-xs"
                >
                  Save Knowledge Article
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

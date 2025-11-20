import React, { useState, useEffect, useMemo } from 'react';
import { Thought, ViewState } from './types';
import ThoughtCard from './components/ThoughtCard';
import CreateModal from './components/CreateModal';
import { Plus, Search, BrainCircuit, Archive, Menu } from 'lucide-react';

const App: React.FC = () => {
  // --- State ---
  const [thoughts, setThoughts] = useState<Thought[]>(() => {
    const saved = localStorage.getItem('thoughts');
    return saved ? JSON.parse(saved) : [];
  });
  const [view, setView] = useState<ViewState>(ViewState.LIST);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);

  // --- Effects ---
  useEffect(() => {
    localStorage.setItem('thoughts', JSON.stringify(thoughts));
  }, [thoughts]);

  // --- Handlers ---
  const handleSaveThought = (thought: Thought) => {
    setThoughts(prev => [thought, ...prev]);
  };

  const handleDeleteThought = (id: string) => {
    if (window.confirm('Удалить эту мысль?')) {
      setThoughts(prev => prev.filter(t => t.id !== id));
    }
  };

  const filteredThoughts = useMemo(() => {
    return thoughts.filter(t => {
      const matchesSearch = t.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            t.content.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesTag = selectedTag ? t.tags.includes(selectedTag) : true;
      return matchesSearch && matchesTag;
    });
  }, [thoughts, searchQuery, selectedTag]);

  // Get all unique tags for the filter chips
  const allTags = useMemo(() => {
    const tags = new Set<string>();
    thoughts.forEach(t => t.tags.forEach(tag => tags.add(tag)));
    return Array.from(tags);
  }, [thoughts]);

  return (
    <div className="h-full flex flex-col bg-gray-50">
      {/* --- Header --- */}
      <header className="bg-white pt-safe-top px-4 pb-4 shadow-sm z-10 sticky top-0">
        <div className="flex items-center justify-between mb-4 pt-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <BrainCircuit className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-bold text-gray-900">Умные Мысли</h1>
          </div>
          <button className="p-2 text-gray-400 hover:text-gray-600">
            <Menu className="w-6 h-6" />
          </button>
        </div>

        {/* Search Bar */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input 
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Поиск по мыслям..."
            className="w-full bg-gray-100 text-gray-800 text-sm rounded-xl py-3 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
          />
        </div>

        {/* Tag Filters (Horizontal Scroll) */}
        {allTags.length > 0 && (
          <div className="flex overflow-x-auto gap-2 mt-3 pb-1 no-scrollbar -mx-4 px-4">
            <button
              onClick={() => setSelectedTag(null)}
              className={`whitespace-nowrap px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                selectedTag === null 
                  ? 'bg-gray-800 text-white' 
                  : 'bg-white border border-gray-200 text-gray-600'
              }`}
            >
              Все
            </button>
            {allTags.map(tag => (
              <button
                key={tag}
                onClick={() => setSelectedTag(selectedTag === tag ? null : tag)}
                className={`whitespace-nowrap px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                  selectedTag === tag 
                    ? 'bg-primary text-white shadow-md shadow-primary/20' 
                    : 'bg-white border border-gray-200 text-gray-600'
                }`}
              >
                #{tag}
              </button>
            ))}
          </div>
        )}
      </header>

      {/* --- Main Content --- */}
      <main className="flex-1 overflow-y-auto p-4 pb-24 relative">
        {filteredThoughts.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-center">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
              <BrainCircuit className="w-8 h-8 text-gray-300" />
            </div>
            <p className="text-gray-500 font-medium">
              {searchQuery ? 'Ничего не найдено' : 'Пока нет мыслей'}
            </p>
            <p className="text-gray-400 text-xs mt-1">
              {searchQuery ? 'Попробуйте другой запрос' : 'Нажмите +, чтобы добавить первую'}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredThoughts.map(thought => (
              <ThoughtCard 
                key={thought.id} 
                thought={thought} 
                onDelete={handleDeleteThought}
              />
            ))}
          </div>
        )}
      </main>

      {/* --- Floating Action Button --- */}
      <button 
        onClick={() => setIsModalOpen(true)}
        className="fixed bottom-6 right-6 w-14 h-14 bg-gradient-to-tr from-primary to-indigo-500 rounded-2xl shadow-xl shadow-primary/40 flex items-center justify-center text-white hover:scale-105 active:scale-95 transition-all z-20"
      >
        <Plus className="w-7 h-7" />
      </button>

      {/* --- Bottom Navigation (Visual Only for Android feel) --- */}
      <div className="fixed bottom-0 w-full bg-white border-t border-gray-100 pb-safe px-6 py-3 flex justify-between items-center text-xs font-medium text-gray-400 z-10">
        <button 
          className={`flex flex-col items-center gap-1 ${view === ViewState.LIST ? 'text-primary' : 'hover:text-gray-600'}`}
          onClick={() => setView(ViewState.LIST)}
        >
          <BrainCircuit className="w-6 h-6" />
          <span>Мысли</span>
        </button>
        <button 
          className="flex flex-col items-center gap-1 hover:text-gray-600"
          onClick={() => alert('Функция Избранное в разработке')}
        >
          <Archive className="w-6 h-6" />
          <span>Архив</span>
        </button>
      </div>

      {/* --- Modals --- */}
      {isModalOpen && (
        <CreateModal 
          onClose={() => setIsModalOpen(false)} 
          onSave={handleSaveThought}
        />
      )}
    </div>
  );
};

export default App;
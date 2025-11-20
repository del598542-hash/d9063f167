import React from 'react';
import { Thought } from '../types';
import { Tag, Calendar, Smile, Meh, Frown, Mic } from 'lucide-react';

interface ThoughtCardProps {
  thought: Thought;
  onDelete: (id: string) => void;
}

const ThoughtCard: React.FC<ThoughtCardProps> = ({ thought, onDelete }) => {
  const dateStr = new Date(thought.createdAt).toLocaleDateString('ru-RU', {
    day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'
  });

  const getSentimentIcon = () => {
    switch (thought.sentiment) {
      case 'positive': return <Smile className="w-4 h-4 text-green-500" />;
      case 'negative': return <Frown className="w-4 h-4 text-red-500" />;
      default: return <Meh className="w-4 h-4 text-gray-400" />;
    }
  };

  return (
    <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 mb-4 transition-all active:scale-[0.98]">
      <div className="flex justify-between items-start mb-2">
        <div className="flex items-center gap-2">
          {thought.isAudio && <Mic className="w-3 h-3 text-primary" />}
          <h3 className="font-bold text-gray-800 text-lg leading-tight">{thought.title}</h3>
        </div>
        <div className="flex items-center gap-2">
          {getSentimentIcon()}
        </div>
      </div>
      
      <p className="text-gray-600 text-sm mb-3 line-clamp-3 leading-relaxed">
        {thought.content}
      </p>

      <div className="flex flex-wrap gap-2 mb-3">
        {thought.tags.map((tag, idx) => (
          <span key={idx} className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium bg-indigo-50 text-indigo-700">
            <Tag className="w-3 h-3 mr-1" />
            {tag}
          </span>
        ))}
      </div>

      <div className="flex justify-between items-center pt-2 border-t border-gray-50 mt-2">
        <div className="flex items-center text-xs text-gray-400">
          <Calendar className="w-3 h-3 mr-1" />
          {dateStr}
        </div>
        <button 
          onClick={(e) => {
            e.stopPropagation();
            onDelete(thought.id);
          }}
          className="text-xs text-red-400 hover:text-red-600 px-2 py-1"
        >
          Удалить
        </button>
      </div>
    </div>
  );
};

export default ThoughtCard;
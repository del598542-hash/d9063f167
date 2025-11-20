import React, { useState, useRef, useEffect } from 'react';
import { X, Mic, Send, Loader2, StopCircle } from 'lucide-react';
import { analyzeText, analyzeAudio } from '../services/geminiService';
import { ProcessingStatus, Thought } from '../types';

interface CreateModalProps {
  onClose: () => void;
  onSave: (thought: Thought) => void;
}

const CreateModal: React.FC<CreateModalProps> = ({ onClose, onSave }) => {
  const [text, setText] = useState('');
  const [status, setStatus] = useState<ProcessingStatus>('idle');
  const [recordingTime, setRecordingTime] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
        mediaRecorderRef.current.stop();
      }
    };
  }, []);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);
      chunksRef.current = [];

      mediaRecorderRef.current.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      mediaRecorderRef.current.onstop = async () => {
        const audioBlob = new Blob(chunksRef.current, { type: 'audio/webm' }); // Standard for browser recording
        await processAudio(audioBlob);
        
        // Stop all tracks to release mic
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorderRef.current.start();
      setStatus('recording');
      setRecordingTime(0);
      timerRef.current = window.setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);
    } catch (err) {
      console.error("Microphone access denied:", err);
      alert("Не удалось получить доступ к микрофону. Проверьте настройки.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && status === 'recording') {
      mediaRecorderRef.current.stop();
      if (timerRef.current) window.clearInterval(timerRef.current);
      setStatus('processing');
    }
  };

  const processAudio = async (blob: Blob) => {
    try {
      const reader = new FileReader();
      reader.readAsDataURL(blob);
      reader.onloadend = async () => {
        const base64data = reader.result as string;
        const base64Content = base64data.split(',')[1];
        const mimeType = base64data.split(',')[0].match(/:(.*?);/)?.[1] || 'audio/webm';
        
        const aiResult = await analyzeAudio(base64Content, mimeType);
        
        const newThought: Thought = {
          id: Date.now().toString(),
          title: aiResult.title,
          content: aiResult.cleanedContent,
          tags: aiResult.tags,
          sentiment: aiResult.sentiment,
          createdAt: Date.now(),
          isAudio: true
        };
        
        onSave(newThought);
        onClose();
      };
    } catch (e) {
      console.error(e);
      setStatus('error');
      setTimeout(() => setStatus('idle'), 2000);
    }
  };

  const handleSubmitText = async () => {
    if (!text.trim()) return;
    setStatus('processing');
    try {
      const aiResult = await analyzeText(text);
      const newThought: Thought = {
        id: Date.now().toString(),
        title: aiResult.title,
        content: aiResult.cleanedContent,
        originalContent: text,
        tags: aiResult.tags,
        sentiment: aiResult.sentiment,
        createdAt: Date.now(),
        isAudio: false
      };
      onSave(newThought);
      onClose();
    } catch (e) {
      console.error(e);
      setStatus('error');
      setTimeout(() => setStatus('idle'), 2000);
    }
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center pointer-events-none">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity pointer-events-auto" onClick={onClose} />
      
      <div className="bg-white w-full sm:max-w-lg sm:rounded-2xl rounded-t-2xl shadow-2xl transform transition-all pointer-events-auto p-6 pb-8">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-gray-800">Новая мысль</h2>
          <button onClick={onClose} className="p-2 bg-gray-100 rounded-full hover:bg-gray-200">
            <X className="w-5 h-5 text-gray-600" />
          </button>
        </div>

        {status === 'recording' ? (
          <div className="flex flex-col items-center justify-center py-8 space-y-6">
            <div className="relative">
              <div className="absolute inset-0 bg-red-400 rounded-full animate-ping opacity-25"></div>
              <div className="relative bg-red-500 p-6 rounded-full shadow-lg">
                <Mic className="w-8 h-8 text-white" />
              </div>
            </div>
            <div className="text-2xl font-mono font-medium text-gray-700">
              {formatTime(recordingTime)}
            </div>
            <p className="text-sm text-gray-500">Говорите, я слушаю...</p>
            <button 
              onClick={stopRecording}
              className="flex items-center gap-2 px-6 py-3 bg-gray-900 text-white rounded-full font-medium hover:bg-gray-800 transition-colors"
            >
              <StopCircle className="w-5 h-5" />
              Остановить
            </button>
          </div>
        ) : status === 'processing' ? (
          <div className="flex flex-col items-center justify-center py-12 space-y-4">
            <Loader2 className="w-10 h-10 text-primary animate-spin" />
            <p className="text-gray-600 font-medium">ИИ анализирует вашу мысль...</p>
          </div>
        ) : (
          <div className="space-y-4">
             <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="О чем вы думаете?"
              className="w-full h-32 p-4 bg-gray-50 rounded-xl border-2 border-transparent focus:border-primary focus:bg-white transition-all outline-none resize-none text-gray-800"
            />
            
            <div className="flex gap-3">
              <button 
                onClick={startRecording}
                className="flex-1 flex items-center justify-center gap-2 py-3.5 rounded-xl border border-gray-200 text-gray-700 font-medium hover:bg-gray-50 transition-colors active:scale-95"
              >
                <Mic className="w-5 h-5 text-secondary" />
                Записать
              </button>
              
              <button 
                onClick={handleSubmitText}
                disabled={!text.trim()}
                className={`flex-1 flex items-center justify-center gap-2 py-3.5 rounded-xl font-bold text-white shadow-lg shadow-primary/30 transition-all active:scale-95 ${
                  !text.trim() ? 'bg-gray-300 shadow-none cursor-not-allowed' : 'bg-primary hover:bg-indigo-700'
                }`}
              >
                <Send className="w-5 h-5" />
                Сохранить
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CreateModal;
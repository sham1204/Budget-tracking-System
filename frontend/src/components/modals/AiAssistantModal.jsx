import React, { useState } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Badge } from '../ui/Badge';
import api from '../../services/api';
import {
  Bot,
  Send,
  Sparkles,
  TrendingUp,
  HelpCircle,
  CheckCircle2,
  Loader2,
} from 'lucide-react';

const SUGGESTED_QUESTIONS = [
  'Where am I spending the most?',
  'How can I save ₹5,000 this month?',
  'Why did my expenses increase?',
  'Can I afford a ₹40,000 laptop?',
  'What category should I reduce?',
];

export const AiAssistantModal = ({ isOpen, onClose }) => {
  const [question, setQuestion] = useState('');
  const [history, setHistory] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const handleAsk = async (queryText) => {
    const text = queryText || question;
    if (!text.trim()) return;

    const userMessage = { sender: 'user', text };
    setHistory((prev) => [...prev, userMessage]);
    setQuestion('');
    setIsLoading(true);

    try {
      const res = await api.post('/ai/ask', { question: text });
      if (res.data.success) {
        const aiMessage = {
          sender: 'assistant',
          data: res.data.data,
        };
        setHistory((prev) => [...prev, aiMessage]);
      }
    } catch (err) {
      setHistory((prev) => [
        ...prev,
        {
          sender: 'assistant',
          data: {
            answer:
              '⚠️ Unable to analyze your data right now. Please ensure you have added transactions and try again.',
            recommendations: [],
          },
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setHistory([]);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="SpendWise AI Financial Assistant 🧠"
      subtitle="Contextual insights and answers generated from your live financial records"
      maxWidth="max-w-2xl"
    >
      <div className="flex flex-col h-[480px] justify-between">
        {/* Chat / Insights Scroll Area */}
        <div className="flex-1 overflow-y-auto space-y-4 pr-1">
          {history.length === 0 ? (
            <div className="py-6 text-center space-y-4">
              <div className="mx-auto w-12 h-12 rounded-2xl bg-brand-500/10 border border-brand-500/20 text-brand-400 flex items-center justify-center shadow-glow-brand">
                <Bot className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-100">
                  Ask your financial advisor anything
                </h4>
                <p className="text-xs text-slate-400 max-w-md mx-auto mt-1">
                  SpendWise AI calculates live metrics directly from your income,
                  expenses, category budgets, and savings goals.
                </p>
              </div>

              {/* Suggestions */}
              <div className="pt-2 text-left">
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-brand-400" />
                  Suggested Questions:
                </p>
                <div className="flex flex-wrap gap-2">
                  {SUGGESTED_QUESTIONS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => handleAsk(q)}
                      className="text-xs py-1.5 px-3 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700 text-slate-200 transition-all hover:border-brand-500/40 text-left"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            history.map((msg, index) => (
              <div
                key={index}
                className={`flex gap-3 ${
                  msg.sender === 'user' ? 'justify-end' : 'justify-start'
                }`}
              >
                {msg.sender === 'assistant' && (
                  <div className="w-8 h-8 rounded-xl bg-brand-500/20 text-brand-400 border border-brand-500/30 flex items-center justify-center shrink-0">
                    <Bot className="w-4 h-4" />
                  </div>
                )}
                <div
                  className={`max-w-[85%] rounded-2xl p-4 text-xs sm:text-sm leading-relaxed ${
                    msg.sender === 'user'
                      ? 'bg-brand-500 text-slate-950 font-semibold rounded-br-none shadow-md'
                      : 'bg-slate-800/90 border border-slate-700/70 text-slate-100 rounded-tl-none'
                  }`}
                >
                  {msg.sender === 'user' ? (
                    msg.text
                  ) : (
                    <div className="space-y-3">
                      {msg.data?.category && (
                        <Badge variant="purple" size="xs">
                          {msg.data.category}
                        </Badge>
                      )}
                      <div className="whitespace-pre-line text-slate-200 font-normal leading-relaxed">
                        {msg.data?.answer}
                      </div>
                      {msg.data?.recommendations?.length > 0 && (
                        <div className="pt-2 border-t border-slate-700/60 space-y-1.5">
                          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                            Key Recommendations:
                          </span>
                          {msg.data.recommendations.map((rec, i) => (
                            <div
                              key={i}
                              className="flex items-start gap-1.5 text-xs text-slate-300"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5 text-brand-400 shrink-0 mt-0.5" />
                              <span>{rec}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))
          )}

          {isLoading && (
            <div className="flex items-center gap-3 text-slate-400 text-xs py-2">
              <div className="w-8 h-8 rounded-xl bg-brand-500/20 text-brand-400 border border-brand-500/30 flex items-center justify-center">
                <Loader2 className="w-4 h-4 animate-spin" />
              </div>
              <span>Analyzing your live transactions and budget data...</span>
            </div>
          )}
        </div>

        {/* Input Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleAsk();
          }}
          className="pt-3 border-t border-slate-800 flex items-center gap-2"
        >
          <input
            type="text"
            placeholder="Ask about spending, saving goals, or affordability..."
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            disabled={isLoading}
            className="flex-1 rounded-xl bg-slate-950 border border-slate-700/80 px-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
          />
          <Button
            type="submit"
            variant="primary"
            size="md"
            disabled={isLoading || !question.trim()}
            icon={Send}
          >
            Ask
          </Button>
        </form>
      </div>
    </Modal>
  );
};

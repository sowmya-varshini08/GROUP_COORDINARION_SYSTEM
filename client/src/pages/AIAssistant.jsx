import React, { useState, useEffect } from 'react';
import { Sparkles, Send, Loader2, Bot, User } from 'lucide-react';
import api from '../api';

const AIAssistant = () => {
    const [messages, setMessages] = useState([
        { role: 'assistant', content: 'Hello! I am your CoLLabAI assistant. How can I help you optimize your team coordination today?' }
    ]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSend = async (e) => {
        e.preventDefault();
        if (!input.trim()) return;

        const userMsg = { role: 'user', content: input };
        setMessages(prev => [...prev, userMsg]);
        setInput('');
        setLoading(true);

        try {
            // Determine suggestion type based on input keywords (simulated logic)
            let type = 'general';
            if (input.toLowerCase().includes('deadline') || input.toLowerCase().includes('time')) type = 'deadline';
            if (input.toLowerCase().includes('workload') || input.toLowerCase().includes('busy')) type = 'workload';
            if (input.toLowerCase().includes('priority') || input.toLowerCase().includes('productivity')) type = 'productivity';

            const { data } = await api.get(`/ai/suggest?type=${type}`);

            setTimeout(() => {
                setMessages(prev => [...prev, { role: 'assistant', content: data.suggestion }]);
                setLoading(false);
            }, 600);
        } catch (err) {
            setMessages(prev => [...prev, { role: 'assistant', content: "I'm sorry, I'm having trouble connecting to my logic core right now." }]);
            setLoading(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto h-[calc(100vh-12rem)] flex flex-col bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
            <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex items-center gap-3">
                <div className="w-10 h-10 bg-primary-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-primary-600/20">
                    <Sparkles size={20} />
                </div>
                <div>
                    <h1 className="font-bold text-slate-900">CoLLabAI Intelligence</h1>
                    <p className="text-xs text-slate-500">Always online • Productivity Specialist</p>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6 scroll-smooth">
                {messages.map((msg, i) => (
                    <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`flex gap-3 max-w-[80%] ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                            <div className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center ${msg.role === 'user' ? 'bg-slate-200 text-slate-600' : 'bg-primary-100 text-primary-600'
                                }`}>
                                {msg.role === 'user' ? <User size={16} /> : <Bot size={16} />}
                            </div>
                            <div className={`p-4 rounded-2xl text-sm leading-relaxed ${msg.role === 'user'
                                ? 'bg-primary-600 text-white rounded-tr-none'
                                : 'bg-slate-100 text-slate-700 rounded-tl-none border border-slate-200'
                                }`}>
                                {msg.content}
                            </div>
                        </div>
                    </div>
                ))}
                {loading && (
                    <div className="flex justify-start">
                        <div className="flex gap-3 max-w-[80%]">
                            <div className="w-8 h-8 rounded-full bg-primary-100 text-primary-600 flex items-center justify-center">
                                <Bot size={16} />
                            </div>
                            <div className="p-4 bg-slate-100 text-slate-700 rounded-2xl rounded-tl-none border border-slate-200 flex items-center gap-2">
                                <Loader2 className="animate-spin" size={16} />
                                <span className="text-xs italic">Thinking...</span>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            <form onSubmit={handleSend} className="p-6 bg-slate-50/50 border-t border-slate-100">
                <div className="relative">
                    <input
                        type="text"
                        placeholder="Ask about productivity, deadlines, or workload..."
                        className="w-full pl-6 pr-14 py-4 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 transition-all shadow-sm"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        disabled={loading}
                    />
                    <button
                        type="submit"
                        disabled={loading || !input.trim()}
                        className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-primary-600 text-white rounded-lg flex items-center justify-center hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-md"
                    >
                        <Send size={18} />
                    </button>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                    {['Priority tips', 'Deadline help', 'Workload balance'].map(topic => (
                        <button
                            key={topic}
                            type="button"
                            onClick={() => setInput(topic)}
                            className="px-3 py-1 bg-white border border-slate-200 rounded-full text-xs font-medium text-slate-600 hover:border-primary-400 hover:text-primary-600 transition-colors"
                        >
                            {topic}
                        </button>
                    ))}
                </div>
            </form>
        </div>
    );
};

export default AIAssistant;

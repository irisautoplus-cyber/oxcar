import { useState, useEffect, useRef } from 'react';
import { base44 } from '@/api/base44Client';
import { Mic, MicOff, Send, X, Bot, Volume2, VolumeX, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAINotification } from '@/lib/AINotificationContext';

const SUGGESTIONS = [
  "🔧 Trouver un artisan",
  "⚡ Ventes flash du jour",
  "💼 Opportunités business",
  "📦 Chercher un produit",
  "📚 Tâches rémunérées",
  "⭐ Avis & services",
];

const ACTION_ROUTES = {
  artisan: '/services', plombier: '/services', électricien: '/services', menuisier: '/services',
  mécanicien: '/services', coiffeur: '/services', ménage: '/services', service: '/services',
  vente: '/flash-sales', flash: '/flash-sales', promo: '/flash-sales',
  produit: '/marketplace', acheter: '/marketplace',
  opportunité: '/opportunities', gagner: '/opportunities', mission: '/opportunities',
  tâche: '/tasks', mission: '/tasks', rémunérée: '/tasks',
};

const PROACTIVE_TIPS = [
  "💡 4 nouvelles ventes flash viennent d'apparaître !",
  "🔥 Un artisan électricien vient de se libérer près de vous",
  "📦 3 opportunités business urgentes aujourd'hui",
  "💰 Nouvelles tâches rémunérées disponibles !",
];

function speak(text) {
  if (!('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text.replace(/[*#_]/g, '').substring(0, 150));
  utter.lang = 'fr-FR';
  utter.rate = 1.0;
  utter.pitch = 1.1;
  
  // Chercher une voix féminine en français
  const voices = window.speechSynthesis.getVoices();
  const femaleVoice = voices.find(v => 
    v.lang.startsWith('fr') && v.name.toLowerCase().includes('female')
  ) || voices.find(v => 
    v.lang.startsWith('fr') && (v.name.toLowerCase().includes('woman') || v.name.toLowerCase().includes('ava') || v.name.toLowerCase().includes('amelie'))
  ) || voices.find(v => v.lang.startsWith('fr'));
  
  if (femaleVoice) {
    utter.voice = femaleVoice;
  }
  
  window.speechSynthesis.speak(utter);
}

export default function AIAssistant({ user }) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [greeted, setGreeted] = useState(false);
  const [proactiveTip, setProactiveTip] = useState(null);
  const [tipIdx, setTipIdx] = useState(0);
  const messagesEndRef = useRef(null);
  const navigate = useNavigate();
  const { addNotification, updateNotification } = useAINotification();
  const firstName = user?.full_name?.split(' ')[0] || 'vous';

  // Proactive tip bubble every 30s
  useEffect(() => {
    const timer = setInterval(() => {
      if (!open) {
        setTipIdx(i => (i + 1) % PROACTIVE_TIPS.length);
        setProactiveTip(PROACTIVE_TIPS[tipIdx]);
        setTimeout(() => setProactiveTip(null), 5000);
      }
    }, 30000);
    // Show first tip after 10s
    const first = setTimeout(() => setProactiveTip(PROACTIVE_TIPS[0]), 10000);
    return () => { clearInterval(timer); clearTimeout(first); };
  }, [open, tipIdx]);

  useEffect(() => {
    if (open && !greeted) {
      const greeting = `Bonjour ${firstName} ! Je suis Ami, votre assistante OXCAR. Dites-moi ce que vous cherchez, je vous guide instantanément. 🌟`;
      setMessages([{ role: 'assistant', content: greeting }]);
      if (voiceEnabled) speak(greeting);
      setGreeted(true);
    }
  }, [open, greeted, firstName, voiceEnabled]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const detectRoute = (text) => {
    const lower = text.toLowerCase();
    for (const [keyword, route] of Object.entries(ACTION_ROUTES)) {
      if (lower.includes(keyword)) return route;
    }
    return null;
  };

  const sendMessage = async (text) => {
    const userMsg = text || input.trim();
    if (!userMsg) return;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setLoading(true);
    
    const notifId = addNotification({
      status: 'pending',
      title: '🤖 Traitement en cours',
      message: userMsg.substring(0, 50) + '...',
      autoDismiss: false,
    });
    
    const detectedRoute = detectRoute(userMsg);

    const systemPrompt = `Tu es Ami, l'assistante vocale d'OXCAR — super app marketplace africaine (Côte d'Ivoire).
Services : Marketplace produits, Ventes Flash, Opportunités business, Services artisans/pro, Tâches rémunérées.
Réponds en français, 2-3 phrases max, ton chaleureux et orienté action. Utilise des emojis africains 🌍.`;

    const chatMessages = [
      { role: 'system', content: systemPrompt },
      ...messages.filter(m => m.role === 'user' || m.role === 'assistant').map(m => ({ role: m.role, content: m.content })),
      { role: 'user', content: userMsg },
    ];

    const res = await base44.functions.invoke('aiChat', { messages: chatMessages, provider: 'builtin' });
    const aiReply = res?.data?.reply || "Je suis là pour vous aider ! Que recherchez-vous ?";

    setMessages(prev => [...prev, { role: 'assistant', content: aiReply }]);
    setLoading(false);
    if (voiceEnabled) speak(aiReply);

    // Update notification
    updateNotification(notifId, {
      status: 'success',
      title: '✓ Action traitée',
      message: 'La demande a été traitée avec succès',
    });

    if (detectedRoute) {
      setTimeout(() => {
        setMessages(prev => [...prev, { role: 'action', content: `Vous diriger vers la bonne section`, route: detectedRoute }]);
        addNotification({
          status: 'info',
          title: '📍 Direction appliquée',
          message: 'Cliquez pour naviguer',
          autoDismiss: true,
        });
      }, 800);
    }
  };

  const handleVoice = () => {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) return;
    const rec = new SpeechRec();
    rec.lang = 'fr-FR';
    rec.interimResults = false;
    setIsListening(true);
    rec.start();
    rec.onresult = (e) => {
      setIsListening(false);
      sendMessage(e.results[0][0].transcript);
    };
    rec.onerror = () => setIsListening(false);
    rec.onend = () => setIsListening(false);
  };

  return (
    <>
      {/* Proactive tip */}
      {proactiveTip && !open && (
        <div className="fixed bottom-24 right-6 z-50 bg-white border border-orange-200 rounded-2xl shadow-xl px-4 py-3 max-w-[260px] animate-bounce-once">
          <button onClick={() => setProactiveTip(null)} className="absolute top-2 right-2 text-slate-300 hover:text-slate-500">
            <X className="w-3 h-3" />
          </button>
          <p className="text-sm text-slate-700 pr-4">{proactiveTip}</p>
          <button onClick={() => { setProactiveTip(null); setOpen(true); }} className="text-xs text-orange-500 font-semibold mt-1 hover:underline">
            Demander à Ami →
          </button>
        </div>
      )}

      {/* Floating button */}
      <button
        onClick={() => setOpen(true)}
        className="fixed bottom-6 right-6 z-50 w-16 h-16 rounded-full shadow-2xl flex items-center justify-center hover:scale-110 transition-transform"
        style={{ background: 'linear-gradient(135deg, #f97316, #dc2626)' }}
      >
        <Bot className="w-8 h-8 text-white" />
        <span className="absolute -top-1 -right-1 w-4 h-4 bg-green-400 rounded-full border-2 border-white animate-pulse" />
        <span className="absolute -bottom-6 text-xs font-bold text-orange-600 whitespace-nowrap">Ami</span>
      </button>

      {/* Chat panel */}
      {open && (
        <div className="fixed bottom-6 right-6 z-50 w-[360px] max-h-[560px] rounded-3xl shadow-2xl flex flex-col overflow-hidden"
          style={{ border: '2px solid rgba(249,115,22,0.3)' }}>
          
          {/* Header */}
          <div style={{ background: 'linear-gradient(135deg, #1e1b4b, #312e81, #7c3aed)' }} className="px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #f97316, #dc2626)' }}>
                  <Bot className="w-5 h-5 text-white" />
                </div>
                <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-400 rounded-full border-2 border-indigo-900" />
              </div>
              <div>
                <p className="text-white font-bold text-sm flex items-center gap-1">
                  Ami <Sparkles className="w-3 h-3 text-yellow-300" />
                </p>
                <p className="text-indigo-300 text-xs">Assistante OXCAR · En ligne</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => { setVoiceEnabled(v => !v); window.speechSynthesis?.cancel(); }}
                className="text-indigo-300 hover:text-white transition-colors p-1"
                title={voiceEnabled ? 'Couper la voix' : 'Activer la voix'}
              >
                {voiceEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              </button>
              <button onClick={() => setOpen(false)} className="text-indigo-300 hover:text-white transition-colors p-1">
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Disclaimer */}
          <div className="bg-orange-50 border-b border-orange-200 px-4 py-2.5 text-xs text-orange-700 font-semibold leading-tight">
            ⚠️ Mes suggestions ne sont pas des conseils financiers ou juridiques. Consultez un expert pour les décisions importantes.
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3" style={{ background: '#faf9f7' }}>
            {messages.map((msg, i) => (
              <div key={i}>
                {msg.role === 'assistant' && (
                  <div className="flex gap-2 items-end">
                    <div className="w-7 h-7 rounded-full flex items-center justify-center shrink-0" style={{ background: 'linear-gradient(135deg, #f97316, #dc2626)' }}>
                      <Bot className="w-3.5 h-3.5 text-white" />
                    </div>
                    <div className="bg-white rounded-2xl rounded-bl-sm px-4 py-2.5 text-sm text-slate-700 shadow-sm max-w-[80%] border border-slate-100">
                      {msg.content}
                    </div>
                  </div>
                )}
                {msg.role === 'user' && (
                  <div className="flex justify-end">
                    <div className="text-white rounded-2xl rounded-br-sm px-4 py-2.5 text-sm max-w-[80%] shadow-sm"
                      style={{ background: 'linear-gradient(135deg, #f97316, #ea580c)' }}>
                      {msg.content}
                    </div>
                  </div>
                )}
                {msg.role === 'action' && (
                  <div className="flex justify-center">
                    <button
                      onClick={() => { navigate(msg.route); setOpen(false); }}
                      className="text-white text-xs px-4 py-2 rounded-full flex items-center gap-1.5 shadow-md hover:opacity-90 transition-opacity"
                      style={{ background: 'linear-gradient(135deg, #1e1b4b, #7c3aed)' }}
                    >
                      <Sparkles className="w-3 h-3 text-yellow-300" />
                      {msg.content} →
                    </button>
                  </div>
                )}
              </div>
            ))}
            {loading && (
              <div className="flex gap-2 items-end">
                <div className="w-7 h-7 rounded-full flex items-center justify-center shrink-0" style={{ background: 'linear-gradient(135deg, #f97316, #dc2626)' }}>
                  <Bot className="w-3.5 h-3.5 text-white" />
                </div>
                <div className="bg-white rounded-2xl rounded-bl-sm px-4 py-3 shadow-sm border border-slate-100">
                  <div className="flex gap-1.5">
                    {[0, 150, 300].map(d => (
                      <div key={d} className="w-2 h-2 rounded-full animate-bounce" style={{ background: '#f97316', animationDelay: `${d}ms` }} />
                    ))}
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Suggestions */}
          {messages.length <= 1 && (
            <div className="px-3 py-2 flex gap-2 overflow-x-auto bg-white border-t border-orange-50">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  onClick={() => sendMessage(s)}
                  className="text-xs px-3 py-1.5 rounded-full whitespace-nowrap border shrink-0 font-medium transition-colors hover:text-white"
                  style={{ borderColor: '#f97316', color: '#ea580c', background: '#fff7ed' }}
                  onMouseEnter={e => { e.target.style.background = '#f97316'; e.target.style.color = 'white'; }}
                  onMouseLeave={e => { e.target.style.background = '#fff7ed'; e.target.style.color = '#ea580c'; }}
                >
                  {s}
                </button>
              ))}
            </div>
          )}

          {/* Input */}
          <div className="p-3 bg-white border-t border-slate-100 flex gap-2">
            <input
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && sendMessage()}
              placeholder="Parlez ou écrivez…"
              className="flex-1 text-sm bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 outline-none focus:border-orange-400 transition-colors"
            />
            <button
              onClick={handleVoice}
              disabled={isListening}
              className="p-2.5 rounded-xl transition-all"
              style={{ background: isListening ? '#dc2626' : '#f1f5f9' }}
            >
              {isListening
                ? <MicOff className="w-4 h-4 text-white" />
                : <Mic className="w-4 h-4 text-slate-500" />}
            </button>
            <button
              onClick={() => sendMessage()}
              className="p-2.5 text-white rounded-xl transition-opacity hover:opacity-90"
              style={{ background: 'linear-gradient(135deg, #f97316, #dc2626)' }}
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
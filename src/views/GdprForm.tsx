import { useState } from 'react';
import { useStore } from '../stores/useStore';
import { motion } from 'motion/react';
import { ArrowRight, ShieldCheck } from 'lucide-react';

export default function GdprForm() {
  const { config, setView, setCurrentSession } = useStore();
  const [agreed, setAgreed] = useState(false);
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!agreed) {
      setError('Vous devez accepter les conditions pour continuer.');
      return;
    }
    
    // Validate email if provided
    if (email && !email.includes('@')) {
       setError('Veuillez entrer une adresse e-mail valide.');
       return;
    }

    setCurrentSession({ email, agreedGdpr: true });

    // Usually we would save this to the session/capture item.
    // For now, we proceed to the next step.
    if (config.defaultCamera === 'ask') {
      setView('camera_select');
    } else {
      setView('countdown');
    }
  };

  return (
    <div className="flex flex-col items-center justify-center h-full w-full bg-[#090909] px-6">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white/5 p-12 rounded-3xl border border-white/10 w-full max-w-2xl flex flex-col items-center"
      >
        <ShieldCheck className="w-16 h-16 text-purple-500 mb-6" />
        <h2 className="text-3xl md:text-4xl font-bold text-white text-center mb-8">
          Vos informations
        </h2>

        <form onSubmit={handleSubmit} className="w-full flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <label className="text-white/70 font-semibold ml-1">E-mail (optionnel pour recevoir la vidéo)</label>
            <input 
              type="email" 
              placeholder="votre@email.com"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setError('');
              }}
              className="bg-black/50 border border-white/20 rounded-xl px-6 py-4 text-white text-xl focus:outline-none focus:border-purple-500 transition-colors"
            />
          </div>

          <label className="flex items-start gap-4 mt-4 cursor-pointer group">
            <div className="relative flex items-center justify-center mt-1">
              <input 
                type="checkbox" 
                className="sr-only"
                checked={agreed}
                onChange={(e) => {
                  setAgreed(e.target.checked);
                  setError('');
                }}
              />
              <div className={`w-8 h-8 rounded-lg border-2 flex items-center justify-center transition-colors \${agreed ? 'bg-purple-500 border-purple-500' : 'border-white/40 group-hover:border-purple-400'}`}>
                {agreed && <ShieldCheck className="w-5 h-5 text-white" />}
              </div>
            </div>
            <span className="text-lg text-white/80 leading-snug">
              J'accepte que mes images soient capturées à des fins de création vidéo. Je consens également à recevoir ma vidéo par e-mail si l'adresse a été renseignée.
            </span>
          </label>

          {error && (
            <p className="text-red-400 font-semibold text-center mt-2">{error}</p>
          )}

          <button 
            type="submit"
            className="mt-8 flex items-center justify-center gap-3 w-full py-5 rounded-full bg-white text-black font-bold text-xl hover:shadow-[0_0_30px_rgba(255,255,255,0.3)] transition-all"
          >
            Continuer <ArrowRight className="w-6 h-6" />
          </button>
        </form>
      </motion.div>
    </div>
  );
}

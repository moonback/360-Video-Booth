import { useState } from 'react';
import { useStore } from '../stores/useStore';
import { esp32 } from '../services/esp32';
import { Settings, Image as ImageIcon, Video, Box, BarChart3, ArrowLeft, Trash2, Plug, Bluetooth, MonitorPlay, ShieldCheck } from 'lucide-react';
import { cn } from '../lib/utils';
import { AppConfig } from '../types';

export default function Admin() {
  const { config, updateConfig, setView, esp32Status, setESP32Status, gallery, removeCapture } = useStore();
  const [pinEntered, setPinEntered] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [activeTab, setActiveTab] = useState<'general' | 'video' | 'esp32' | 'stats' | 'gallery'>('general');

  // Local form state for instant edits
  const handleConfigChange = (k: keyof AppConfig, v: any) => {
    updateConfig({ [k]: v });
  };

  const tryConnectSerial = async () => {
    const success = await esp32.connectSerial();
    if (success) {
      setESP32Status({ connected: true, mode: 'serial', deviceName: 'ESP32 (USB)' });
    }
  };

  const tryConnectBluetooth = async () => {
    const success = await esp32.connectBluetooth();
    if (success) {
      setESP32Status({ connected: true, mode: 'bluetooth', deviceName: 'ESP360 (BT)' });
    }
  };

  if (!pinEntered) {
    return (
      <div className="flex flex-col items-center justify-center h-full w-full bg-[#090909]">
        <div className="bg-white/5 p-12 rounded-3xl border border-white/10 flex flex-col items-center gap-8 w-full max-w-sm">
          <Settings className="w-16 h-16 text-white/50" />
          <h2 className="text-2xl font-bold text-white">Administration</h2>
          <input 
            type="password" 
            autoFocus
            placeholder="Code PIN"
            className="w-full bg-black/50 border border-white/20 rounded-xl px-6 py-4 text-center text-3xl font-mono text-white tracking-[0.5em] focus:outline-none focus:border-purple-500 transition-colors"
            value={pinInput}
            onChange={(e) => {
              setPinInput(e.target.value);
              if (e.target.value === config.pin) {
                setPinEntered(true);
              }
            }}
          />
          <button onClick={() => setView('home')} className="text-white/50 hover:text-white mt-4 text-sm underline">Annuler</button>
        </div>
      </div>
    );
  }

  const tabs = [
    { id: 'general', icon: Settings, label: 'Général & Avancé' },
    { id: 'video', icon: Video, label: 'Vidéo' },
    { id: 'esp32', icon: Box, label: 'ESP32 Hardware' },
    { id: 'stats', icon: BarChart3, label: 'Statistiques' },
    { id: 'gallery', icon: ImageIcon, label: 'Galerie' },
  ] as const;

  const totalDuration = gallery.reduce((acc, curr) => acc + curr.durationSec, 0);
  const avgDuration = gallery.length ? Math.round(totalDuration / gallery.length) : 0;

  const exportCSV = () => {
    let csvContent = "data:text/csv;charset=utf-8,ID,Date,DurationSec,Status,Email,AgreedGDPR\n";
    gallery.forEach(c => {
       const row = [
         c.id,
         new Date(c.timestamp).toISOString(),
         c.durationSec,
         c.status,
         c.email || '',
         c.agreedGdpr ? 'Oui' : 'Non'
       ].join(",");
       csvContent += row + "\n";
    });
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `360_export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="flex h-full w-full bg-[#090909] text-white">
      {/* Sidebar */}
      <div className="w-80 bg-black border-r border-white/5 flex flex-col pt-8">
        <div className="px-8 pb-8 border-b border-white/5 mb-4">
          <h2 className="text-2xl font-bold text-white/90">Paramètres</h2>
        </div>
        
        <nav className="flex-1 px-4 space-y-2 overflow-y-auto">
          {tabs.map(tab => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={cn(
                  "w-full flex items-center gap-4 px-4 py-4 rounded-xl text-left transition-colors",
                  activeTab === tab.id ? "bg-white/10 text-white font-medium" : "text-white/50 hover:bg-white/5"
                )}
              >
                <Icon className="w-5 h-5" />
                {tab.label}
              </button>
            )
          })}
        </nav>

        <div className="p-6 mt-auto">
          <button 
            onClick={() => setView('home')}
            className="w-full flex items-center justify-center gap-3 py-4 rounded-xl bg-white/5 hover:bg-white/10 text-white transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            Retour à l'accueil
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-12">
        <div className="max-w-3xl mx-auto space-y-12 pb-24">
          
          {activeTab === 'general' && (
            <section className="space-y-8 animate-in fade-in slide-in-from-bottom-4">
              <h3 className="text-3xl font-bold">Options Générales</h3>
              
              <div className="space-y-6 bg-white/5 p-8 rounded-3xl border border-white/5">
                <div className="space-y-2">
                  <label className="text-sm text-white/50 uppercase tracking-wider font-semibold">Nom de l'événement</label>
                  <input 
                    type="text"
                    value={config.eventName}
                    onChange={e => handleConfigChange('eventName', e.target.value)}
                    className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-500"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm text-white/50 uppercase tracking-wider font-semibold">Couleur du thème</label>
                  <div className="flex items-center gap-4">
                     {['#8b5cf6', '#3b82f6', '#ec4899', '#f59e0b', '#ef4444', '#10b981'].map(color => (
                       <button 
                         key={color}
                         onClick={() => handleConfigChange('themeColor', color)}
                         className={cn(
                           "w-10 h-10 rounded-full transition-transform", 
                           config.themeColor === color ? "scale-125 ring-2 ring-white ring-offset-2 ring-offset-[#090909]" : "hover:scale-110"
                         )}
                         style={{ backgroundColor: color }}
                       />
                     ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm text-white/50 uppercase tracking-wider font-semibold">Code PIN Admin</label>
                    <input 
                      type="text"
                      value={config.pin}
                      onChange={e => handleConfigChange('pin', e.target.value)}
                      className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-6 pt-4 border-t border-white/5">
                  <div className="space-y-2">
                    <label className="text-sm text-white/50 uppercase tracking-wider font-semibold">Image Logo (URL)</label>
                    <input 
                      type="url"
                      placeholder="https://..."
                      value={config.logoUrl || ''}
                      onChange={e => handleConfigChange('logoUrl', e.target.value)}
                      className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-500"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm text-white/50 uppercase tracking-wider font-semibold">Image Fond d'écran (URL)</label>
                    <input 
                      type="url"
                      placeholder="https://..."
                      value={config.backgroundUrl || ''}
                      onChange={e => handleConfigChange('backgroundUrl', e.target.value)}
                      className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-500"
                    />
                  </div>
                </div>

                <div className="pt-6 mt-6 border-t border-white/5 space-y-6">
                  <h4 className="flex items-center gap-2 text-xl font-semibold"><MonitorPlay className="w-5 h-5"/> Mode Visuel (Attract Mode)</h4>
                  
                  <div className="flex items-center justify-between pb-4">
                    <span className="font-medium">Activer l'écran de veille animée</span>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" className="sr-only peer" checked={config.attractModeEnabled} onChange={e => handleConfigChange('attractModeEnabled', e.target.checked)} />
                      <div className="w-14 h-7 bg-white/10 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-purple-500"></div>
                    </label>
                  </div>
                  
                  {config.attractModeEnabled && (
                    <div className="space-y-2">
                       <label className="text-sm text-white/50 uppercase tracking-wider font-semibold">Délai avant activation (sec)</label>
                       <input 
                         type="number"
                         value={config.attractModeTimeoutSec}
                         onChange={e => handleConfigChange('attractModeTimeoutSec', Number(e.target.value))}
                         className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-500"
                       />
                    </div>
                  )}
                </div>

                <div className="pt-6 mt-6 border-t border-white/5 space-y-6">
                  <h4 className="flex items-center gap-2 text-xl font-semibold"><ShieldCheck className="w-5 h-5"/> Conformité RGPD</h4>
                  
                  <div className="flex items-center justify-between pb-4">
                    <span className="font-medium">Formulaire de consentement obligatoire</span>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" className="sr-only peer" checked={config.requireGdpr} onChange={e => handleConfigChange('requireGdpr', e.target.checked)} />
                      <div className="w-14 h-7 bg-white/10 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-purple-500"></div>
                    </label>
                  </div>
                </div>
              </div>
            </section>
          )}

          {activeTab === 'video' && (
            <section className="space-y-8 animate-in fade-in slide-in-from-bottom-4">
              <h3 className="text-3xl font-bold">Paramètres Vidéo</h3>
              
              <div className="space-y-6 bg-white/5 p-8 rounded-3xl border border-white/5">
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm text-white/50 uppercase tracking-wider font-semibold">Qualité</label>
                    <select 
                      value={config.quality}
                      onChange={e => handleConfigChange('quality', e.target.value)}
                      className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-500 appearance-none"
                    >
                      <option value="720p">720p (Rapide)</option>
                      <option value="1080p">1080p (Standard)</option>
                      <option value="2k">2K (Haute Qualité)</option>
                    </select>
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-sm text-white/50 uppercase tracking-wider font-semibold">Framerate (FPS)</label>
                    <select 
                      value={config.fps}
                      onChange={e => handleConfigChange('fps', Number(e.target.value))}
                      className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-500 appearance-none"
                    >
                      <option value={30}>30 FPS</option>
                      <option value={60}>60 FPS (Fluide)</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm text-white/50 uppercase tracking-wider font-semibold">Durée de capture (sec)</label>
                    <input 
                      type="number"
                      value={config.durationSec}
                      onChange={e => handleConfigChange('durationSec', Number(e.target.value))}
                      className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-500"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-sm text-white/50 uppercase tracking-wider font-semibold">Compte à rebours (sec)</label>
                    <input 
                      type="number"
                      value={config.countdownSec}
                      onChange={e => handleConfigChange('countdownSec', Number(e.target.value))}
                      className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-500"
                    />
                  </div>
                </div>

                <div className="pt-4 flex items-center justify-between border-t border-white/5">
                  <span className="font-medium text-lg">Enregistrer l'audio ambiant</span>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" checked={config.audioEnabled} onChange={e => handleConfigChange('audioEnabled', e.target.checked)} />
                    <div className="w-14 h-7 bg-white/10 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-purple-500"></div>
                  </label>
                </div>

                <div className="pt-4 flex items-center justify-between border-t border-white/5">
                  <div className="flex flex-col">
                    <span className="font-medium text-lg">Effet Boomerang (Aller-Retour)</span>
                    <span className="text-sm text-white/50">Applique un effet ping-pong à la vidéo générée</span>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" checked={config.boomerang} onChange={e => handleConfigChange('boomerang', e.target.checked)} />
                    <div className="w-14 h-7 bg-white/10 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-purple-500"></div>
                  </label>
                </div>
                
                <div className="pt-4 flex items-center justify-between border-t border-white/5">
                  <span className="font-medium text-lg">Choix caméra</span>
                  <select 
                      value={config.defaultCamera}
                      onChange={e => handleConfigChange('defaultCamera', e.target.value)}
                      className="bg-black/50 border border-white/10 rounded-xl px-4 py-2 text-white focus:outline-none"
                    >
                      <option value="ask">Demander à l'utilisateur</option>
                      <option value="front">Forcer Avant</option>
                      <option value="back">Forcer Arrière</option>
                    </select>
                </div>
              </div>
            </section>
          )}

          {activeTab === 'esp32' && (
            <section className="space-y-8 animate-in fade-in slide-in-from-bottom-4">
              <h3 className="text-3xl font-bold">Connexion ESP32 / Plateau</h3>
              
              <div className="bg-white/5 p-8 rounded-3xl border border-white/5 space-y-8">
                <div className="flex items-center justify-between bg-black/30 p-6 rounded-2xl border border-white/5">
                   <div>
                     <p className="text-sm text-white/50 uppercase font-semibold">Statut actuel</p>
                     <div className="flex items-center gap-3 mt-2">
                       <span className={cn("w-3 h-3 rounded-full animate-pulse", esp32Status.connected ? "bg-green-500" : "bg-red-500")} />
                       <span className="text-xl font-medium">{esp32Status.connected ? `Connecté via ${esp32Status.deviceName}` : 'Non connecté'}</span>
                     </div>
                   </div>
                   
                   {!esp32Status.connected && (
                     <div className="flex gap-4">
                       <button onClick={tryConnectSerial} className="flex items-center gap-2 px-6 py-3 bg-white/10 hover:bg-white/20 rounded-xl transition-colors">
                         <Plug className="w-5 h-5" /> USB/Serial
                       </button>
                       <button onClick={tryConnectBluetooth} className="flex items-center gap-2 px-6 py-3 bg-blue-500/20 text-blue-400 hover:bg-blue-500/30 rounded-xl border border-blue-500/30 transition-colors">
                         <Bluetooth className="w-5 h-5" /> Bluetooth
                       </button>
                     </div>
                   )}
                   {esp32Status.connected && (
                     <button onClick={() => { esp32.disconnect(); setESP32Status({connected:false, mode:'none'}); }} className="px-6 py-3 bg-red-500/20 text-red-500 rounded-xl hover:bg-red-500/30">
                       Déconnecter
                     </button>
                   )}
                </div>

                <div className="grid grid-cols-2 gap-6 pt-4 border-t border-white/5">
                  <div className="space-y-2">
                    <label className="text-sm text-white/50 uppercase tracking-wider font-semibold">Vitesse moteur (PWM)</label>
                    <input 
                      type="number"
                      value={config.motorSpeed}
                      onChange={e => handleConfigChange('motorSpeed', Number(e.target.value))}
                      className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-500"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-sm text-white/50 uppercase tracking-wider font-semibold">Sens de rotation</label>
                    <select 
                      value={config.motorDirection}
                      onChange={e => handleConfigChange('motorDirection', e.target.value)}
                      className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-500 appearance-none"
                    >
                      <option value="CW">Horaire (CW)</option>
                      <option value="CCW">Anti-horaire (CCW)</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm text-white/50 uppercase tracking-wider font-semibold">Offset Synchronisation (ms)</label>
                  <p className="text-xs text-white/40 mb-2">Retard entre le lancement du moteur et le début de l'enregistrement vidéo.</p>
                  <input 
                    type="number"
                    value={config.motorOffsetMs}
                    onChange={e => handleConfigChange('motorOffsetMs', Number(e.target.value))}
                    className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-500"
                  />
                </div>
              </div>
            </section>
          )}

          {activeTab === 'stats' && (
            <section className="space-y-8 animate-in fade-in slide-in-from-bottom-4">
              <div className="flex items-center justify-between">
                <h3 className="text-3xl font-bold">Statistiques</h3>
                <button 
                  onClick={exportCSV} 
                  className="px-6 py-3 bg-white/10 hover:bg-white/20 text-white rounded-xl font-medium transition-colors border border-white/5"
                >
                  Exporter (CSV)
                </button>
              </div>
              
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-white/5 border border-white/5 p-6 rounded-3xl">
                  <p className="text-white/50 font-medium mb-2">Captures Totales</p>
                  <p className="text-5xl font-black">{gallery.length}</p>
                </div>
                <div className="bg-white/5 border border-white/5 p-6 rounded-3xl">
                  <p className="text-white/50 font-medium mb-2">Temps Moyen</p>
                  <p className="text-5xl font-black">{avgDuration}s</p>
                </div>
                <div className="bg-white/5 border border-white/5 p-6 rounded-3xl">
                  <p className="text-white/50 font-medium mb-2">Hébergées (Mock)</p>
                  <p className="text-5xl font-black">{gallery.filter(c => c.status === 'synced').length}</p>
                </div>
                <div className="bg-white/5 border border-white/5 p-6 rounded-3xl">
                  <p className="text-white/50 font-medium mb-2">Hors-ligne</p>
                  <p className="text-5xl font-black text-yellow-400">{gallery.filter(c => c.status === 'offline').length}</p>
                </div>
              </div>
            </section>
          )}

          {activeTab === 'gallery' && (
            <section className="space-y-8 animate-in fade-in slide-in-from-bottom-4">
              <h3 className="text-3xl font-bold">Galerie Active</h3>
              
              <div className="bg-white/5 rounded-3xl border border-white/5 overflow-hidden">
                {gallery.length === 0 ? (
                  <div className="p-12 text-center text-white/50">Aucune capture dans la galerie.</div>
                ) : (
                  <table className="w-full text-left">
                    <thead className="bg-white/5 border-b border-white/5">
                      <tr>
                        <th className="p-4 font-medium text-white/50">Date</th>
                        <th className="p-4 font-medium text-white/50">Durée</th>
                        <th className="p-4 font-medium text-white/50">Statut</th>
                        <th className="p-4 font-medium text-white/50">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {gallery.map(c => (
                        <tr key={c.id} className="hover:bg-white/5">
                          <td className="p-4">{new Date(c.timestamp).toLocaleTimeString()}</td>
                          <td className="p-4">{c.durationSec}s</td>
                          <td className="p-4">
                            <span className={cn("px-3 py-1 rounded-full text-xs font-medium", c.status === 'synced' ? "bg-green-500/20 text-green-400" : "bg-yellow-500/20 text-yellow-400")}>
                               {c.status.toUpperCase()}
                            </span>
                          </td>
                          <td className="p-4">
                            <div className="flex gap-2">
                              <button 
                                onClick={() => removeCapture(c.id)}
                                className="p-2 bg-red-500/10 text-red-500 hover:bg-red-500/20 rounded-lg transition-colors title='Supprimer'"
                              >
                                <Trash2 className="w-5 h-5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </section>
          )}

        </div>
      </div>
    </div>
  );
}

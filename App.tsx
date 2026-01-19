
import React, { useState, useEffect, useCallback } from 'react';
import WorldMap from './components/WorldMap';
import { CountryFeature, CountryData, IntelLog } from './types';
import { generateGeopoliticalAnalysis } from './services/geminiService';

const App: React.FC = () => {
  const [selectedCountry, setSelectedCountry] = useState<CountryFeature | null>(null);
  const [countryDetails, setCountryDetails] = useState<CountryData | null>(null);
  const [intelText, setIntelText] = useState<string>("SÉLECTIONNEZ UNE UNITÉ SOUVERAINE POUR ANALYSE.");
  const [isAnalysing, setIsAnalysing] = useState(false);
  const [logs, setLogs] = useState<IntelLog[]>([]);
  const [news, setNews] = useState<string[]>(["CALIBRAGE DES FLUX...", "RECHERCHE DE SIGNAUX...", "STABILISATION LIAISON..."]);
  const [search, setSearch] = useState("");
  const [time, setTime] = useState(new Date().toLocaleTimeString('fr-FR', { timeZone: 'UTC' }));
  const [isBooted, setIsBooted] = useState(false);

  const addLog = useCallback((message: string, type: 'info' | 'error' | 'success' = 'info') => {
    const newLog: IntelLog = {
      id: Math.random().toString(36).substr(2, 9),
      timestamp: new Date().toLocaleTimeString(),
      message,
      type
    };
    setLogs(prev => [newLog, ...prev].slice(0, 20));
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date().toLocaleTimeString('fr-FR', { timeZone: 'UTC' }));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Boot simulation & Initial data
  useEffect(() => {
    const loadNews = async () => {
      try {
        // Mock news or real headlines if available
        const topics = [
          "DÉFICIT ÉNERGÉTIQUE EN ASIE DU SUD-EST : TENSIONS SUR LE RÉSEAU",
          "DOCTRINE DE CYBER-DÉFENSE : NOUVELLE ALLIANCE BALTIQUE",
          "FLUX MIGRATOIRES : SURVEILLANCE SATELLITE RENFORCÉE",
          "SOUVERAINETÉ NUMÉRIQUE : VERS UN INTERNET SÉPARÉ ?",
          "MINERAIS CRITIQUES : ACCORDS BILATÉRAUX DANS LA ZONE ANDINE"
        ];
        setNews(topics);
      } catch (e) {
        console.error("News Load Error", e);
      }
    };
    loadNews();
  }, []);

  const handleCountrySelect = useCallback(async (feature: CountryFeature) => {
    setSelectedCountry(feature);
    addLog(`CIBLAGE : ${feature.properties.name.toUpperCase()}...`, 'info');
    
    try {
      const response = await fetch(`https://restcountries.com/v3.1/alpha/${feature.id}`);
      const data = await response.json();
      if (data && data[0]) {
        const c = data[0] as CountryData;
        setCountryDetails(c);
        
        setIsAnalysing(true);
        setIntelText("SÉCURISATION DU CANAL IA...");
        const analysis = await generateGeopoliticalAnalysis(feature.properties.name, c.borders || []);
        setIntelText(analysis);
        setIsAnalysing(false);
        addLog(`INTEL COLLECTÉ POUR ${feature.id}`, 'success');
      }
    } catch (error) {
      addLog(`ERREUR ACQUISITION : ${feature.id}`, 'error');
      setIntelText("ERREUR LIAISON DATA.");
    }
  }, [addLog]);

  if (!isBooted) {
    return (
      <div className="fixed inset-0 bg-black flex items-center justify-center z-[2000] mono">
        <div className="text-center p-12 border border-cyan-500/30 bg-[#020408] max-w-xl">
           <div className="mb-8 overflow-hidden h-1 bg-cyan-950">
              <div className="h-full bg-cyan-500 animate-[loading_2s_ease-in-out_infinite]"></div>
           </div>
           <h1 className="orbitron text-4xl text-white font-black italic tracking-tighter mb-2">THE PUPPET STRINGS</h1>
           <p className="text-[10px] text-cyan-500 tracking-[0.5em] uppercase font-bold mb-12 opacity-80">Strategic Intelligence Terminal v3.1</p>
           <button 
             onClick={() => setIsBooted(true)}
             className="border border-cyan-500 text-cyan-500 orbitron px-12 py-4 font-bold hover:bg-cyan-500 hover:text-black transition-all duration-500 tracking-[0.2em]"
           >
             INITIALIZE UPLINK
           </button>
           <style>{`
             @keyframes loading {
               0% { transform: translateX(-100%); }
               100% { transform: translateX(100%); }
             }
           `}</style>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-screen h-screen overflow-hidden text-cyan-50 bg-[#020408] mono">
      {/* Background World Map */}
      <WorldMap onSelectCountry={handleCountrySelect} selectedId={selectedCountry?.id || null} />

      {/* Decorative Scanline */}
      <div className="pointer-events-none absolute inset-0 z-10 opacity-10 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[length:100%_2px,3px_100%]"></div>
      <div className="pointer-events-none absolute inset-0 z-10 animate-[scan_8s_linear_infinite] opacity-5 bg-[linear-gradient(transparent,rgba(0,242,255,0.5),transparent)] h-20 w-full top-[-20%]"></div>
      
      {/* UI Overlay */}
      <div className="absolute inset-0 pointer-events-none p-6 flex flex-col justify-between z-50">
        
        {/* Header */}
        <div className="flex justify-between items-start">
          <div className="pointer-events-auto bg-[#020408f0] backdrop-blur-md border border-cyan-500/20 p-5 border-l-4 border-l-cyan-500 shadow-2xl">
            <h1 className="orbitron text-2xl font-black italic tracking-tighter leading-none text-white">STRAT_INTEL_SYSTEM</h1>
            <div className="flex items-center gap-4 mt-2">
              <span className="text-[8px] text-cyan-500 font-bold tracking-[0.4em]">UPLINK_STATUS:</span>
              <span className="text-[8px] text-green-500 font-bold border border-green-500/30 px-2 py-0.5 uppercase flex items-center gap-1">
                <span className="w-1 h-1 bg-green-500 rounded-full animate-pulse"></span>
                CONNECTED
              </span>
            </div>
          </div>

          <div className="pointer-events-auto bg-[#020408f0] backdrop-blur-md border border-cyan-500/20 px-6 py-4 text-right shadow-2xl">
            <p className="text-[8px] text-gray-500 uppercase tracking-widest mb-1">HORLOGE RÉFÉRENCE (ZULU)</p>
            <p className="text-xl text-cyan-400 font-bold tracking-[0.1em]">{time} Z</p>
          </div>
        </div>

        {/* Middle Section (Left Panel) */}
        <div className="flex-1 flex items-center pointer-events-none">
          <div className="pointer-events-auto flex flex-col gap-6 w-80">
            <div className="bg-[#020408f0] backdrop-blur-md border border-cyan-500/10 p-5 shadow-2xl">
              <p className="text-[9px] text-gray-400 orbitron mb-4 tracking-widest uppercase font-bold border-b border-white/5 pb-2">Target Acquisition</p>
              <input 
                type="text" 
                placeholder="ENTRER CODE ISO/NOM..." 
                className="bg-black/50 border border-white/10 p-3 text-[11px] text-white w-full outline-none focus:border-cyan-500 transition-all placeholder:opacity-30"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="bg-[#020408f0] backdrop-blur-md border border-cyan-500/10 p-5 shadow-2xl h-64 flex flex-col">
              <p className="text-[9px] text-gray-400 orbitron mb-4 tracking-widest uppercase font-bold border-b border-white/5 pb-2">Console Renseignement</p>
              <div className="flex-1 overflow-y-auto space-y-2 custom-scrollbar pr-2">
                {logs.map(log => (
                  <div key={log.id} className="text-[9px] leading-tight">
                    <span className="text-gray-600 mr-2">[{log.timestamp}]</span>
                    <span className={log.type === 'error' ? 'text-red-400' : log.type === 'success' ? 'text-green-400' : 'text-cyan-700'}>
                      {log.message}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right Info Panel */}
        {selectedCountry && countryDetails && (
          <div className="absolute right-6 top-6 bottom-20 pointer-events-auto w-[420px] bg-[#020408f0] backdrop-blur-xl border border-cyan-500/20 border-r-4 border-r-cyan-500 p-8 flex flex-col shadow-2xl animate-[slideIn_0.3s_ease-out]">
            <div className="flex justify-between items-start mb-8">
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <img src={countryDetails.flags.svg} className="w-10 h-6 object-cover border border-white/10 grayscale hover:grayscale-0 transition-all" alt="flag" />
                  <span className="text-[10px] text-cyan-600 font-bold tracking-widest uppercase">{selectedCountry.id}</span>
                </div>
                <h2 className="orbitron text-3xl font-black italic text-white tracking-tighter uppercase leading-none">{countryDetails.name.common}</h2>
                <p className="text-[9px] text-gray-500">COORD_SYNC: {countryDetails.subregion.toUpperCase()}</p>
              </div>
              <button 
                onClick={() => setSelectedCountry(null)}
                className="text-gray-500 hover:text-white transition-colors p-2"
              >✕</button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-8 pr-2 custom-scrollbar">
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white/5 p-4 border border-white/5">
                   <p className="text-[9px] text-gray-500 uppercase font-bold mb-1">Projection</p>
                   <div className="flex items-baseline gap-1">
                      <span className="text-2xl text-cyan-400 font-bold">{(countryDetails.population / 1000000).toFixed(1)}</span>
                      <span className="text-[8px] text-cyan-800">M. UNITS</span>
                   </div>
                </div>
                <div className="bg-white/5 p-4 border border-white/5">
                   <p className="text-[9px] text-gray-500 uppercase font-bold mb-1">Interdépendance</p>
                   <div className="flex items-baseline gap-1">
                      <span className="text-2xl text-white font-bold">{countryDetails.borders?.length || 0}</span>
                      <span className="text-[8px] text-gray-700">VECTEURS</span>
                   </div>
                </div>
              </div>

              <div className="bg-black/40 border border-cyan-500/20 p-6 relative">
                 {isAnalysing && <div className="absolute top-0 left-0 w-full h-0.5 bg-cyan-500 animate-[pulse_1s_infinite]"></div>}
                 <div className="flex items-center gap-2 mb-4">
                    <div className={`w-2 h-2 rounded-full ${isAnalysing ? 'bg-cyan-500 animate-ping' : 'bg-cyan-950'}`}></div>
                    <h4 className="text-[10px] text-cyan-500 font-bold uppercase tracking-widest italic">Rapport Géostratégique</h4>
                 </div>
                 <p className="text-[12px] leading-relaxed text-gray-300 font-light italic">
                   {intelText}
                 </p>
              </div>

              <div>
                <p className="text-[9px] text-gray-500 uppercase font-bold mb-3 tracking-widest">Zone d'Influence Directe</p>
                <div className="flex flex-wrap gap-2">
                  {countryDetails.borders?.map(b => (
                    <span key={b} className="text-[9px] bg-white/5 px-2 py-1 text-cyan-600 border border-white/5 hover:border-cyan-500/30 transition-colors cursor-default">
                      {b}
                    </span>
                  )) || <span className="text-[9px] text-gray-700 italic">AUCUN VECTEUR FRONTALIER DÉTECTÉ</span>}
                </div>
              </div>
            </div>

            <div className="mt-8 pt-4 border-t border-white/5 opacity-40 text-[9px] mono space-y-1">
               <p>> REGION: {countryDetails.region}</p>
               <p>> CURRENCY: {Object.keys(countryDetails.currencies || {})[0]}</p>
               <p>> UID: {Math.random().toString(36).substr(2, 12).toUpperCase()}</p>
            </div>
          </div>
        )}
      </div>

      {/* Ticker Bottom */}
      <div className="absolute bottom-0 left-0 w-full bg-black/90 border-t border-cyan-500/40 py-2.5 z-[100] flex overflow-hidden">
        <div className="flex whitespace-nowrap animate-[ticker_40s_linear_infinite] hover:[animation-play-state:paused]">
          {[...news, ...news].map((item, i) => (
            <span key={i} className="text-[10px] font-bold text-cyan-500 uppercase tracking-[0.2em] px-12 border-r border-cyan-500/20">
              {item} <span className="text-cyan-900 ml-2">:::</span>
            </span>
          ))}
        </div>
      </div>

      <style>{`
        @keyframes scan {
          0% { top: -20%; }
          100% { top: 120%; }
        }
        @keyframes ticker {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        @keyframes slideIn {
          0% { transform: translateX(50px); opacity: 0; }
          100% { transform: translateX(0); opacity: 1; }
        }
        .custom-scrollbar::-webkit-scrollbar { width: 3px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #00f2ff; }
      `}</style>
    </div>
  );
};

export default App;

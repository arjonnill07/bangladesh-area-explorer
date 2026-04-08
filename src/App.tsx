import React, { useState, useMemo, useRef, useEffect } from 'react';
import { MapContainer, TileLayer, Polygon, useMap, CircleMarker } from 'react-leaflet';
import { Info, Maximize2, Map as MapIcon, Navigation2, ZoomIn, Layers, ChevronRight, Target, Activity, Users, ShieldCheck, Beaker, Globe, Database, Zap, Clock, ExternalLink, ChevronLeft, LayoutDashboard, X, Menu } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import L from 'leaflet';

// Constants for the map
const BD_CENTER: [number, number] = [23.8, 90.3]; 
const DEFAULT_ZOOM = 7.2; 

interface TrialStats {
  vaccinated1st: number;
  vaccinated1stPercent: string;
  vaccinated2nd: number;
  vaccinated2ndPercent: string;
}

interface Location {
  id: string;
  name: string;
  district: string;
  description: string;
  center: [number, number];
  color: string;
  boundary: [number, number][];
  subLabels?: string[];
  stats: TrialStats;
}

const GLOBAL_STATS = {
  totalScreened: 8303,
  randomized: 7988,
  refused: 12,
  overall1st: { count: 8000, percent: 100 },
  overall2nd: { count: 7764, percent: 97.1 }
};

const LOCATIONS: Location[] = [
  {
    id: 'mirpur',
    name: 'Mirpur',
    district: 'Dhaka North',
    description: 'Urban trial site focusing on high-density residential sectors.',
    center: [23.8223, 90.3654],
    color: '#2563eb', // Royal Blue
    boundary: [[23.835, 90.355], [23.835, 90.375], [23.815, 90.385], [23.805, 90.375], [23.805, 90.355], [23.815, 90.345]],
    subLabels: ['Duaripara', 'Chalontika'],
    stats: {
      vaccinated1st: 1350,
      vaccinated1stPercent: "100%",
      vaccinated2nd: 1316,
      vaccinated2ndPercent: "94.5%"
    }
  },
  {
    id: 'korail',
    name: 'Korail',
    district: 'Dhaka North',
    description: 'Strategic urban settlement site with intensive monitoring protocols.',
    center: [23.7841, 90.4008],
    color: '#059669', // Emerald Green
    boundary: [[23.788, 90.398], [23.788, 90.405], [23.782, 90.405], [23.780, 90.402], [23.782, 90.398]],
    subLabels: ['Bou Bazar', 'Beltola', 'Pora'],
    stats: {
      vaccinated1st: 1760,
      vaccinated1stPercent: "100%",
      vaccinated2nd: 1723,
      vaccinated2ndPercent: "97.9%"
    }
  },
  {
    id: 'tongi',
    name: 'Tongi',
    district: 'Gazipur',
    description: 'Industrial corridor site evaluating efficacy in diverse pediatric populations.',
    center: [23.8967, 90.4000],
    color: '#d97706', // Amber
    boundary: [[23.905, 90.395], [23.905, 90.405], [23.890, 90.405], [23.890, 90.395]],
    subLabels: ['Ershad Nagar', 'Amtoli'],
    stats: {
      vaccinated1st: 1790,
      vaccinated1stPercent: "100%",
      vaccinated2nd: 1730,
      vaccinated2ndPercent: "96.6%"
    }
  },
  {
    id: 'mirzapur',
    name: 'Mirzapur',
    district: 'Tangail',
    description: 'Rural-periurban site providing critical comparative data for the trial.',
    center: [24.1031, 90.0964],
    color: '#7c3aed', // Violet
    boundary: [[24.120, 90.080], [24.120, 90.110], [24.080, 90.110], [24.080, 90.080]],
    subLabels: ['Mirzapur Upazila'],
    stats: {
      vaccinated1st: 3100,
      vaccinated1stPercent: "100%",
      vaccinated2nd: 2995,
      vaccinated2ndPercent: "96.6%"
    }
  }
];

function MapController({ center, zoom }: { center: [number, number], zoom: number }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, zoom, { animate: true, duration: 1.5 });
  }, [center, zoom, map]);
  return null;
}

const ProgressBar = ({ percent, color }: { percent: number | string, color: string }) => {
  const p = typeof percent === 'string' ? parseFloat(percent) : percent;
  return (
    <div className="w-full h-1 bg-slate-100 rounded-full overflow-hidden">
      <motion.div 
        initial={{ width: 0 }}
        animate={{ width: `${p}%` }}
        transition={{ duration: 1, ease: "easeOut" }}
        className="h-full rounded-full"
        style={{ backgroundColor: color }}
      />
    </div>
  );
};

export default function App() {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [isHudOpen, setIsHudOpen] = useState(true);
  const activeLocation = useMemo(() => LOCATIONS.find(l => l.id === activeId) || null, [activeId]);
  
  const mapCenter = activeLocation ? activeLocation.center : BD_CENTER;
  const mapZoom = activeLocation ? 13 : DEFAULT_ZOOM;

  return (
    <div className="h-screen w-full bg-white text-slate-900 font-sans flex flex-col overflow-hidden selection:bg-slate-900 selection:text-white">
      {/* Main Hero Map */}
      <main className="flex-1 relative">
        <MapContainer
          center={BD_CENTER}
          zoom={DEFAULT_ZOOM}
          zoomControl={false}
          className="w-full h-full z-10"
        >
          <TileLayer
            attribution='&copy; CARTO'
            url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
          />
          <MapController center={mapCenter} zoom={mapZoom} />
          
          {LOCATIONS.map((loc) => (
            <Polygon
              key={loc.id}
              positions={loc.boundary}
              pathOptions={{
                fillColor: loc.color,
                fillOpacity: activeId === loc.id ? 0.4 : 0.05,
                color: loc.color,
                weight: activeId === loc.id ? 2 : 0,
              }}
              eventHandlers={{
                click: () => setActiveId(loc.id)
              }}
            />
          ))}

          {LOCATIONS.map((loc) => (
            <CircleMarker
              key={`marker-${loc.id}`}
              center={loc.center}
              radius={activeId === loc.id ? 14 : 10}
              pathOptions={{
                fillColor: loc.color,
                fillOpacity: 1,
                color: 'white',
                weight: 4
              }}
              eventHandlers={{
                click: () => setActiveId(loc.id)
              }}
            />
          ))}
        </MapContainer>

        {/* Floating HUD Elements */}
        <AnimatePresence>
          {isHudOpen && (
            <>
              {/* Floating Title Card */}
              <motion.div 
                initial={{ y: -100, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -100, opacity: 0 }}
                className="absolute top-6 left-6 right-6 z-[1000] pointer-events-none"
              >
                <div className="bg-white/90 backdrop-blur-xl border border-slate-200/50 p-6 rounded-2xl shadow-2xl shadow-slate-200/50 pointer-events-auto flex items-center gap-6">
                  <div className="w-12 h-12 bg-slate-900 flex items-center justify-center rounded-xl shadow-lg shrink-0">
                    <Beaker className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex-1">
                    <h1 className="text-[11px] font-black tracking-tight leading-tight uppercase italic text-slate-900 max-w-4xl">
                      Geolocation of Phase III clinical trial evaluating the protective efficacy, immunogenicity, and safety of Shigella Flexneri-Shigella Sonnei bivalent conjugate vaccine in 6 months to 5 years old children in Bangladesh
                    </h1>
                    <div className="flex items-center gap-2 mt-1">
                      <div className="w-1.5 h-1.5 rounded-full bg-blue-600 animate-pulse" />
                      <span className="text-[9px] text-blue-600 uppercase tracking-[0.2em] font-black">Monitoring Active</span>
                    </div>
                  </div>
                  <button 
                    onClick={() => setIsHudOpen(false)}
                    className="p-2 hover:bg-slate-100 rounded-lg transition-colors pointer-events-auto"
                  >
                    <X className="w-4 h-4 text-slate-400" />
                  </button>
                </div>
              </motion.div>

              {/* Floating Left Control Panel */}
              <motion.div 
                initial={{ x: -400, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: -400, opacity: 0 }}
                className="absolute top-40 left-6 bottom-6 w-[320px] z-[1000] flex flex-col gap-6 pointer-events-none"
              >
                {/* Global Stats Card */}
                <div className="bg-white/90 backdrop-blur-xl border border-slate-200/50 p-6 rounded-2xl shadow-2xl pointer-events-auto">
                  <div className="flex items-center justify-between mb-6 border-b border-slate-100 pb-3">
                    <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-900 flex items-center gap-2">
                      <Activity className="w-4 h-4" />
                      Trial Metrics
                    </h3>
                  </div>
                  <div className="space-y-4">
                    {[
                      { label: 'Total Screened', value: GLOBAL_STATS.totalScreened, color: 'text-slate-900' },
                      { label: 'Randomized', value: GLOBAL_STATS.randomized, color: 'text-blue-600' },
                      { label: 'Refused', value: GLOBAL_STATS.refused, color: 'text-red-600' }
                    ].map((stat, i) => (
                      <div key={i} className="flex justify-between items-end">
                        <span className="text-[9px] font-black text-slate-400 uppercase tracking-wider">{stat.label}</span>
                        <span className={cn("text-xl font-black tracking-tighter leading-none", stat.color)}>{stat.value.toLocaleString()}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Site Selector Card (Legend) */}
                <div className="bg-white/90 backdrop-blur-xl border border-slate-200/50 p-6 rounded-2xl shadow-2xl flex-1 overflow-hidden flex flex-col pointer-events-auto">
                  <div className="flex items-center justify-between mb-6 border-b border-slate-100 pb-3">
                    <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-900 flex items-center gap-2">
                      <Target className="w-4 h-4" />
                      Trial Sites & Colors
                    </h3>
                  </div>
                  <div className="space-y-2 overflow-y-auto pr-2 custom-scrollbar">
                    {LOCATIONS.map((loc) => (
                      <button
                        key={loc.id}
                        onClick={() => setActiveId(loc.id)}
                        className={cn(
                          "w-full flex items-center gap-4 p-3 rounded-xl transition-all border text-left group",
                          activeId === loc.id 
                            ? "bg-slate-900 border-slate-900 text-white shadow-lg" 
                            : "bg-white border-slate-100 hover:border-slate-300 text-slate-600"
                        )}
                      >
                        <div className="flex flex-col items-center gap-1 shrink-0">
                          <div className="w-3 h-3 rounded-full shadow-sm" style={{ backgroundColor: loc.color }} />
                          <div className="w-[1px] h-4 bg-slate-200" />
                        </div>
                        <div className="flex-1">
                          <div className="flex justify-between items-center">
                            <p className="text-[11px] font-black uppercase tracking-tight">{loc.name}</p>
                            <span className="text-[8px] font-mono opacity-50 uppercase" style={{ color: activeId === loc.id ? 'white' : loc.color }}>
                              {loc.id}
                            </span>
                          </div>
                          <p className={cn("text-[9px] font-bold uppercase opacity-60", activeId === loc.id ? "text-white" : "text-slate-400")}>
                            {loc.district} Site
                          </p>
                        </div>
                        <ChevronRight className={cn("w-4 h-4 transition-transform", activeId === loc.id ? "rotate-90" : "group-hover:translate-x-1")} />
                      </button>
                    ))}
                  </div>
                  <button 
                    onClick={() => setActiveId(null)}
                    className="mt-6 w-full py-3 bg-slate-100 text-slate-900 text-[10px] uppercase font-black tracking-[0.2em] rounded-xl hover:bg-slate-200 transition-all flex items-center justify-center gap-3"
                  >
                    <Globe className="w-3.5 h-3.5" />
                    Reset View
                  </button>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* Floating Right Intelligence Panel */}
        <AnimatePresence>
          {activeLocation && (
            <motion.div
              initial={{ x: 400, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 400, opacity: 0 }}
              className="absolute top-40 right-6 bottom-6 w-[360px] z-[1000] pointer-events-none"
            >
              <div className="bg-white/90 backdrop-blur-xl border border-slate-200/50 p-8 rounded-3xl shadow-2xl h-full flex flex-col pointer-events-auto">
                <div className="flex items-center justify-between mb-8 border-b border-slate-100 pb-4">
                  <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-900 flex items-center gap-2">
                    <Zap className="w-4 h-4" />
                    Site Intelligence
                  </h3>
                  <button onClick={() => setActiveId(null)} className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
                    <ChevronLeft className="w-4 h-4 text-slate-400" />
                  </button>
                </div>

                <div className="space-y-8 flex-1 overflow-y-auto pr-2 custom-scrollbar">
                  <div className="space-y-4">
                    <div className="flex items-center gap-5">
                      <div className="w-14 h-14 rounded-2xl flex items-center justify-center shadow-inner border border-slate-50" style={{ backgroundColor: `${activeLocation.color}10` }}>
                        <Users className="w-7 h-7" style={{ color: activeLocation.color }} />
                      </div>
                      <div>
                        <h2 className="text-2xl font-black tracking-tighter uppercase italic leading-none text-slate-900">{activeLocation.name}</h2>
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1.5">{activeLocation.district} District</p>
                      </div>
                    </div>
                    <p className="text-xs text-slate-500 leading-relaxed font-medium italic">
                      "{activeLocation.description}"
                    </p>
                  </div>

                  <div className="space-y-6">
                    <div className="bg-slate-50/50 p-6 rounded-2xl space-y-6 border border-slate-100 shadow-inner">
                      <div className="space-y-3">
                        <div className="flex justify-between items-end">
                          <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">1st Vaccination</span>
                          <div className="text-right">
                            <span className="text-xl font-black block leading-none text-slate-900">{activeLocation.stats.vaccinated1st}</span>
                            <span className="text-[10px] font-bold text-blue-600">{activeLocation.stats.vaccinated1stPercent}</span>
                          </div>
                        </div>
                        <ProgressBar percent={activeLocation.stats.vaccinated1stPercent} color={activeLocation.color} />
                      </div>

                      <div className="h-[1px] bg-slate-200/50" />

                      <div className="space-y-3">
                        <div className="flex justify-between items-end">
                          <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">2nd Vaccination</span>
                          <div className="text-right">
                            <span className="text-xl font-black block leading-none text-slate-900">{activeLocation.stats.vaccinated2nd}</span>
                            <span className="text-[10px] font-bold text-blue-600">{activeLocation.stats.vaccinated2ndPercent}</span>
                          </div>
                        </div>
                        <ProgressBar percent={activeLocation.stats.vaccinated2ndPercent} color={activeLocation.color} />
                      </div>
                    </div>

                    <div className="space-y-3">
                      <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Operational Sub-Sectors</span>
                      <div className="flex flex-wrap gap-2">
                        {activeLocation.subLabels?.map((label, i) => (
                          <Badge key={i} variant="outline" className="text-[9px] uppercase font-black border-slate-200 bg-white text-slate-600 px-3 py-1 shadow-sm">
                            {label}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-8 pt-6 border-t border-slate-100">
                  <div className="flex items-center justify-between text-[9px] font-black uppercase tracking-widest text-slate-300">
                    <span className="flex items-center gap-2"><Clock className="w-3 h-3" /> Real-time Sync</span>
                    <span className="flex items-center gap-2"><ShieldCheck className="w-3 h-3" /> Secure Data</span>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Toggle HUD Button */}
        <button 
          onClick={() => setIsHudOpen(!isHudOpen)}
          className="absolute bottom-6 left-6 w-12 h-12 bg-white border border-slate-200 rounded-xl z-[1000] shadow-xl flex items-center justify-center hover:bg-slate-50 transition-colors"
        >
          {isHudOpen ? (
            <LayoutDashboard className="w-5 h-5 text-slate-900" />
          ) : (
            <Menu className="w-5 h-5 text-slate-900" />
          )}
        </button>
      </main>

      {/* Decorative Texture Overlay */}
      <div className="fixed inset-0 pointer-events-none z-[1001] opacity-[0.03] mix-blend-multiply" 
           style={{ backgroundImage: 'url("https://www.transparenttextures.com/patterns/paper-fibers.png")' }} />
      
      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #e2e8f0;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #cbd5e1;
        }
      `}</style>
    </div>
  );
}

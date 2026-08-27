import React from 'react';
import {
 Activity,
 Server,
 Database,
 Cpu,
 HardDrive,
 Radio,
 CheckCircle2,
 AlertCircle,
 RefreshCw,
} from 'lucide-react';

export const AdminSystemHealthView: React.FC = () => {
 return (
 <div className="space-y-6 animate-in fade-in duration-200">
 <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
 <div>
 <h2 className="text-xl sm:text-2xl font-black text-slate-900 ">
 System Health & Infrastructure Monitor
 </h2>
 <p className="text-xs sm:text-sm text-slate-500 mt-1">
 Real-time diagnostics for video transcoding servers, database write latency, and peer-to-peer WebRTC mesh health.
 </p>
 </div>

 <span className="px-3.5 py-1.5 rounded-full bg-emerald-50 text-emerald-700 font-bold text-xs flex items-center gap-1.5 border border-emerald-200 ">
 <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
 All Services Operational (99.98% Uptime)
 </span>
 </div>

 <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
 <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-2">
 <div className="flex justify-between items-center text-slate-400">
 <span className="text-xs font-bold uppercase">Database Latency</span>
 <Database className="w-4 h-4 text-indigo-500" />
 </div>
 <p className="text-2xl font-black text-slate-900 ">12 ms</p>
 <span className="text-[11px] text-emerald-600 font-semibold flex items-center gap-1">
 <CheckCircle2 className="w-3 h-3" /> Healthy p99 response
 </span>
 </div>

 <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-2">
 <div className="flex justify-between items-center text-slate-400">
 <span className="text-xs font-bold uppercase">Live WebRTC Rooms</span>
 <Radio className="w-4 h-4 text-purple-500" />
 </div>
 <p className="text-2xl font-black text-slate-900 ">24 Active</p>
 <span className="text-[11px] text-emerald-600 font-semibold flex items-center gap-1">
 <CheckCircle2 className="w-3 h-3" /> Peer mesh 0% drop rate
 </span>
 </div>

 <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-2">
 <div className="flex justify-between items-center text-slate-400">
 <span className="text-xs font-bold uppercase">Video Transcoding</span>
 <Cpu className="w-4 h-4 text-amber-500" />
 </div>
 <p className="text-2xl font-black text-slate-900 ">0 Queue</p>
 <span className="text-[11px] text-emerald-600 font-semibold flex items-center gap-1">
 <CheckCircle2 className="w-3 h-3" /> HLS chunks ready
 </span>
 </div>

 <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-2">
 <div className="flex justify-between items-center text-slate-400">
 <span className="text-xs font-bold uppercase">Storage Storage Tier</span>
 <HardDrive className="w-4 h-4 text-emerald-500" />
 </div>
 <p className="text-2xl font-black text-slate-900 ">4.2 / 50 GB</p>
 <span className="text-[11px] text-slate-500 font-medium">8.4% capacity utilized</span>
 </div>
 </div>
 </div>
 );
};

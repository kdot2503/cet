import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  LayoutGrid, 
  AlertCircle, 
  Wind, 
  Activity, 
  ArrowRightLeft, 
  FileText,
  Zap,
  TrendingUp,
  ShieldAlert,
  Users
} from 'lucide-react';
import { clsx } from 'clsx';
import { PatientData, RiskAnalysis, Severity, HospitalResource, HospitalStress } from '../types';
import { HealthcareEngine } from '../services/healthcareEngine';
import { useNotification } from './NotificationProvider';

interface ClinicalCommandCenterProps {
  patients: (PatientData & { analysis: RiskAnalysis })[];
  resource: HospitalResource;
  stress: HospitalStress;
  bedAllocations: any[];
  onToggleSurge: (active: boolean) => void;
  onToggleOxygenCrisis: (active: boolean) => void;
  isSurgeActive: boolean;
  isOxygenCrisisActive: boolean;
}

export const ClinicalCommandCenter: React.FC<ClinicalCommandCenterProps> = ({
  patients,
  resource,
  stress,
  bedAllocations,
  onToggleSurge,
  onToggleOxygenCrisis,
  isSurgeActive,
  isOxygenCrisisActive
}) => {
  const { notify } = useNotification();
  const [viewMode, setViewMode] = useState<'heatmap' | 'report'>('heatmap');

  const surgeReport = useMemo(() => HealthcareEngine.generateSurgeReport(patients), [patients]);
  const transferList = useMemo(() => HealthcareEngine.getTransferList(patients, bedAllocations), [patients, bedAllocations]);

  // Group patients by severity for heatmap
  const criticalPatients = patients.filter(p => p.analysis.severity === Severity.CRITICAL);
  const moderatePatients = patients.filter(p => p.analysis.severity === Severity.MODERATE);
  const stablePatients = patients.filter(p => p.analysis.severity === Severity.STABLE);

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tighter uppercase italic">Clinical Command Center</h2>
          <p className="text-xs font-mono opacity-50 uppercase tracking-widest">Real-time Ward Intelligence & Crisis Management</p>
        </div>
        
        <div className="flex items-center gap-3">
          <button 
            onClick={() => onToggleSurge(!isSurgeActive)}
            className={clsx(
              "px-4 py-2 border-2 font-mono text-[10px] uppercase tracking-widest transition-all flex items-center gap-2",
              isSurgeActive ? "bg-red-600 text-white border-red-600 animate-pulse" : "bg-white border-[#141414] hover:bg-[#141414] hover:text-white"
            )}
          >
            <Users className="w-4 h-4" />
            {isSurgeActive ? "Surge Mode Active" : "Trigger Surge Mode"}
          </button>
          
          <button 
            onClick={() => onToggleOxygenCrisis(!isOxygenCrisisActive)}
            className={clsx(
              "px-4 py-2 border-2 font-mono text-[10px] uppercase tracking-widest transition-all flex items-center gap-2",
              isOxygenCrisisActive ? "bg-orange-600 text-white border-orange-600 animate-pulse" : "bg-white border-[#141414] hover:bg-[#141414] hover:text-white"
            )}
          >
            <Wind className="w-4 h-4" />
            {isOxygenCrisisActive ? "Oxygen Crisis Active" : "Simulate O2 Crisis"}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-6">
        {/* Left: Heatmap / Reports */}
        <div className="col-span-12 lg:col-span-8 space-y-6">
          <div className="flex border-b border-[#141414]">
            <button 
              onClick={() => setViewMode('heatmap')}
              className={clsx(
                "px-6 py-3 text-[10px] font-mono uppercase tracking-widest transition-all border-t-2 border-x-2",
                viewMode === 'heatmap' ? "bg-white border-[#141414] -mb-[1px]" : "bg-transparent border-transparent opacity-50"
              )}
            >
              Ward Severity Heatmap
            </button>
            <button 
              onClick={() => setViewMode('report')}
              className={clsx(
                "px-6 py-3 text-[10px] font-mono uppercase tracking-widest transition-all border-t-2 border-x-2",
                viewMode === 'report' ? "bg-white border-[#141414] -mb-[1px]" : "bg-transparent border-transparent opacity-50"
              )}
            >
              Surge Alert Report
            </button>
          </div>

          <div className="bg-white border border-[#141414] p-6 min-h-[500px]">
            <AnimatePresence mode="wait">
              {viewMode === 'heatmap' ? (
                <motion.div 
                  key="heatmap"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="grid grid-cols-5 md:grid-cols-8 lg:grid-cols-10 gap-3"
                >
                  {patients.map(p => (
                    <div 
                      key={p.patient_id}
                      className={clsx(
                        "aspect-square border flex flex-col items-center justify-center relative group transition-all cursor-help shadow-sm",
                        p.analysis.severity === Severity.CRITICAL ? "bg-red-500 border-red-700 text-white" :
                        p.analysis.severity === Severity.MODERATE ? "bg-orange-400 border-orange-600 text-white" :
                        "bg-green-100 border-green-300 text-green-800"
                      )}
                    >
                      <span className="text-[10px] font-bold">P{p.patient_id}</span>
                      <div className="absolute -top-1 -right-1 flex gap-0.5">
                        {p.analysis.isSurgeCase && <div className="w-2 h-2 bg-yellow-400 rounded-full border border-black" />}
                        {p.analysis.recommendations.ventilatorRequired && <Wind className="w-2.5 h-2.5 text-blue-200" />}
                      </div>
                      
                      {/* Tooltip */}
                      <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 bg-[#141414] text-white p-3 rounded text-[9px] uppercase font-mono hidden group-hover:block z-50 shadow-xl">
                        <p className="font-bold border-b border-white/10 pb-1 mb-1">Patient #{p.patient_id}</p>
                        <div className="space-y-1">
                          <div className="flex justify-between"><span>Risk Score:</span> <span>{p.analysis.totalScore}</span></div>
                          <div className="flex justify-between"><span>Severity:</span> <span>{p.analysis.severity}</span></div>
                          <div className="flex justify-between"><span>HR:</span> <span>{p.heart_rate_bpm}</span></div>
                          <div className="flex justify-between"><span>SpO2:</span> <span>{p.oxygen_saturation_percent}%</span></div>
                          <div className="flex justify-between"><span>Venti:</span> <span>{p.analysis.recommendations.ventilatorRequired ? 'YES' : 'NO'}</span></div>
                        </div>
                      </div>
                    </div>
                  ))}
                </motion.div>
              ) : (
                <motion.div 
                  key="report"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-8"
                >
                  <div className="grid grid-cols-3 gap-6">
                    <div className="p-4 bg-red-50 border border-red-200">
                      <p className="text-[10px] font-mono uppercase opacity-50 mb-1">Total Surge Cases</p>
                      <p className="text-3xl font-bold text-red-600">{surgeReport.totalSurgeCases}</p>
                    </div>
                    <div className="p-4 bg-red-50 border border-red-200">
                      <p className="text-[10px] font-mono uppercase opacity-50 mb-1">Critical Surge</p>
                      <p className="text-3xl font-bold text-red-700">{surgeReport.criticalSurgeCount}</p>
                    </div>
                    <div className="p-4 bg-red-50 border border-red-200">
                      <p className="text-[10px] font-mono uppercase opacity-50 mb-1">Priority Level</p>
                      <p className="text-3xl font-bold text-red-800">{surgeReport.priority}</p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h3 className="text-xs font-mono uppercase tracking-widest opacity-50 flex items-center gap-2">
                      <ArrowRightLeft className="w-4 h-4" />
                      Patients Requiring Immediate Transfer
                    </h3>
                    <div className="border border-[#141414] overflow-hidden">
                      <table className="w-full text-left text-[10px] font-mono uppercase">
                        <thead className="bg-[#141414] text-white">
                          <tr>
                            <th className="p-3">ID</th>
                            <th className="p-3">Risk Score</th>
                            <th className="p-3">Reason</th>
                            <th className="p-3">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#141414]/10">
                          {transferList.length > 0 ? transferList.map(t => (
                            <tr key={t.patientId}>
                              <td className="p-3 font-bold">#{t.patientId}</td>
                              <td className="p-3">{t.riskScore}</td>
                              <td className="p-3 text-red-600">{t.reason}</td>
                              <td className="p-3">
                                <button 
                                  onClick={() => notify('info', 'Transfer Initiated', `Transfer protocol for Patient #${t.patientId} has been started.`)}
                                  className="px-2 py-1 bg-[#141414] text-white hover:bg-red-600 transition-colors"
                                >
                                  INITIATE
                                </button>
                              </td>
                            </tr>
                          )) : (
                            <tr>
                              <td colSpan={4} className="p-8 text-center opacity-30 italic">No transfers required at current capacity</td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Right: Real-time Metrics */}
        <div className="col-span-12 lg:col-span-4 space-y-6">
          <section className="bg-[#141414] text-[#E4E3E0] p-6 shadow-[8px_8px_0px_0px_rgba(20,20,20,1)]">
            <h3 className="font-serif italic text-xl mb-6 flex items-center gap-2">
              <ShieldAlert className="w-6 h-6" />
              System Stress
            </h3>
            <div className="space-y-6">
              <MetricBox 
                label="Overall Stress Index" 
                value={`${(stress.overallStressIndex * 100).toFixed(0)}%`} 
                percent={stress.overallStressIndex * 100}
                alert={stress.overallStressIndex > 0.8}
              />
              <MetricBox 
                label="Ventilator Pressure" 
                value={stress.ventilatorPressureIndex.toFixed(2)} 
                percent={stress.ventilatorPressureIndex * 50} // Scaled for display
                alert={stress.ventilatorPressureIndex > 1}
              />
              <MetricBox 
                label="ICU Availability" 
                value={`${(stress.icuAvailabilityRatio * 100).toFixed(0)}%`} 
                percent={stress.icuAvailabilityRatio * 100}
                inverse
                alert={stress.icuAvailabilityRatio < 0.1}
              />
            </div>
          </section>

          <section className="bg-white border border-[#141414] p-6">
            <h3 className="text-xs font-mono uppercase tracking-widest opacity-50 mb-4 flex items-center gap-2">
              <Zap className="w-4 h-4" />
              Active Protocols
            </h3>
            <div className="space-y-3">
              <ProtocolItem active={isSurgeActive} label="Surge Multiplier (R_base * 1.15)" />
              <ProtocolItem active={isOxygenCrisisActive} label="O2 Scarcity Amplifier (Critical * 1.25)" />
              <ProtocolItem active={stress.overallStressIndex > 0.9} label="Temporary ER Freeze" />
              <ProtocolItem active={stress.ventilatorPressureIndex > 1} label="Top-K Ventilator Allocation" />
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

function MetricBox({ label, value, percent, alert, inverse }: { label: string, value: string, percent: number, alert?: boolean, inverse?: boolean }) {
  const barColor = inverse 
    ? (percent < 20 ? "bg-red-600" : percent < 50 ? "bg-orange-500" : "bg-green-500")
    : (percent > 80 ? "bg-red-600" : percent > 50 ? "bg-orange-500" : "bg-green-500");

  return (
    <div className="space-y-2">
      <div className="flex justify-between items-end">
        <span className="text-[10px] font-mono uppercase opacity-50">{label}</span>
        <span className={clsx("text-lg font-bold", alert && "text-red-500 animate-pulse")}>{value}</span>
      </div>
      <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${Math.min(100, percent)}%` }}
          className={clsx("h-full transition-all duration-1000", barColor)}
        />
      </div>
    </div>
  );
}

function ProtocolItem({ active, label }: { active: boolean, label: string }) {
  return (
    <div className={clsx(
      "flex items-center gap-3 p-2 border text-[9px] font-mono uppercase tracking-widest",
      active ? "bg-red-50 border-red-200 text-red-700 font-bold" : "bg-gray-50 border-gray-200 text-gray-400"
    )}>
      <div className={clsx("w-2 h-2 rounded-full", active ? "bg-red-600 animate-ping" : "bg-gray-300")} />
      {label}
    </div>
  );
}

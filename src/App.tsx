/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import Papa from 'papaparse';
import { 
  Activity, 
  Clock,
  X,
  ClipboardList,
  Thermometer,
  Bed,
  ChevronRight,
  Zap,
  AlertTriangle,
  ShieldAlert
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { clsx } from 'clsx';
import { PatientData, HospitalResource, Severity } from './types';
import { HealthcareEngine } from './services/healthcareEngine';
import { SplashScreen } from './components/SplashScreen';
import { Navigation, ViewType } from './components/Navigation';
import { DashboardView } from './components/DashboardView';
import { PatientDirectoryView } from './components/PatientDirectoryView';
import { ResourceAnalyticsView } from './components/ResourceAnalyticsView';
import { EmergencyHubView } from './components/EmergencyHubView';
import { ClinicalCommandCenter } from './components/ClinicalCommandCenter';
import { RealTimeVitalChart } from './components/RealTimeVitalChart';
import { SettingsView } from './components/SettingsView';
import { NotificationProvider, useNotification } from './components/NotificationProvider';

export default function App() {
  return (
    <NotificationProvider>
      <AppContent />
    </NotificationProvider>
  );
}

function AppContent() {
  const { notify } = useNotification();
  const [showSplash, setShowSplash] = useState(true);
  const [activeView, setActiveView] = useState<ViewType>('dashboard');
  const [patients, setPatients] = useState<PatientData[]>([]);
  const [resource, setResource] = useState<HospitalResource | null>(null);
  const [selectedPatientId, setSelectedPatientId] = useState<number | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterSeverity, setFilterSeverity] = useState<Severity | 'All'>('All');
  const [loading, setLoading] = useState(true);
  const [isSimulating, setIsSimulating] = useState(false);
  const [isSurgeActive, setIsSurgeActive] = useState(false);
  const [isOxygenCrisisActive, setIsOxygenCrisisActive] = useState(false);
  const [alerts, setAlerts] = useState<{ id: string; time: string; msg: string; severity: 'critical' | 'warning' }[]>([]);

  // Simulation Effect with History
  useEffect(() => {
    if (!isSimulating) return;

    const interval = setInterval(() => {
      setPatients(prev => prev.map(p => {
        // More realistic trend-based simulation
        const drift = (Math.random() - 0.5) * 2;
        const newHR = Math.max(40, Math.min(200, p.heart_rate_bpm + drift + (Math.random() * 2 - 1)));
        const newO2 = Math.max(70, Math.min(100, p.oxygen_saturation_percent + (Math.random() * 0.4 - 0.2)));
        const newTemp = Math.max(35, Math.min(42, p.body_temperature_celsius + (Math.random() * 0.1 - 0.05)));
        const newSugar = Math.max(50, Math.min(500, p.blood_sugar_mg_dl + (Math.random() * 4 - 2)));
        const newResp = Math.max(8, Math.min(60, p.respiratory_rate_bpm + (Math.random() * 1 - 0.5)));

        // Re-calculate risk for history entry
        const analysis = HealthcareEngine.computePatientRisk(
          { ...p, heart_rate_bpm: newHR, oxygen_saturation_percent: newO2, body_temperature_celsius: newTemp, blood_sugar_mg_dl: newSugar, respiratory_rate_bpm: newResp },
          0.15, 
          isOxygenCrisisActive ? 35 : 100, 
          false // Just for history point
        );

        const newHistoryPoint = {
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
          heart_rate: Math.round(newHR),
          spo2: Math.round(newO2),
          temp: parseFloat(newTemp.toFixed(1)),
          resp: Math.round(newResp),
          sugar: Math.round(newSugar),
          riskScore: analysis.totalScore
        };

        const updatedHistory = [...(p.history || []), newHistoryPoint].slice(-30);

        // Alert Logic
        if (analysis.totalScore > 85 && p.admission_type !== 'Emergency') {
          const alertId = `alert-${p.patient_id}-${Date.now()}`;
          setAlerts(prev => [{
            id: alertId,
            time: new Date().toLocaleTimeString(),
            msg: `Patient #${p.patient_id} reached CRITICAL risk (${analysis.totalScore})`,
            severity: 'critical'
          }, ...prev].slice(0, 50));
        }

        return {
          ...p,
          heart_rate_bpm: newHR,
          oxygen_saturation_percent: newO2,
          body_temperature_celsius: newTemp,
          blood_sugar_mg_dl: newSugar,
          respiratory_rate_bpm: newResp,
          history: updatedHistory
        };
      }));
    }, 3000);

    return () => clearInterval(interval);
  }, [isSimulating, isOxygenCrisisActive]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const patientRes = await fetch('/Patient_Clinical_Data.csv');
        const patientText = await patientRes.text();
        const patientParsed = Papa.parse<PatientData>(patientText, { header: true, dynamicTyping: true });
        
        const resourceRes = await fetch('/Hospital_Resource_Status.csv');
        const resourceText = await resourceRes.text();
        const resourceParsed = Papa.parse<HospitalResource>(resourceText, { header: true, dynamicTyping: true });

        setPatients(patientParsed.data.filter(p => p.patient_id));
        setResource(resourceParsed.data[0]);
      } catch (error) {
        console.error("Error loading CSV data:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const analyzedPatients = useMemo(() => {
    const surgeFactor = 0.15; // R_new = R_base * (1 + 0.15)
    const oxygenSupply = isOxygenCrisisActive ? 35 : 100;

    return patients.map((p, index) => {
      // Artificially flag 15% of patients as surge cases if surge is active
      const isSurgeCase = isSurgeActive && (index % 7 === 0); 
      return {
        ...p,
        analysis: HealthcareEngine.computePatientRisk(p, surgeFactor, oxygenSupply, isSurgeCase)
      };
    }).sort((a, b) => b.analysis.totalScore - a.analysis.totalScore);
  }, [patients, isSurgeActive, isOxygenCrisisActive]);

  const hospitalStress = useMemo(() => {
    if (!resource) return null;
    return HealthcareEngine.computeHospitalStress(resource, analyzedPatients, isSurgeActive);
  }, [resource, analyzedPatients, isSurgeActive]);

  const filteredPatients = useMemo(() => {
    return analyzedPatients.filter(p => {
      const matchesSearch = p.patient_id.toString().includes(searchTerm) || 
                           p.diagnosis_category.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesSeverity = filterSeverity === 'All' || p.analysis.severity === filterSeverity;
      return matchesSearch && matchesSeverity;
    });
  }, [analyzedPatients, searchTerm, filterSeverity]);

  const selectedPatient = useMemo(() => {
    return analyzedPatients.find(p => p.patient_id === selectedPatientId) || null;
  }, [analyzedPatients, selectedPatientId]);

  const bedAllocations = useMemo(() => {
    if (!resource) return [];
    return HealthcareEngine.allocateBeds(analyzedPatients, resource);
  }, [analyzedPatients, resource]);

  const erAdmissionDecision = useMemo(() => {
    if (!resource || !hospitalStress) return null;
    return HealthcareEngine.evaluateERAdmission(resource, hospitalStress.overallStressIndex);
  }, [resource, hospitalStress]);

  const handleUpdateResource = (updated: HospitalResource) => {
    setResource(updated);
  };

  const handleClearAlerts = () => {
    setAlerts([]);
  };

  const handleResetData = async () => {
    setLoading(true);
    try {
      const patientRes = await fetch('/Patient_Clinical_Data.csv');
      const patientText = await patientRes.text();
      const patientParsed = Papa.parse<PatientData>(patientText, { header: true, dynamicTyping: true });
      
      const resourceRes = await fetch('/Hospital_Resource_Status.csv');
      const resourceText = await resourceRes.text();
      const resourceParsed = Papa.parse<HospitalResource>(resourceText, { header: true, dynamicTyping: true });

      setPatients(patientParsed.data.filter(p => p.patient_id));
      setResource(resourceParsed.data[0]);
      setAlerts([]);
      notify('success', 'System Reset', 'Baseline data restored successfully.');
    } catch (error) {
      notify('error', 'Reset Failed', 'Could not restore baseline data.');
    } finally {
      setLoading(false);
    }
  };

  const handleDeletePatient = (id: number) => {
    setPatients(prev => prev.filter(p => p.patient_id !== id));
    notify('info', 'Patient Removed', `Patient #${id} has been removed from the directory.`);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#E4E3E0] flex items-center justify-center font-mono">
        <div className="flex flex-col items-center gap-4">
          <Activity className="w-12 h-12 animate-pulse text-black" />
          <p className="text-sm uppercase tracking-widest opacity-50">Initializing Healthcare Engine...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#E4E3E0] text-[#141414] font-sans selection:bg-[#141414] selection:text-[#E4E3E0]">
      <AnimatePresence>
        {showSplash && <SplashScreen onComplete={() => setShowSplash(false)} />}
      </AnimatePresence>

      <div className="flex min-h-screen">
        <Navigation activeView={activeView} onViewChange={setActiveView} />

        <div className="flex-1 flex flex-col min-w-0">
          {/* Global Alert Banner */}
          <AnimatePresence>
            {hospitalStress && hospitalStress.overallStressIndex > 0.85 && (
              <motion.div 
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="bg-red-600 text-white px-6 py-2 flex items-center justify-center gap-3 font-mono text-[10px] uppercase tracking-[0.2em] font-bold z-50"
              >
                <ShieldAlert className="w-4 h-4 animate-bounce" />
                CRITICAL SYSTEM STRESS DETECTED — ESCALATION PROTOCOLS ACTIVE
                <ShieldAlert className="w-4 h-4 animate-bounce" />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Header */}
          <header className="border-b border-[#141414] px-6 py-4 flex items-center justify-between bg-white/50 backdrop-blur-md sticky top-0 z-40">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-[#141414] rounded-full flex items-center justify-center">
                <Activity className="text-[#E4E3E0] w-6 h-6" />
              </div>
              <div>
                <h1 className="text-xl font-bold tracking-tighter uppercase italic">CarePulse++</h1>
                <p className="text-[10px] font-mono opacity-50 uppercase tracking-widest">Deterministic Health Intelligence</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <button 
                onClick={() => setIsSimulating(!isSimulating)}
                className={clsx(
                  "px-4 py-1.5 font-mono text-[10px] uppercase tracking-widest border-2 transition-all",
                  isSimulating 
                    ? "bg-red-600 text-white border-red-600 animate-pulse" 
                    : "bg-white text-[#141414] border-[#141414] hover:bg-[#141414] hover:text-white"
                )}
              >
                {isSimulating ? "STOP SIMULATION" : "START LIVE SIMULATION"}
              </button>
              <div className="flex items-center gap-8 font-mono text-[11px] uppercase tracking-wider">
                <div className="flex flex-col items-end">
                  <span className="opacity-50">Hospital Stress Index</span>
                  <span className={clsx(
                    "font-bold",
                    (hospitalStress?.overallStressIndex ?? 0) > 0.8 ? "text-red-600" : 
                    (hospitalStress?.overallStressIndex ?? 0) > 0.5 ? "text-orange-600" : "text-green-600"
                  )}>
                    {((hospitalStress?.overallStressIndex ?? 0) * 100).toFixed(0)}% — {hospitalStress?.classification ?? 'Normal'}
                  </span>
                </div>
                <div className="hidden md:flex flex-col items-end">
                  <span className="opacity-50">System Status</span>
                  <span className="text-green-600 font-bold">Operational</span>
                </div>
              </div>
            </div>
          </header>

          {/* Main View Area */}
          <main className="p-6 flex-1 overflow-y-auto">
            <AnimatePresence mode="wait">
              {activeView === 'dashboard' && (
                <DashboardView 
                  key="dashboard"
                  resource={resource}
                  hospitalStress={hospitalStress}
                  analyzedPatients={analyzedPatients}
                  selectedPatientId={selectedPatientId}
                  setSelectedPatientId={setSelectedPatientId}
                  searchTerm={searchTerm}
                  setSearchTerm={setSearchTerm}
                  filterSeverity={filterSeverity}
                  setFilterSeverity={setFilterSeverity}
                  filteredPatients={filteredPatients}
                  selectedPatient={selectedPatient}
                  bedAllocations={bedAllocations}
                  alerts={alerts}
                  onClearAlerts={handleClearAlerts}
                />
              )}
              {activeView === 'patients' && (
                <PatientDirectoryView 
                  key="patients"
                  patients={analyzedPatients}
                  onSelectPatient={setSelectedPatientId}
                  onDeletePatient={handleDeletePatient}
                />
              )}
              {activeView === 'resources' && resource && hospitalStress && (
                <ResourceAnalyticsView 
                  key="resources"
                  resource={resource}
                  stress={hospitalStress}
                />
              )}
              {activeView === 'emergency' && hospitalStress && resource && (
                <EmergencyHubView 
                  key="emergency"
                  stress={hospitalStress}
                  resource={resource}
                  erDecision={erAdmissionDecision}
                />
              )}
              {activeView === 'command' && resource && hospitalStress && (
                <ClinicalCommandCenter 
                  key="command"
                  patients={analyzedPatients}
                  resource={resource}
                  stress={hospitalStress}
                  bedAllocations={bedAllocations}
                  onToggleSurge={setIsSurgeActive}
                  onToggleOxygenCrisis={setIsOxygenCrisisActive}
                  isSurgeActive={isSurgeActive}
                  isOxygenCrisisActive={isOxygenCrisisActive}
                />
              )}
              {activeView === 'settings' && resource && (
                <SettingsView 
                  key="settings"
                  resource={resource}
                  onUpdateResource={handleUpdateResource}
                  onClearAlerts={handleClearAlerts}
                  onResetData={handleResetData}
                />
              )}
            </AnimatePresence>
          </main>

          {/* Footer */}
          <footer className="border-t border-[#141414] px-6 py-3 flex items-center justify-between text-[10px] font-mono uppercase tracking-widest bg-white/50">
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-green-500" />
                <span>Engine: Deterministic v2.4</span>
              </div>
              <div className="hidden sm:flex items-center gap-2">
                <Clock className="w-3 h-3" />
                <span>Last Sync: {new Date().toLocaleTimeString()}</span>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <span>Total Patients: {patients.length}</span>
              <span>Critical: {analyzedPatients.filter(p => p.analysis.severity === Severity.CRITICAL).length}</span>
            </div>
          </footer>
        </div>
      </div>

      {/* Patient Detail Modal */}
      <AnimatePresence>
        {selectedPatientId && selectedPatient && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedPatientId(null)}
              className="absolute inset-0 bg-[#141414]/80 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative w-full max-w-6xl bg-[#E4E3E0] border-2 border-[#141414] shadow-[16px_16px_0px_0px_rgba(20,20,20,1)] overflow-hidden"
            >
              <div className="flex flex-col lg:flex-row h-[90vh]">
                {/* Modal Left: Info & Charts */}
                <div className="flex-1 p-8 overflow-y-auto custom-scrollbar">
                  <div className="flex justify-between items-start mb-8">
                    <div>
                      <h2 className="text-4xl font-bold tracking-tighter uppercase italic">Patient #{selectedPatient.patient_id}</h2>
                      <p className="text-xs font-mono opacity-50 uppercase tracking-[0.2em] mt-2">
                        {selectedPatient.age}Y • {selectedPatient.gender} • {selectedPatient.admission_type}
                      </p>
                    </div>
                    <button 
                      onClick={() => setSelectedPatientId(null)}
                      className="p-2 hover:bg-[#141414]/10 rounded-full transition-colors"
                    >
                      <X className="w-6 h-6" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    <div className="p-4 bg-white border border-[#141414]">
                      <p className="text-[10px] font-mono uppercase opacity-50 mb-1">Diagnosis Category</p>
                      <p className="text-xl font-serif italic">{selectedPatient.diagnosis_category}</p>
                    </div>
                    <div className="p-4 bg-white border border-[#141414]">
                      <p className="text-[10px] font-mono uppercase opacity-50 mb-1">Risk Assessment</p>
                      <div className="flex items-center gap-3">
                        <span className="text-2xl font-bold">{selectedPatient.analysis.totalScore}</span>
                        <span className={clsx(
                          "text-[10px] font-mono px-2 py-0.5 rounded border",
                          selectedPatient.analysis.severity === Severity.CRITICAL ? "bg-red-100 text-red-700 border-red-200" : "bg-green-100 text-green-700 border-green-200"
                        )}>
                          {selectedPatient.analysis.severity.toUpperCase()}
                        </span>
                      </div>
                    </div>
                    <div className="p-4 bg-[#141414] text-white border border-[#141414]">
                      <p className="text-[10px] font-mono uppercase opacity-50 mb-1">Vital Deviation Index</p>
                      <div className="flex items-center gap-2">
                        <Activity className="w-4 h-4 text-green-400" />
                        <span className="text-xl font-bold">{(selectedPatient.analysis.totalScore / 100).toFixed(3)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-8">
                    <h3 className="text-xs font-mono uppercase tracking-widest opacity-50 border-b border-[#141414]/10 pb-2">Real-time Vital Trends</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <RealTimeVitalChart 
                        data={selectedPatient.history || []} 
                        type="heart_rate" 
                        color="#ef4444" 
                        label="Heart Rate" 
                        unit="BPM" 
                        min={40} max={200}
                      />
                      <RealTimeVitalChart 
                        data={selectedPatient.history || []} 
                        type="spo2" 
                        color="#3b82f6" 
                        label="Oxygen Saturation" 
                        unit="%" 
                        min={70} max={100}
                      />
                      <RealTimeVitalChart 
                        data={selectedPatient.history || []} 
                        type="riskScore" 
                        color="#141414" 
                        label="Risk Score Trend" 
                        unit="PTS" 
                        min={0} max={100}
                      />
                      <RealTimeVitalChart 
                        data={selectedPatient.history || []} 
                        type="temp" 
                        color="#f59e0b" 
                        label="Body Temperature" 
                        unit="°C" 
                        min={35} max={42}
                      />
                    </div>
                  </div>
                </div>

                {/* Modal Right: Recommendations */}
                <div className="w-full lg:w-96 bg-[#141414] text-[#E4E3E0] p-8 flex flex-col">
                  <h3 className="font-serif italic text-xl mb-8">Deterministic Protocols</h3>
                  
                  <div className="space-y-8 flex-1">
                    <ModalRecItem 
                      icon={<ClipboardList className="w-5 h-5" />}
                      label="Dietary Instruction"
                      value={selectedPatient.analysis.recommendations.diet}
                    />
                    <ModalRecItem 
                      icon={<Thermometer className="w-5 h-5" />}
                      label="Environmental Control"
                      value={`${selectedPatient.analysis.recommendations.roomTemp}°C Target`}
                    />
                    <ModalRecItem 
                      icon={<Bed className="w-5 h-5" />}
                      label="Resource Allocation"
                      value={selectedPatient.analysis.recommendations.allocation}
                    />
                    <div className="pt-4 border-t border-white/10">
                      <p className="text-[10px] font-mono uppercase opacity-50 tracking-widest mb-4">Deviation Breakdown</p>
                      <div className="grid grid-cols-2 gap-4">
                        <DeviationStat label="HR" val={selectedPatient.analysis.deviations.heartRate} />
                        <DeviationStat label="BP" val={selectedPatient.analysis.deviations.bloodPressure} />
                        <DeviationStat label="O2" val={selectedPatient.analysis.deviations.oxygen} />
                        <DeviationStat label="TEMP" val={selectedPatient.analysis.deviations.fever} />
                        <DeviationStat label="RESP" val={selectedPatient.analysis.deviations.respiratory} />
                        <DeviationStat label="SUGAR" val={selectedPatient.analysis.deviations.sugar} />
                      </div>
                    </div>
                  </div>

                  <div className="mt-8 pt-8 border-t border-white/10">
                    <button 
                      onClick={() => {
                        notify('success', 'Record Updated', `Clinical data for Patient #${selectedPatient.patient_id} has been synchronized.`);
                        setSelectedPatientId(null);
                      }}
                      className="w-full py-3 bg-[#E4E3E0] text-[#141414] font-mono text-xs uppercase tracking-widest font-bold hover:bg-white transition-colors"
                    >
                      Update Clinical Record
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function DeviationStat({ label, val }: { label: string, val: number }) {
  return (
    <div className="flex flex-col">
      <span className="text-[8px] font-mono uppercase opacity-50">{label}</span>
      <div className="flex items-center gap-1">
        <div className="flex-1 h-1 bg-white/10 rounded-full overflow-hidden">
          <div className="h-full bg-green-400" style={{ width: `${val * 100}%` }} />
        </div>
        <span className="text-[8px] font-mono">{(val * 100).toFixed(0)}%</span>
      </div>
    </div>
  );
}

function VitalBox({ label, value, unit }: { label: string, value: string | number, unit: string }) {
  return (
    <div className="flex flex-col">
      <span className="text-[9px] font-mono uppercase opacity-50">{label}</span>
      <div className="flex items-baseline gap-1">
        <span className="text-lg font-bold">{value}</span>
        <span className="text-[9px] font-mono opacity-30">{unit}</span>
      </div>
    </div>
  );
}

function ModalRecItem({ icon, label, value }: { icon: React.ReactNode, label: string, value: string }) {
  return (
    <div className="flex gap-4">
      <div className="p-2 bg-white/5 rounded h-fit">{icon}</div>
      <div>
        <p className="text-[10px] font-mono uppercase opacity-50 tracking-widest mb-1">{label}</p>
        <p className="text-sm font-medium leading-tight">{value}</p>
      </div>
    </div>
  );
}

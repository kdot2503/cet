export interface VitalHistory {
  timestamp: string;
  heart_rate: number;
  spo2: number;
  temp: number;
  resp: number;
  sugar: number;
  riskScore: number;
}

export interface PatientData {
  patient_id: number;
  age: number;
  gender: string;
  heart_rate_bpm: number;
  systolic_bp_mmHg: number;
  diastolic_bp_mmHg: number;
  oxygen_saturation_percent: number;
  body_temperature_celsius: number;
  respiratory_rate_bpm: number;
  blood_sugar_mg_dl: number;
  bmi: number;
  chronic_disease_flag: number;
  emergency_case_flag: number;
  icu_required_flag: number;
  admission_type: string;
  diagnosis_category: string;
  hydration_level_percent: number;
  hemoglobin_g_dl: number;
  history?: VitalHistory[];
}

export interface HospitalResource {
  hospital_id: number;
  total_beds: number;
  occupied_beds: number;
  icu_beds_total: number;
  icu_beds_occupied: number;
  er_capacity: number;
  er_occupied: number;
  ongoing_operations_count: number;
  available_doctors: number;
  available_nurses: number;
  ventilators_available: number;
  ambulance_available_count: number;
  room_temperature_celsius: number;
  oxygen_supply_level_percent: number;
  total_patients_current: number;
}

export enum Severity {
  STABLE = "Stable",
  MODERATE = "Moderate",
  CRITICAL = "Critical",
}

export interface RiskAnalysis {
  totalScore: number;
  baseScore: number;
  severity: Severity;
  isSurgeCase?: boolean;
  isOxygenCrisis?: boolean;
  deviations: {
    heartRate: number;
    bloodPressure: number;
    oxygen: number;
    fever: number;
    respiratory: number;
    sugar: number;
    age: number;
    bmi: number;
    anemia: number;
    hydration: number;
  };
  recommendations: {
    diet: string;
    roomTemp: number;
    allocation: string;
    ventilatorRequired: boolean;
  };
}

export interface HospitalStress {
  bedAvailabilityRatio: number;
  icuAvailabilityRatio: number;
  erLoadRatio: number;
  operationLoadRatio: number;
  ventilatorPressureIndex: number;
  overallStressIndex: number;
  classification: "Normal" | "Capacity Warning" | "Emergency Escalation";
  surgeAlert?: boolean;
  oxygenCrisis?: boolean;
}

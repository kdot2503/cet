import { PatientData, HospitalResource, RiskAnalysis, Severity, HospitalStress } from "../types";

export class HealthcareEngine {
  static computePatientRisk(
    patient: PatientData, 
    surgeFactor: number = 0, 
    oxygenSupplyLevel: number = 100,
    isSurgeCase: boolean = false
  ): RiskAnalysis {
    // 1. Raw Deviation Computation (Based on provided formulas)
    const rawHR = Math.abs(patient.heart_rate_bpm - 80);
    const rawBP = Math.abs(patient.systolic_bp_mmHg - 120) + Math.abs(patient.diastolic_bp_mmHg - 80);
    const rawO2 = Math.max(0, 95 - patient.oxygen_saturation_percent);
    const rawFever = Math.max(0, patient.body_temperature_celsius - 37.5) * 10;
    const rawResp = Math.abs(patient.respiratory_rate_bpm - 16);
    const rawSugar = (patient.blood_sugar_mg_dl >= 70 && patient.blood_sugar_mg_dl <= 140) 
      ? 0 
      : Math.abs(patient.blood_sugar_mg_dl - 100);
    
    const rawAgeRisk = patient.age > 60 ? 5 : 0;
    const rawBMIRisk = (patient.bmi < 18.5 || patient.bmi > 30) ? 5 : 0;
    const rawAnemiaRisk = patient.hemoglobin_g_dl < 10 ? 5 : 0;
    const rawHydration = 100 - patient.hydration_level_percent;

    // 2. Normalization to [0, 1] and Non-linear Penalty (x^2)
    const normHR = Math.pow(Math.min(1, rawHR / 120), 2);
    const normBP = Math.pow(Math.min(1, rawBP / 140), 2);
    const normO2 = Math.pow(Math.min(1, rawO2 / 25), 2);
    const normFever = Math.pow(Math.min(1, rawFever / 45), 2);
    const normResp = Math.pow(Math.min(1, rawResp / 44), 2);
    const normSugar = Math.pow(Math.min(1, rawSugar / 400), 2);
    const normAge = rawAgeRisk / 5;
    const normBMI = rawBMIRisk / 5;
    const normAnemia = rawAnemiaRisk / 5;
    const normHydration = Math.pow(Math.min(1, rawHydration / 100), 2);

    // 3. Weighted Sum
    const weights = {
      hr: 0.10, bp: 0.15, o2: 0.20, fever: 0.15, resp: 0.10,
      sugar: 0.10, age: 0.05, bmi: 0.05, anemia: 0.05, hydration: 0.05
    };

    let baseScore = (
      normHR * weights.hr + normBP * weights.bp + normO2 * weights.o2 +
      normFever * weights.fever + normResp * weights.resp + normSugar * weights.sugar +
      normAge * weights.age + normBMI * weights.bmi + normAnemia * weights.anemia +
      normHydration * weights.hydration
    ) * 100;

    // 4. Deterministic Multipliers & Escalations
    if (patient.chronic_disease_flag) baseScore *= 1.2;
    if (patient.emergency_case_flag) baseScore += 15;
    if (patient.icu_required_flag) baseScore = Math.max(baseScore, 75);

    let finalScore = baseScore;

    // Surge Mode Logic: R_new = R_base * (1 + SurgeFactor)
    if (isSurgeCase) {
      finalScore *= (1 + surgeFactor);
    }

    // Oxygen Crisis Logic: CriticalRisk = CriticalRisk * 1.25
    const isOxygenCrisis = oxygenSupplyLevel < 40;
    if (isOxygenCrisis && (finalScore > 70 || patient.icu_required_flag)) {
      finalScore *= 1.25;
    }

    finalScore = Math.min(100, finalScore);

    // 5. Severity Classification
    let severity = Severity.STABLE;
    if (finalScore > 70) severity = Severity.CRITICAL;
    else if (finalScore > 40) severity = Severity.MODERATE;

    // 6. Diet Recommendation Engine
    let diet = "Balanced Diet";
    if (patient.blood_sugar_mg_dl > 200) diet = "Low-Carbohydrate Diet";
    else if (patient.systolic_bp_mmHg > 150) diet = "Low-Sodium Diet";
    else if (patient.body_temperature_celsius > 38.5) diet = "High-Fluid Diet";
    else if (patient.hemoglobin_g_dl < 10) diet = "Iron-Rich Diet";
    else if (patient.hydration_level_percent < 50) diet = "Electrolyte-Enriched Diet";

    // 7. Room Temperature Recommendation
    let roomTemp = 27;
    if (severity === Severity.CRITICAL) roomTemp = 23;
    else if (severity === Severity.MODERATE) roomTemp = 25;
    if (patient.body_temperature_celsius > 39) roomTemp -= 2;

    // 8. Bed Allocation & Ventilator Logic
    let allocation = "Observation";
    if (severity === Severity.CRITICAL) allocation = "ICU";
    else if (severity === Severity.MODERATE) allocation = "General Bed";

    const ventilatorRequired = severity === Severity.CRITICAL || patient.oxygen_saturation_percent < 88;

    return {
      totalScore: parseFloat(finalScore.toFixed(2)),
      baseScore: parseFloat(baseScore.toFixed(2)),
      severity,
      isSurgeCase,
      isOxygenCrisis,
      deviations: {
        heartRate: normHR, bloodPressure: normBP, oxygen: normO2,
        fever: normFever, respiratory: normResp, sugar: normSugar,
        age: normAge, bmi: normBMI, anemia: normAnemia, hydration: normHydration
      },
      recommendations: { diet, roomTemp, allocation, ventilatorRequired }
    };
  }

  static computeHospitalStress(
    resource: HospitalResource, 
    criticalPatients: (PatientData & { analysis: RiskAnalysis })[],
    isSurge: boolean = false
  ): HospitalStress {
    const criticalCount = criticalPatients.length;
    const bedAvailabilityRatio = (resource.total_beds - resource.occupied_beds) / resource.total_beds;
    const icuAvailabilityRatio = (resource.icu_beds_total - resource.icu_beds_occupied) / resource.icu_beds_total;
    const erLoadRatio = resource.er_occupied / resource.er_capacity;
    const operationLoadRatio = resource.ongoing_operations_count / resource.available_doctors;
    
    // Ventilator Pressure Index = Critical_Patients / ventilators_available
    const ventilatorPressureIndex = criticalCount / (resource.ventilators_available || 1);

    // Stress Index Formula
    let stressIndex = (
      (1 - bedAvailabilityRatio) * 0.2 +
      (1 - icuAvailabilityRatio) * 0.3 +
      erLoadRatio * 0.2 +
      operationLoadRatio * 0.15 +
      Math.min(2, ventilatorPressureIndex) * 0.15
    );

    if (isSurge) stressIndex *= 1.2;
    if (resource.oxygen_supply_level_percent < 40) stressIndex *= 1.3;

    let classification: "Normal" | "Capacity Warning" | "Emergency Escalation" = "Normal";
    if (stressIndex > 0.85) classification = "Emergency Escalation";
    else if (stressIndex > 0.6) classification = "Capacity Warning";

    return {
      bedAvailabilityRatio,
      icuAvailabilityRatio,
      erLoadRatio,
      operationLoadRatio,
      ventilatorPressureIndex,
      overallStressIndex: parseFloat(Math.min(1, stressIndex).toFixed(2)),
      classification,
      surgeAlert: isSurge,
      oxygenCrisis: resource.oxygen_supply_level_percent < 40
    };
  }

  static allocateBeds(patients: (PatientData & { analysis: RiskAnalysis })[], resource: HospitalResource) {
    // Sort by Risk Score descending
    const sortedPatients = [...patients].sort((a, b) => {
      const scoreA = a.analysis.totalScore + (a.emergency_case_flag ? 1000 : 0);
      const scoreB = b.analysis.totalScore + (b.emergency_case_flag ? 1000 : 0);
      return scoreB - scoreA;
    });

    const bedAvailability = (resource.total_beds - resource.occupied_beds) / resource.total_beds;
    let icuAvailable = resource.icu_beds_total - resource.icu_beds_occupied;
    let ventsAvailable = resource.ventilators_available;

    return sortedPatients.map(p => {
      let status = "Waitlist";
      let alert = "";

      if (bedAvailability < 0.1) {
        status = "Admissions Stopped (Low Capacity)";
      } else {
        if (p.analysis.severity === Severity.CRITICAL) {
          if (icuAvailable > 0) {
            status = "Allocated: ICU";
            icuAvailable--;
          } else {
            status = "Waitlist: ICU (Full)";
            alert = "ICU ESCALATION ALERT";
          }
        } else if (p.analysis.severity === Severity.MODERATE) {
          status = "Allocated: General Bed";
        } else {
          status = "Allocated: Observation";
        }
      }

      // Ventilator allocation: Select top-K by risk only if scarce
      let ventStatus = "Not Required";
      if (p.analysis.recommendations.ventilatorRequired) {
        if (ventsAvailable > 0) {
          ventStatus = "Allocated: Ventilator";
          ventsAvailable--;
        } else {
          ventStatus = "Waitlist: Ventilator (Scarcity)";
        }
      }

      return {
        patientId: p.patient_id,
        status,
        ventStatus,
        alert
      };
    });
  }

  static generateSurgeReport(patients: (PatientData & { analysis: RiskAnalysis })[]) {
    const surgeCases = patients.filter(p => p.analysis.isSurgeCase);
    const criticalSurge = surgeCases.filter(p => p.analysis.severity === Severity.CRITICAL);
    
    return {
      totalSurgeCases: surgeCases.length,
      criticalSurgeCount: criticalSurge.length,
      timestamp: new Date().toISOString(),
      priority: criticalSurge.length > 5 ? "HIGH" : "MEDIUM"
    };
  }

  static getTransferList(patients: (PatientData & { analysis: RiskAnalysis })[], bedAllocations: any[]) {
    // Patients needing transfer: Critical patients on waitlist
    return bedAllocations
      .filter(a => a.status.includes("Waitlist: ICU"))
      .map(a => {
        const p = patients.find(pat => pat.patient_id === a.patientId);
        return {
          patientId: a.patientId,
          riskScore: p?.analysis.totalScore,
          reason: "ICU Capacity Exceeded"
        };
      });
  }

  static evaluateERAdmission(resource: HospitalResource, stressIndex: number) {
    const erLoad = resource.er_occupied / resource.er_capacity;
    if (stressIndex > 0.9) return { decision: "Temporary ER Freeze", action: "Redirect All" };
    if (erLoad < 0.85) return { decision: "Admit", action: "Process Intake" };
    return { decision: "Redirect", action: "Route to Nearby Hospital" };
  }
}

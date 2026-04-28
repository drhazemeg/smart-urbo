// src/assets/egyptian-data.ts

import type Decimal from "decimal.js";

import  { type GrowthRecord } from "../../prisma/generated/prisma/client";

export type EgyptianGrowthData = {
  _metadata: Metadata;
  bmi_for_age: GrowthDatasetWFA;
  data_quality_flags: {
    exact_from_table2: string[];
    interpolated_from_table2_and_chart: string[];
    read_from_chart_figures_only: string[];
    anomaly_noted: string[];
  };
  head_circumference_for_age: GrowthDatasetWFA;
  length_height_for_age: GrowthDatasetLHA;
  weight_for_age: GrowthDatasetWFA;
};

export type Metadata = {
  citation: string;
  combined_booklet: string;
  extended_charts: string;
  notes: string[];
  source: string;
  units: {
    weight: string;
    length_height: string;
    head_circumference: string;
    bmi: string;
    age: string;
  };
};

export type GrowthDatasetWFA = {
  _notes?: string;
  female: GrowthWFA[];
  male: GrowthWFA[];
};

export type GrowthWFA = {
  _comment?: string;
  age_months: number;
  L?: number | null;
  M?: number | null;
  S?: number | null;
  z_0: number;
  z_neg1: number;
  z_neg2: number;
  z_neg3: number;
  z_pos1: number;
  z_pos2: number;
  z_pos3: number;
};

export type GrowthDatasetLHA = {
  _notes?: string;
  female: GrowthLHA[];
  male: GrowthLHA[];
};

export type GrowthLHA = {
  _comment?: string;
  age_months: number;
  L?: number | null;
  M?: number | null;
  measurement_type: string;
  S?: number | null;
  z_0: number;
  z_neg1: number;
  z_neg2: number;
  z_neg3: number;
  z_pos1: number;
  z_pos2: number;
  z_pos3: number;
};

export type ReferencePoint = {
  _comment?: string;
  _data_note?: string;
  age_months: number;
  L: number | null;
  M: number | null;
  measurement_type?: "length" | "height";
  S: number | null;
  transition_note?: string;
  z_0: number;
  z_neg1: number;
  z_neg2: number;
  z_neg3: number;
  z_pos1: number;
  z_pos2: number;
  z_pos3: number;
};

export type DataQualityFlags = {
  anomaly_noted: string[];
  exact_from_table2: string[];
  interpolated_from_table2_and_chart: string[];
  read_from_chart_figures_only: string[];
};

export type ForAge = {
  _notes: string;
  female: Male[];
  male: Male[];
};

export type Male = {
  _comment: string;
  _data_note?: string;
  age_months: number;
  L?: number | null;
  M?: number | null;
  measurement_type?: MeasurementType;
  S?: number | null;
  transition_note?: string;
  z_0: number;
  z_neg1: number;
  z_neg2: number;
  z_neg3: number;
  z_pos1: number;
  z_pos2: number;
  z_pos3: number;
};

export type Gender = "male" | "female";
export type MeasurementType = "WFA" | "HFA" | "HcFA";

export type ZScoreBand = -3 | -2 | -1 | 0 | 1 | 2 | 3;

export type NutritionalStatus =
  | "normal"
  | "underweight"
  | "severely_underweight"
  | "stunted"
  | "severely_stunted"
  | "wasted"
  | "severely_wasted"
  | "overweight"
  | "obese"
  | "microcephaly"
  | "macrocephaly";

export type ClinicalDiagnosis = {
  bmiStatus: "normal" | "risk_overweight" | "overweight" | "obese";
  headCircumference: "normal" | "microcephaly" | "macrocephaly";
  stunting: "normal" | "stunted" | "severely_stunted";
  underweight: "normal" | "underweight" | "severely_underweight";
  wasting: "normal" | "wasted" | "severely_wasted";
};

export type GrowthInput = {
  ageInMonths: number;
  gender: Gender;
  measurementType: MeasurementType;
  value: number;
};

export type ZScoreResult = {
  isReliable: boolean;
  method: "lms" | "interpolation" | "chart";
  percentile: number | null;
  zScore: number | null;
};

export type GrowthAssessment = {
  ageInMonths: number;
  bmiForAge: ZScoreResult | null;
  clinicalDiagnosis: ClinicalDiagnosis;
  headCircForAge: ZScoreResult | null;
  heightForAge: ZScoreResult | null;
  overallNutritionalStatus: NutritionalStatus;
  weightForAge: ZScoreResult | null;
};

export type CurvePoint = {
  ageMonths: number;
  sdLines: Record<ZScoreBand, number>;
};

export type GrowthMeasurementWithDetails = {
  bmi: Decimal;
  bmiForAgeZ: Decimal;
  headCircForAgeZ?: number;
  headCircumferenceCm?: number;
  heightCm?: number;
  heightForAgeZ: Decimal;
  id: string;
  nutritionalStatus?: string;
  weightForAgeZ: Decimal;
  weightKg?: number;
} & GrowthRecord;

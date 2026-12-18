export const patientGenders = [
  "female",
  "male",
  "other",
  "prefer-not-to-say",
] as const;

export const bloodGroups = [
  "A+",
  "A-",
  "B+",
  "B-",
  "AB+",
  "AB-",
  "O+",
  "O-",
  "Unknown",
] as const;

export type PatientGender = (typeof patientGenders)[number];
export type BloodGroup = (typeof bloodGroups)[number];

export type PatientProfile = {
  fullName: string;
  dateOfBirth: string | null;
  gender: PatientGender | null;
  bloodGroup: BloodGroup | null;
  phone: string | null;
  emergencyContact: string | null;
  allergies: string | null;
};

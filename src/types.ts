export interface Appointment {
    id: number;
    patientId: number;
    doctorId: number;
    appointmentDate: Date;
    symptoms: string;
    status: 'scheduled' | 'cancelled' | 'completed';
    insuranceInfo?: InsuranceInfo;
    emergencyContact?: EmergencyContact;
    createdAt: Date;
    updatedAt: Date;
}

export interface InsuranceInfo {
    policyNumber: string;
    provider: string;
    expiryDate?: Date;
}

export interface EmergencyContact {
    name: string;
    phone: string;
    relationship: string;
}

export interface Patient {
    id: number;
    name: string;
    email: string;
    phone: string;
    dateOfBirth: Date;
    medicalHistory?: string;
}
export enum Role {
  VENDOR = 'VENDOR',
  VALIDATOR = 'VALIDATOR',
  MANAGER = 'MANAGER',
}

export enum ClaimStatus {
  REGISTERED = 'REGISTERED',
  VALIDATED = 'VALIDATED',
  APPROVED = 'APPROVED',
  PROCESSING = 'PROCESSING',
  SETTLED = 'SETTLED',
  CLOSED = 'CLOSED',
}

export interface User {
  id: number;
  name: string;
  email: string;
  role: Role;
}

export interface Claim {
  id: string; // CLM-XXXX
  vendorId: number;
  claimantName: string;
  claimType: string;
  claimReason: string;
  amount: number;
  currency: string;
  status: ClaimStatus;
  approvedAmount?: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface ClaimDocument {
  id: number;
  claimId: string;
  fileUrl: string;
  fileType: string;
  documentCategory?: string;
}

export interface ClaimValidation {
  id: number;
  claimId: string;
  supportingDocs: boolean;
  policyCoverage: boolean;
  compliance: boolean;
  validatedBy: number;
}

export interface ClaimTimeline {
  id: number;
  claimId: string;
  action: string;
  performedBy: number;
  createdAt: Date;
}

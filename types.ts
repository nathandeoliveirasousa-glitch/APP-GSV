
export enum Priority {
  LOW = 'Baixa',
  MEDIUM = 'Média',
  HIGH = 'Alta',
  URGENT = 'Urgente'
}

export enum StepStatus {
  PENDING = 'Pendente',
  IN_PROGRESS = 'Em Andamento',
  WAITING_INSPECTION = 'Aguardando Inspeção',
  COMPLETED = 'Concluído',
  BLOCKED = 'Bloqueado (Qualidade)',
  REWORK = 'Retrabalho'
}

export enum InspectionResult {
  APPROVED = 'Aprovado',
  REJECTED = 'Reprovado',
  REWORK = 'Retrabalho'
}

export interface ProductionStep {
  id: number;
  name: string;
  hasInspection: boolean;
  estimatedTime: number; // in hours
}

export interface StepLog {
  stepId: number;
  startTime?: string;
  endTime?: string;
  status: StepStatus;
  technicianId?: string;
  actualDuration?: number; // in minutes
}

export interface Attachment {
  id: string;
  name: string;
  url: string;
  type: string;
  timestamp: string;
}

export interface InspectionRecord {
  stepId: number;
  result: InspectionResult;
  notes: string;
  inspectorName: string;
  timestamp: string;
  photoUrl?: string;
}

export interface ProductionOrder {
  id: string; // Format OP-2025-XXX
  clientId: string;
  partType: string;
  quantity: number;
  deliveryDate: string;
  priority: Priority;
  activeSteps: number[]; // IDs of steps used for this OP
  currentStepIndex: number; // Pointer to the activeStep index
  logs: StepLog[];
  inspections: InspectionRecord[];
  attachments: Attachment[];
  createdAt: string;
  status: 'Aberto' | 'Em Produção' | 'Aguardando Inspeção' | 'Concluído' | 'Suspenso';
}

export interface Client {
  id: string;
  name: string;
  contact: string;
  address: string;
}

export interface Technician {
  id: string;
  name: string;
  role: string;
  status: 'Ativo' | 'Inativo';
}

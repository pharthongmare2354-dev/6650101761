export enum UserRole {
  DELIVERY_STAFF = 'DELIVERY_STAFF',
  WAREHOUSE_STAFF = 'WAREHOUSE_STAFF',
  MANAGER = 'MANAGER',
}

export enum NoteStatus {
  PENDING = 'PENDING',
  ACKNOWLEDGED = 'ACKNOWLEDGED',
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface ProofNote {
  id: string;
  senderId: string;
  senderName: string;
  receiverId: string;
  receiverName: string;
  noteDetail: string;
  status: NoteStatus;
  createdAt: string; // ISO String
  acknowledgedAt: string | null; // ISO String
  acknowledgedById: string | null;
  acknowledgedByName: string | null;
}

export interface LocationOption {
  id: string;
  nameTH: string;
  nameEN: string;
}

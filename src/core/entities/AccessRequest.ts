export interface AccessRequest {
  id?: string;
  name: string;
  email: string;
  company?: string;
  reason?: string;
  createdAt?: Date;
}

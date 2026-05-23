import { AccessRequest } from '../entities/AccessRequest';

export interface IAccessRequestRepository {
  findByEmail(email: string): Promise<AccessRequest | null>;
  create(request: AccessRequest): Promise<AccessRequest>;
}

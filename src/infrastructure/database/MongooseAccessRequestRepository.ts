import { AccessRequest } from '../../core/entities/AccessRequest';
import { IAccessRequestRepository } from '../../core/repositories/IAccessRequestRepository';
import { AccessRequestModel } from './AccessRequestModel';

export class MongooseAccessRequestRepository implements IAccessRequestRepository {
  async findByEmail(email: string): Promise<AccessRequest | null> {
    const doc = await AccessRequestModel.findOne({ email: email.toLowerCase().trim() }).exec();
    if (!doc) {
      return null;
    }
    return this.toEntity(doc);
  }

  async create(request: AccessRequest): Promise<AccessRequest> {
    const doc = new AccessRequestModel({
      name: request.name,
      email: request.email,
      company: request.company,
      reason: request.reason,
    });
    const savedDoc = await doc.save();
    return this.toEntity(savedDoc);
  }

  private toEntity(doc: any): AccessRequest {
    return {
      id: doc._id.toString(),
      name: doc.name,
      email: doc.email,
      company: doc.company,
      reason: doc.reason,
      createdAt: doc.createdAt,
    };
  }
}

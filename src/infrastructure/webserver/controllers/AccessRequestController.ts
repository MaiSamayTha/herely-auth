import { Request, Response, NextFunction } from 'express';
import { IAccessRequestRepository } from '../../../core/repositories/IAccessRequestRepository';
import { AccessRequest } from '../../../core/entities/AccessRequest';

export class AccessRequestController {
  private repository: IAccessRequestRepository;

  constructor(repository: IAccessRequestRepository) {
    this.repository = repository;
  }

  /**
   * Handles request access POST submission.
   * Route: POST /api/request-access
   */
  handle = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { name, email, company, reason } = req.body;

      // 1. Check if email already has a submitted access request
      const existingRequest = await this.repository.findByEmail(email);
      if (existingRequest) {
        res.status(409).json({
          success: false,
          message: 'Access request already submitted.',
        });
        return;
      }

      // 2. Map payload to AccessRequest domain entity and save
      const accessRequest: AccessRequest = {
        name,
        email,
        company,
        reason,
      };

      await this.repository.create(accessRequest);

      // 3. Return successful response
      res.status(201).json({
        success: true,
        message: 'Request access submitted successfully.',
      });
    } catch (error) {
      // Pass the exception to the global error handler middleware
      next(error);
    }
  };
}

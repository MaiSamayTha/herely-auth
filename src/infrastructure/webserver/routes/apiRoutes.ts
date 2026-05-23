import { Router } from 'express';
import { MongooseAccessRequestRepository } from '../../database/MongooseAccessRequestRepository';
import { AccessRequestController } from '../controllers/AccessRequestController';
import { validateAccessRequest } from '../middlewares/validateRequest';

const router = Router();

// Dependency Injection
const repository = new MongooseAccessRequestRepository();
const controller = new AccessRequestController(repository);

// Define POST endpoint for Request Access
router.post('/request-access', validateAccessRequest, controller.handle);

export { router as apiRoutes };

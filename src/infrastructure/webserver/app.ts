import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { apiRoutes } from './routes/apiRoutes';
import { errorHandler } from './middlewares/errorHandler';

export class App {
  public app: Application;

  constructor() {
    this.app = express();
    this.configureMiddlewares();
    this.configureRoutes();
    this.configureErrorHandling();
  }

  private configureMiddlewares(): void {
    // Set security HTTP headers
    this.app.use(helmet());

    // Enable CORS with default settings (allow all origins, standard for dev)
    this.app.use(cors());

    // Parse incoming JSON requests with body limits to protect against DoS
    this.app.use(express.json({ limit: '10kb' }));

    // Parse incoming urlencoded payloads
    this.app.use(express.urlencoded({ extended: true, limit: '10kb' }));
  }

  private configureRoutes(): void {
    // Mount all api routes
    this.app.use('/api', apiRoutes);

    // Fallback for unhandled endpoints
    this.app.use('*', (_req: Request, res: Response) => {
      res.status(404).json({
        success: false,
        message: 'Endpoint not found.',
      });
    });
  }

  private configureErrorHandling(): void {
    // Mount the global error handler middleware
    this.app.use(errorHandler);
  }
}

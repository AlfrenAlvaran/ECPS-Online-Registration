import express, {
  type Express,
  type NextFunction,
  type Request,
  type Response,
} from "express";
import { registerModule } from "./core/bootstrap.js";
import { AppModule } from "./app.module.js";
import { HttpException } from "./core/http-exception.js";

export function createApp(): Express {
  const app = express();
  app.use(express.json());

  app.get("/health", (_req: Request, res: Response) => {
    res.json({ success: true, status: 200, message: "Running" });
  });

  registerModule(app, AppModule);

  app.use((req: Request, res: Response) => {
    res.status(404).json({ success: false, message: "Route not found" });
  });

  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof HttpException) {
      res.status(err.status).json({ message: err.message });
      return;
    }
    console.error(err);
    res.status(500).json({ message: "Internal server error" });
  });

  return app;
}

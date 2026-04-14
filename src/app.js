import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { setupSwagger } from './config/swagger.js';
import { errorHandler } from './middlewares/error.middleware.js';
import { notFoundHandler } from './middlewares/notFound.middleware.js';
import routes from './routes/index.js';

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());

setupSwagger(app);
app.use('/', routes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
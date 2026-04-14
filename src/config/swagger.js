import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import yaml from 'js-yaml';
import swaggerUi from 'swagger-ui-express';

const moduleDirectory = path.dirname(fileURLToPath(import.meta.url));
const openApiFilePath = path.resolve(moduleDirectory, '../docs/openapi.yaml');
const openApiDocument = yaml.load(fs.readFileSync(openApiFilePath, 'utf8'));

export const setupSwagger = (app) => {
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(openApiDocument, {
    explorer: true
  }));
};

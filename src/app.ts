import cors from 'cors';
import express, { type Request, type Response } from 'express';
import swaggerUi from 'swagger-ui-express';
import { openApiDocument } from './open-api';
import { UPLOAD_DIR } from './middleware/upload';
import { apiKeyOrAuth, authenticate } from './middleware/auth';
import { errorHandler } from './middleware/error-handler';
import authRoutes from './routes/auth.routes';
import parkingRoutes from './routes/parking.routes';
import reportRoutes from './routes/report.routes';
import { androidSlots } from './controllers/parking.controller';
import { asyncHandler } from './utils/async-handler';
import type { ErrorResponse } from './models/error.response';

const app = express();

app.use(cors({
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'QUERY'],
}));
app.use(express.json());
app.get('/', function root(_req: Request, res: Response) {
  res.json({ name: 'UCPark-Backend', status: 'ok', docs: '/docs' });
});
app.get('/openapi.json', function openApi(_req: Request, res: Response) {
  res.json(openApiDocument);
});
app.use('/docs', swaggerUi.serve, swaggerUi.setup(openApiDocument));
app.use('/uploads', express.static(UPLOAD_DIR));

// Endpoint yang dipanggil ParkingAPI.kt di Android: GET api/slots
app.get('/api/slots', apiKeyOrAuth, asyncHandler(androidSlots));

app.use('/auth', authRoutes);
app.use('/parking', parkingRoutes);
app.use('/reports', authenticate, reportRoutes);
app.use(function notFound(_req: Request, res: Response) {
  res.status(404).json({ error: 'Route not found' } satisfies ErrorResponse);
});

app.use(errorHandler);

export default app;

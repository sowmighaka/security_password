import express, { Express, Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/authRoutes';
import vaultRoutes from './routes/vaultRoutes';
import enterpriseRoutes from './routes/enterpriseRoutes';
import profileRoutes from './routes/profileRoutes';
import auditRoutes from './routes/auditRoutes';
import adminRoutes from './routes/adminRoutes';

dotenv.config();

const app: Express = express();
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/vault', vaultRoutes);
app.use('/api/v1/enterprise', enterpriseRoutes);
app.use('/api/v1/profile', profileRoutes);
app.use('/api/v1/audit', auditRoutes);
app.use('/api/v1/admin', adminRoutes);

app.get('/', (req: Request, res: Response) => {
  res.send('SecureVault AI API is running.');
});

app.listen(port, () => {
  console.log(`Server is running at http://localhost:${port}`);
});

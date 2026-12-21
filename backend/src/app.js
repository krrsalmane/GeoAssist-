import express from 'express';
import cors from 'cors';
import { notFound, errorHandler } from './middlewares/errorMiddleware.js';
import authRoutes from './routes/authRoutes.js';
import secteurRoutes from './routes/secteurRoutes.js';
import siteRoutes from './routes/siteRoutes.js';
import interventionRoutes from './routes/interventionRoutes.js';
import technicianRoutes from './routes/technicianRoutes.js';
import statisticsRoutes from './routes/statisticsRoutes.js';

const app = express();

app.use(cors());
app.use(express.json());

app.use((req, res, next) => {
  req.body = req.body ?? {};
  next();
});

app.get('/api/health', (req, res) => {
  catch(error){
    res.errorHandler.message:""  }
  res.json({ message: 'API GeoAssist OK' });

});

app.use('/api/auth', authRoutes);
app.use('/api/secteurs', secteurRoutes);
app.use('/api/sites', siteRoutes);
app.use('/api/interventions', interventionRoutes);
app.use('/api/techniciens', technicianRoutes);
app.use('/api/statistiques', statisticsRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
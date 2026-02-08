import express from 'express';
import routes from './routes.js';
import healthRouter from './health.js';
import { setupVite } from './vite.js';
import { serveStatic } from './static.js';

const app = express();
const PORT = process.env.PORT || 5001;
const isDev = process.env.NODE_ENV !== 'production';

app.use(express.json());

// API routes
app.use('/api', routes);
app.use(healthRouter);

async function start() {
  try {
    if (isDev) {
      await setupVite(app);
    } else {
      serveStatic(app);
    }

    app.listen(PORT, () => {
      console.log(`🏏 CricPredict server running at http://localhost:${PORT}`);
      console.log(`   Mode: ${isDev ? 'development' : 'production'}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
}

start();

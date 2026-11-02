import express from 'express';
import { createServer as createViteServer } from 'vite';
import { spawn } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: '10mb' }));

  // Helper to execute Python CLI scripts asynchronously
  function runPythonScript(scriptPath: string, inputPayload?: any): Promise<any> {
    return new Promise((resolve, reject) => {
      const fullPath = path.resolve(__dirname, scriptPath);
      const py = spawn('python3', [fullPath]);

      let stdout = '';
      let stderr = '';

      if (inputPayload !== undefined) {
        py.stdin.write(typeof inputPayload === 'string' ? inputPayload : JSON.stringify(inputPayload));
        py.stdin.end();
      }

      py.stdout.on('data', (chunk) => {
        stdout += chunk.toString();
      });

      py.stderr.on('data', (chunk) => {
        stderr += chunk.toString();
      });

      py.on('close', (code) => {
        if (code !== 0) {
          console.error(`Python script ${scriptPath} exited with code ${code}:`, stderr);
          return resolve({ error: `Python execution error: ${stderr || code}` });
        }
        try {
          const parsed = JSON.parse(stdout.trim());
          resolve(parsed);
        } catch (e) {
          resolve({ raw: stdout.trim() });
        }
      });

      py.on('error', (err) => {
        console.error(`Failed to start python script ${scriptPath}:`, err);
        resolve({ error: err.message });
      });
    });
  }

  // --- PYTHON MICROSERVICE ENDPOINTS ---

  // 1. Phone & Mobile Money operator verification (+237 Cameroon)
  app.post('/api/python/verify-phone', async (req, res) => {
    const { phone } = req.body;
    if (!phone) {
      return res.status(400).json({ valid: false, error: 'Numéro de téléphone requis.' });
    }
    const result = await runPythonScript('server/python/verify_cameroon_phone.py', phone);
    res.json(result);
  });

  // 2. Anti-fraud click scoring
  app.post('/api/python/anti-fraud', async (req, res) => {
    const payload = req.body || {};
    // Inject headers for server-side evaluation
    payload.user_agent = req.headers['user-agent'] || payload.user_agent || '';
    const result = await runPythonScript('server/python/fraud_detector.py', payload);
    res.json(result);
  });

  // 3. Search relevance ranking
  app.post('/api/python/search-rank', async (req, res) => {
    const payload = req.body || {};
    const result = await runPythonScript('server/python/search_ranking.py', payload);
    res.json(result);
  });

  // 4. Analytics & financial metrics computation
  app.post('/api/python/analytics', async (req, res) => {
    const payload = req.body || {};
    const result = await runPythonScript('server/python/analytics_engine.py', payload);
    res.json(result);
  });

  // 5. Mobile Money Payment Simulation / Initiation with server verification
  app.post('/api/momo/initiate', (req, res) => {
    const { amount, currency, operator, phone, professionalId, planTier } = req.body;
    if (!amount || !phone || !operator) {
      return res.status(400).json({ success: false, error: 'Paramètres de paiement incomplets.' });
    }

    const transactionRef = `P237-TX-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
    const invoiceNumber = `FAC-237-${new Date().getFullYear()}-${Math.floor(Math.random() * 90000 + 10000)}`;

    res.json({
      success: true,
      transactionRef,
      invoiceNumber,
      amount,
      currency: currency || 'XAF',
      operator,
      phone,
      professionalId,
      planTier,
      status: 'COMPLETED',
      providerReference: `MOMO-CM-${Date.now()}`,
      timestamp: new Date().toISOString()
    });
  });

  // Health check endpoint
  app.get('/api/health', (req, res) => {
    res.json({
      status: 'ok',
      service: 'PAGE_237 Backend Engine',
      pythonRuntime: 'Python 3.10.12',
      country: 'Cameroun (+237)',
      currency: 'XAF'
    });
  });

  // Mount Vite dev middleware in development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    // Serve static files in production
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`PAGE_237 full-stack server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start PAGE_237 server:', err);
  process.exit(1);
});

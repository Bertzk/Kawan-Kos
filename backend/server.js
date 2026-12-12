import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import rateLimit from 'express-rate-limit';

const app = express();

// Izinkan request dari localhost (dev) dan GitHub Pages (production)
app.use(cors({
  origin: process.env.ALLOWED_ORIGIN || '*',
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'x-app-proxy', 'x-goog-api-client', 'accept']
}));

app.use(express.json({ limit: process?.env?.API_PAYLOAD_MAX_SIZE || '7mb' }));

// Gunakan PORT bawaan platform hosting (Render/Railway) atau 5000 di lokal
const PORT = process?.env?.PORT || process?.env?.API_BACKEND_PORT || 5000;
const API_BACKEND_HOST = process?.env?.API_BACKEND_HOST || '0.0.0.0';

const GEMINI_API_KEY = process?.env?.GEMINI_API_KEY;
if (!GEMINI_API_KEY) {
  console.error('Error: Environment variable GEMINI_API_KEY must be set.');
  process.exit(1);
}

const PROXY_HEADER = process?.env?.PROXY_HEADER;
if (!PROXY_HEADER) {
  console.error('Error: Environment variable PROXY_HEADER must be set.');
  process.exit(1);
}

app.set('trust proxy', 1);

const proxyLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'Too many requests',
    message: 'You have exceeded the request limit, please try again later.'
  },
});

app.use('/api-proxy', proxyLimiter);

// Health check endpoint untuk memastikan server hidup saat di-deploy
app.get('/', (req, res) => {
  res.json({ status: 'ok', service: 'KawanKos Gemini Proxy Backend' });
});

// Mapping URL Vertex AI dari Frontend Shim -> Gemini Developer API (AI Studio)
const API_CLIENT_MAP = [
  {
    name: 'GeminiDevApi:generateContent',
    patternForProxy: 'https://aiplatform.googleapis.com/{{version}}/publishers/google/models/{{model}}:generateContent',
    getApiEndpoint: (params) => {
      return `https://generativelanguage.googleapis.com/v1beta/models/${params['model']}:generateContent?key=${GEMINI_API_KEY}`;
    },
    isStreaming: false,
  },
  {
    name: 'GeminiDevApi:streamGenerateContent',
    patternForProxy: 'https://aiplatform.googleapis.com/{{version}}/publishers/google/models/{{model}}:streamGenerateContent',
    getApiEndpoint: (params) => {
      return `https://generativelanguage.googleapis.com/v1beta/models/${params['model']}:streamGenerateContent?alt=sse&key=${GEMINI_API_KEY}`;
    },
    isStreaming: true,
  },
].map((client) => ({ ...client, patternInfo: parsePattern(client.patternForProxy) }));

const ALLOWED_UPSTREAM_HOSTS = new Set([
  'generativelanguage.googleapis.com',
]);

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function parsePattern(pattern) {
  const paramRegex = /\{\{(.*?)\}\}/g;
  const params = [];
  const parts = [];
  let lastIndex = 0;
  let match;

  while ((match = paramRegex.exec(pattern)) !== null) {
    params.push(match[1]);
    const literalPart = pattern.substring(lastIndex, match.index);
    parts.push(escapeRegex(literalPart));
    parts.push(`(?<${match[1]}>[A-Za-z0-9\-_.!~*'():@]+)`);
    lastIndex = paramRegex.lastIndex;
  }
  parts.push(escapeRegex(pattern.substring(lastIndex)));
  return { regex: new RegExp(`^${parts.join('')}$`), params };
}

function isSafePathSegment(value) {
  return !!value && value !== '.' && value !== '..' && encodeURIComponent(value).replace(/%3A/g, ':').replace(/%40/g, '@') === value;
}

function extractParams(patternInfo, url) {
  const match = url.match(patternInfo.regex);
  if (!match) return null;
  const params = {};
  for (let i = 0; i < patternInfo.params.length; i++) {
    const value = match[i + 1];
    if (!isSafePathSegment(value)) return null;
    params[patternInfo.params[i]] = value;
  }
  return params;
}

// Endpoint Proxy Utama
app.post('/api-proxy', async (req, res) => {
  if (req.headers['x-app-proxy'] !== PROXY_HEADER) {
    return res.status(403).send('Forbidden: Request must originate from the App shim.');
  }

  const { originalUrl, body } = req.body;
  if (!originalUrl) {
    return res.status(400).send('Bad Request: originalUrl is required.');
  }

  let extractedParams = null;
  const apiClient = API_CLIENT_MAP.find((p) => {
    extractedParams = extractParams(p.patternInfo, originalUrl);
    return extractedParams !== null;
  });

  if (!apiClient) {
    console.error(`[Proxy] Unsupported URL: ${originalUrl}`);
    return res.status(404).json({ error: `No proxy handler found for URL: ${originalUrl}` });
  }

  try {
    const apiUrl = apiClient.getApiEndpoint(extractedParams);
    const parsedApiUrl = new URL(apiUrl);

    if (!ALLOWED_UPSTREAM_HOSTS.has(parsedApiUrl.hostname.toLowerCase())) {
      return res.status(400).json({ error: 'Upstream host not allowed.' });
    }

    const requestBody = typeof body === 'string' ? body : JSON.stringify(body);

    const apiResponse = await fetch(apiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: requestBody || undefined,
    });

    if (apiClient.isStreaming) {
      res.writeHead(apiResponse.status, {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      });
      res.flushHeaders();

      if (!apiResponse.body) {
        return res.end(JSON.stringify({ error: 'Streaming response body is null' }));
      }

      const reader = apiResponse.body.getReader();
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        if (!res.writableEnded) {
          res.write(value);
        }
      }
      res.end();
    } else {
      const data = await apiResponse.json();
      res.status(apiResponse.status).json(data);
    }
  } catch (error) {
    console.error(`[Proxy] Error proxying request:`, error);
    if (!res.headersSent) {
      res.status(500).json({ error: error.message || 'Internal proxy error' });
    }
  }
});

app.listen(PORT, API_BACKEND_HOST, () => {
  console.log(`KawanKos Gemini Proxy listening on port ${PORT}`);
});
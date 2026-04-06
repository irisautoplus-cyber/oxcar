import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const router = express.Router();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dataDir = path.resolve(__dirname, '../data');
const uploadsDir = path.join(dataDir, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const parseDataUrl = (dataUrl) => {
  const matches = /^data:(.+);base64,(.*)$/.exec(dataUrl);
  if (!matches) return null;
  return {
    mimeType: matches[1],
    data: Buffer.from(matches[2], 'base64')
  };
};

const createSafeFilename = (filename = 'upload.bin') => {
  const cleaned = filename.replace(/[^a-zA-Z0-9_.-]/g, '_');
  const timestamp = Date.now();
  return `${timestamp}-${cleaned}`;
};

const openRouterRequest = async ({ prompt, model, temperature = 0.7 }) => {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    throw new Error('OPENROUTER_API_KEY is not configured');
  }

  const response = await fetch('https://api.openrouter.ai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: model || 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      temperature,
      max_tokens: 500
    })
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`OpenRouter error: ${response.status} ${errorText}`);
  }

  const data = await response.json();
  return data.choices?.[0]?.message?.content || '';
};

const googleAIRequest = async ({ prompt, model = 'text-bison-001', temperature = 0.7 }) => {
  const apiKey = process.env.GOOGLE_AI_API_KEY;
  if (!apiKey) {
    throw new Error('GOOGLE_AI_API_KEY is not configured');
  }

  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta2/models/${model}:generateText?key=${apiKey}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      prompt: { text: prompt },
      temperature,
      maxOutputTokens: 500
    })
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Google AI error: ${response.status} ${errorText}`);
  }

  const data = await response.json();
  return data?.candidates?.[0]?.output || '';
};

const invokeLLM = async ({ prompt, provider = 'openrouter', model, temperature = 0.7 }) => {
  if (!prompt) {
    throw new Error('Prompt is required for LLM invocation');
  }

  if (provider === 'google') {
    return { result: await googleAIRequest({ prompt, model, temperature }) };
  }

  return { result: await openRouterRequest({ prompt, model, temperature }) };
};

router.post('/send-email', async (req, res) => {
  const { to, subject, body } = req.body || {};
  if (!to || !subject || !body) {
    return res.status(400).json({ error: 'Missing email parameters' });
  }

  console.log('[send-email]', { to, subject, body });
  return res.json({ success: true, message: 'Email recorded. Configure a mailer for real delivery.' });
});

router.post('/invoke-llm', async (req, res) => {
  try {
    const { prompt, model, provider = 'openrouter', temperature = 0.7 } = req.body || {};
    const output = await invokeLLM({ prompt, provider, model, temperature });
    return res.json({ success: true, result: output.result });
  } catch (error) {
    console.error('[invoke-llm] error', error);
    return res.status(500).json({ error: error.message });
  }
});

router.post('/upload-file', async (req, res) => {
  try {
    const { file, name, type } = req.body || {};
    if (!file) {
      return res.status(400).json({ error: 'Missing file payload' });
    }

    const parsed = parseDataUrl(file);
    if (!parsed) {
      return res.status(400).json({ error: 'Invalid base64 data URL' });
    }

    const safeName = createSafeFilename(name || `upload${Date.now()}`);
    const extension = type && type.includes('/') ? `.${type.split('/')[1]}` : path.extname(safeName) || '.bin';
    const filename = `${path.basename(safeName, path.extname(safeName))}${extension}`;
    const filePath = path.join(uploadsDir, filename);

    await fs.promises.writeFile(filePath, parsed.data);
    return res.json({ success: true, file_url: `/uploads/${filename}`, name: filename, type: parsed.mimeType });
  } catch (error) {
    console.error('[upload-file] error', error);
    return res.status(500).json({ error: error.message });
  }
});

export default router;
export { invokeLLM, openRouterRequest, googleAIRequest };

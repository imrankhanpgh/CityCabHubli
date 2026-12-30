import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

// Simple in-memory sliding-window rate limiter for public enquiry dispatch
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX_REQUESTS = 6;
const rateBuckets = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (rateBuckets.get(ip) ?? []).filter((ts) => now - ts < RATE_WINDOW_MS);
  if (recent.length >= RATE_MAX_REQUESTS) {
    rateBuckets.set(ip, recent);
    return true;
  }
  recent.push(now);
  rateBuckets.set(ip, recent);
  if (rateBuckets.size > 500) {
    for (const [key, timestamps] of rateBuckets.entries()) {
      const valid = timestamps.filter((ts) => now - ts < RATE_WINDOW_MS);
      if (valid.length === 0) rateBuckets.delete(key);
      else rateBuckets.set(key, valid);
    }
  }
  return false;
}

function cleanText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(/\r/g, '').trim().slice(0, maxLen);
}

function normalizeWaDigits(raw: string): string {
  let digits = raw.replace(/[^0-9]/g, '');
  if (digits.length === 11 && digits.startsWith('0')) {
    digits = digits.slice(1);
  }
  if (digits.length === 10) {
    digits = `91${digits}`;
  }
  return digits;
}

interface WhatsAppConfig {
  accessToken: string;
  phoneNumberId: string;
  adminNumber: string;
  apiVersion: string;
  templateName: string;
  templateLang: string;
}

function getWhatsAppConfig(): WhatsAppConfig | null {
  const accessToken = (process.env.WHATSAPP_ACCESS_TOKEN ?? '').trim();
  const phoneNumberId = (process.env.WHATSAPP_PHONE_NUMBER_ID ?? '').trim();
  const rawVersion = (process.env.WHATSAPP_API_VERSION ?? 'v21.0').trim();
  const apiVersion = /^v\d+\.\d+$/.test(rawVersion) ? rawVersion : 'v21.0';
  const rawAdmin = (process.env.WHATSAPP_ADMIN_NUMBER ?? '917829667820').trim();
  const adminNumber = normalizeWaDigits(rawAdmin);
  const templateName = (process.env.WHATSAPP_TEMPLATE_NAME ?? '').trim();
  const rawLang = (process.env.WHATSAPP_TEMPLATE_LANG ?? 'en_US').trim();
  const templateLang = /^[a-z]{2}(?:_[A-Z]{2})?$/.test(rawLang) ? rawLang : 'en_US';

  if (!accessToken || !/^\d{6,20}$/.test(phoneNumberId) || !/^\d{10,15}$/.test(adminNumber)) {
    return null;
  }

  return {
    accessToken,
    phoneNumberId,
    adminNumber,
    apiVersion,
    templateName,
    templateLang,
  };
}

interface EnquiryPayload {
  brandName: string;
  ref: string;
  name: string;
  phone: string;
  email: string;
  pickupCity: string;
  destination: string;
  travelDate: string;
  travelers: number;
  notes: string;
}

function buildMessageBody(heading: string, data: EnquiryPayload): string {
  return [
    heading,
    `Ref: ${data.ref}`,
    `Name: ${data.name}`,
    `Phone: ${data.phone}`,
    data.email ? `Email: ${data.email}` : '',
    `Pickup City: ${data.pickupCity}`,
    `Destination: ${data.destination}`,
    `Travel Date: ${data.travelDate}`,
    `Travelers: ${data.travelers}`,
    data.notes ? `Notes: ${data.notes}` : '',
  ]
    .filter(Boolean)
    .join('\n');
}

interface SendResult {
  ok: boolean;
  error?: string;
}

async function sendMetaWhatsAppMessage(
  cfg: WhatsAppConfig,
  toDigits: string,
  heading: string,
  data: EnquiryPayload,
): Promise<SendResult> {
  // Strictly construct Meta Graph API endpoint from validated components
  const endpoint = `https://graph.facebook.com/${cfg.apiVersion}/${cfg.phoneNumberId}/messages`;

  const bodyText = buildMessageBody(heading, data);
  const payload = cfg.templateName
    ? {
        messaging_product: 'whatsapp',
        to: toDigits,
        type: 'template',
        template: {
          name: cfg.templateName,
          language: { code: cfg.templateLang },
          components: [
            {
              type: 'body',
              parameters: [
                {
                  type: 'text',
                  // Meta template parameters forbid newlines, tabs, or 4+ consecutive spaces
                  text: heading.replace(/[\r\n\t]+/g, ' ').replace(/\s{2,}/g, ' ').slice(0, 120),
                },
                {
                  type: 'text',
                  text: buildMessageBody('', data)
                    .split('\n')
                    .filter(Boolean)
                    .join(' | ')
                    .replace(/[\r\n\t]+/g, ' ')
                    .replace(/\s{2,}/g, ' ')
                    .slice(0, 900),
                },
              ],
            },
          ],
        },
      }
    : {
        messaging_product: 'whatsapp',
        recipient_type: 'individual',
        to: toDigits,
        type: 'text',
        text: {
          preview_url: false,
          body: bodyText.slice(0, 4000),
        },
      };

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${cfg.accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    if (!response.ok) {
      let friendlyReason = `WhatsApp API returned HTTP ${response.status}.`;
      try {
        const errJson = (await response.json()) as {
          error?: { code?: number; message?: string };
        };
        const code = errJson?.error?.code;
        if (code === 131047 || code === 131026) {
          friendlyReason =
            'Recipient requires an approved utility template outside the 24-hour chat window.';
        } else if (code === 190) {
          friendlyReason = 'WhatsApp access token is expired or invalid.';
        }
      } catch {
        // Keep generic reason
      }
      console.warn(`WhatsApp send failed (HTTP ${response.status}) for recipient ending ${toDigits.slice(-4)}`);
      return { ok: false, error: friendlyReason };
    }

    return { ok: true };
  } catch (err) {
    const isAbort = err instanceof Error && err.name === 'AbortError';
    console.warn(isAbort ? 'WhatsApp send timed out.' : 'WhatsApp send request error.');
    return {
      ok: false,
      error: isAbort ? 'WhatsApp request timed out.' : 'Could not reach WhatsApp Cloud API.',
    };
  } finally {
    clearTimeout(timer);
  }
}

async function startServer(): Promise<void> {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(express.json({ limit: '32kb' }));

  // Lightweight status check (never reveals token or private phone ID)
  app.get('/api/whatsapp/status', (_req: Request, res: Response) => {
    res.json({ configured: getWhatsAppConfig() !== null });
  });

  // Automatically dispatch matching WhatsApp messages to Admin & Requester
  app.post('/api/whatsapp/send-enquiry', async (req: Request, res: Response) => {
    const clientIp = req.ip || 'unknown';
    if (isRateLimited(clientIp)) {
      res.status(429).json({
        configured: getWhatsAppConfig() !== null,
        adminSent: false,
        requesterSent: false,
        error: 'Too many enquiry requests. Please try again in a few minutes.',
      });
      return;
    }

    const cfg = getWhatsAppConfig();
    if (!cfg) {
      res.json({
        configured: false,
        adminSent: false,
        requesterSent: false,
      });
      return;
    }

    const raw = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<
      string,
      unknown
    >;

    const brandName = cleanText(raw.brandName, 60) || 'City Cab Hubli';
    const ref = cleanText(raw.ref, 24).replace(/[^a-zA-Z0-9_-]/g, '');
    const name = cleanText(raw.name, 80);
    const phone = cleanText(raw.phone, 24);
    const requesterDigits = normalizeWaDigits(phone);
    const email = cleanText(raw.email, 120);
    const pickupCity = cleanText(raw.pickupCity, 80) || 'Hubballi';
    const destination = cleanText(raw.destination, 120);
    const travelDate = cleanText(raw.travelDate, 20);
    const travelers = Number(raw.travelers);
    const notes = cleanText(raw.notes, 500);

    if (
      !ref ||
      name.length < 2 ||
      !/^\d{10,15}$/.test(requesterDigits) ||
      !destination ||
      !/^\d{4}-\d{2}-\d{2}$/.test(travelDate) ||
      !Number.isInteger(travelers) ||
      travelers < 1 ||
      travelers > 50 ||
      (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    ) {
      res.status(400).json({
        configured: true,
        adminSent: false,
        requesterSent: false,
        error: 'Invalid enquiry details.',
      });
      return;
    }

    const data: EnquiryPayload = {
      brandName,
      ref,
      name,
      phone,
      email,
      pickupCity,
      destination,
      travelDate,
      travelers,
      notes,
    };

    const [adminResult, requesterResult] = await Promise.all([
      sendMetaWhatsAppMessage(
        cfg,
        cfg.adminNumber,
        `New Cab Enquiry — ${brandName}`,
        data,
      ),
      sendMetaWhatsAppMessage(
        cfg,
        requesterDigits,
        `Enquiry Sent to ${brandName}`,
        data,
      ),
    ]);

    res.json({
      configured: true,
      adminSent: adminResult.ok,
      requesterSent: requesterResult.ok,
      ...(adminResult.error ? { adminError: adminResult.error } : {}),
      ...(requesterResult.error ? { requesterError: requesterResult.error } : {}),
    });
  });

  if (IS_PROD) {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.use((req: Request, res: Response) => {
      if (req.path.startsWith('/api/')) {
        res.status(404).json({ error: 'Not found' });
        return;
      }
      const indexHtml = path.resolve(distDir, 'index.html');
      if (indexHtml.startsWith(distDir + path.sep) && fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('App build not found. Run npm run build first.');
      }
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== 'true',
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

void startServer();

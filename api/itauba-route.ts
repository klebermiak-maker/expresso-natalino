import type { IncomingMessage, ServerResponse } from 'http';
import { GoogleGenAI } from '@google/genai';

const ITAUBA_COORDS = {
  latitude: -11.0616,
  longitude: -55.2768,
};

interface MapsPlaceLink {
  title: string;
  uri: string;
  snippet?: string;
}

type VercelRequest = IncomingMessage & {
  body?: unknown;
};

async function parseRequestBody(req: VercelRequest): Promise<Record<string, unknown>> {
  if (req.body && typeof req.body === 'object') {
    return req.body as Record<string, unknown>;
  }
  if (typeof req.body === 'string') {
    try {
      return JSON.parse(req.body) as Record<string, unknown>;
    } catch {
      return {};
    }
  }
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
  }
  const raw = Buffer.concat(chunks).toString('utf8').trim();
  if (!raw) return {};
  try {
    return JSON.parse(raw) as Record<string, unknown>;
  } catch {
    return {};
  }
}

function sendJson(res: ServerResponse, statusCode: number, payload: unknown): void {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(payload));
}

export default async function handler(req: VercelRequest, res: ServerResponse): Promise<void> {
  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }

  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'Método não permitido. Use POST.' });
    return;
  }

  const isProd = process.env.NODE_ENV === 'production' || Boolean(process.env.VERCEL);
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    sendJson(res, 503, {
      error: 'Consulta interativa indisponível no momento.',
      ...(isProd ? {} : { details: 'GEMINI_API_KEY não configurada no servidor.' }),
    });
    return;
  }

  try {
    const body = await parseRequestBody(req);
    const focusArea =
      typeof body.focusArea === 'string' && body.focusArea.trim().length > 0
        ? body.focusArea.trim().slice(0, 120)
        : 'todos os bairros de Itaúba - Mato Grosso';

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    const prompt = [
      'Descreva em português, de forma clara e objetiva para estudantes do Ensino Fundamental,',
      'o trajeto real saindo da Escola Municipal Educandário Nossa Senhora Aparecida (Rua Madre Bárbara Maix, Centro, Itaúba - MT)',
      `passando por ${focusArea} (incluindo Centro, Cidade Alta, Sol Nascente, Jardim Vitória, Recanto dos Pássaros e Setor Industrial).`,
      'Cite ruas principais, referências locais reais de Itaúba - Mato Grosso e como os bairros se conectam na cidade.',
    ].join(' ');

    const response = await ai.models.generateContent({
      model: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
      contents: prompt,
      config: {
        tools: [{ googleMaps: {} }],
        toolConfig: {
          retrievalConfig: {
            latLng: ITAUBA_COORDS,
          },
        },
      },
    });

    const text = response.text ?? '';
    const rawChunks =
      (response.candidates?.[0]?.groundingMetadata?.groundingChunks as Array<{
        maps?: {
          uri?: string;
          title?: string;
          placeAnswerSources?: {
            reviewSnippets?: Array<{ content?: string; googleMapsUri?: string }>;
          };
        };
      }>) ?? [];

    const places: MapsPlaceLink[] = [];
    const seenUris = new Set<string>();

    for (const chunk of rawChunks) {
      const maps = chunk.maps;
      if (!maps) continue;
      if (maps.uri && !seenUris.has(maps.uri)) {
        seenUris.add(maps.uri);
        const firstSnippet = maps.placeAnswerSources?.reviewSnippets?.[0]?.content;
        places.push({
          title: maps.title || 'Local em Itaúba - MT',
          uri: maps.uri,
          snippet: firstSnippet,
        });
      }
      const snippets = maps.placeAnswerSources?.reviewSnippets ?? [];
      for (const snip of snippets) {
        if (snip.googleMapsUri && !seenUris.has(snip.googleMapsUri)) {
          seenUris.add(snip.googleMapsUri);
          places.push({
            title: maps.title ? `${maps.title} (Google Maps)` : 'Referência no Google Maps',
            uri: snip.googleMapsUri,
            snippet: snip.content,
          });
        }
      }
    }

    sendJson(res, 200, {
      summary: text,
      places,
      coordinates: ITAUBA_COORDS,
    });
  } catch (err: unknown) {
    const technicalMessage =
      err instanceof Error ? err.message : 'Erro ao consultar dados do Google Maps.';
    console.error('[api/itauba-route] Error:', err);
    sendJson(res, 502, {
      error: 'Consulta interativa indisponível no momento.',
      ...(isProd ? {} : { details: technicalMessage }),
    });
  }
}

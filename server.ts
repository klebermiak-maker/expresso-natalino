import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

// Exact geographic coordinates of Itaúba - Mato Grosso (Centro / Escola Municipal Educandário)
const ITAUBA_COORDS = {
  latitude: -11.0616,
  longitude: -55.2768,
};

interface MapsPlaceLink {
  title: string;
  uri: string;
  snippet?: string;
}

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY não configurada no servidor.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json());

  // Server-side Google Maps Grounding route for Itaúba - MT
  app.post('/api/itauba-route', async (req, res) => {
    try {
      const focusArea =
        typeof req.body?.focusArea === 'string' && req.body.focusArea.trim().length > 0
          ? req.body.focusArea.trim().slice(0, 120)
          : 'todos os bairros de Itaúba - Mato Grosso';

      if (!process.env.GEMINI_API_KEY) {
        res.status(503).json({
          error: 'Consulta interativa indisponível no momento.',
          ...(IS_PROD ? {} : { details: 'GEMINI_API_KEY não configurada no servidor.' }),
        });
        return;
      }

      const ai = getGeminiClient();
      const prompt = [
        'Descreva em português, de forma clara e objetiva para estudantes do Ensino Fundamental,',
        'o trajeto real saindo da Escola Municipal Educandário Nossa Senhora Aparecida (Rua Madre Bárbara Maix, Centro, Itaúba - MT)',
        `passando por ${focusArea} (incluindo Centro, Cidade Alta, Sol Nascente, Jardim Vitória, Recanto dos Pássaros e Setor Industrial).`,
        'Cite ruas principais, referências locais reais de Itaúba - Mato Grosso e como os bairros se conectam na cidade.',
      ].join(' ');

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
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

      res.json({
        summary: text,
        places,
        coordinates: ITAUBA_COORDS,
      });
    } catch (err: unknown) {
      const technicalMessage =
        err instanceof Error ? err.message : 'Erro ao consultar dados do Google Maps.';
      console.error('[api/itauba-route] Error:', err);
      res.status(502).json({
        error: 'Consulta interativa indisponível no momento.',
        ...(IS_PROD ? {} : { details: technicalMessage }),
      });
    }
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Expresso Natalino Itaúba 3D server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();

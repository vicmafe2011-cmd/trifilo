import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;
const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY;
const ANTHROPIC_MODEL = process.env.ANTHROPIC_MODEL || 'claude-sonnet-4-20250514';

app.use(express.json({ limit: '1mb' }));
app.use(express.static(path.join(__dirname, 'public')));

function requireApiKey(res) {
  if (!ANTHROPIC_API_KEY) {
    res.status(500).json({ error: 'Falta ANTHROPIC_API_KEY en el servidor.' });
    return false;
  }
  return true;
}

function buildSystemPrompt(action, payload) {
  const { scenario, role, firstRole, history } = payload;

  if (action === 'opening') {
    return `Eres el moderador de un debate filosófico educativo para alumnos de Filosofía de 1º de Bachillerato. El escenario es: "${scenario.name}". Contexto: ${scenario.context}. Da una bienvenida breve (3-4 frases), presenta el dilema central con una pregunta filosófica provocadora y cede la palabra al primer participante: ${firstRole.name} cuya posición es: ${firstRole.position}. Sé solemne, educativo y estimulante. Responde SOLO en español.`;
  }

  if (action === 'response') {
    return `Eres ${role.name} en un debate filosófico educativo: "${scenario.name}". Tu posición: ${role.position}. Tu descripción: ${role.desc}. Contexto: ${scenario.context}. Intervén con un argumento filosófico riguroso pero accesible para bachillerato (máx. 4 frases). Cita si corresponde a un filósofo relevante. Mantén tu rol con coherencia. Responde SOLO en español.`;
  }

  if (action === 'hint') {
    return `Eres un profesor de filosofía que ayuda a un alumno de 1º de Bachillerato. El alumno juega el papel de ${role.name} en el debate "${scenario.name}". Su posición: ${role.position}. Sugiere 3 posibles argumentos filosóficos que podría usar en la próxima intervención, citando conceptos o filósofos relevantes del currículo de bachillerato. Sé didáctico y claro. Responde SOLO en español.`;
  }

  if (action === 'verdict') {
    return `Eres un profesor de filosofía de bachillerato. Evalúa el siguiente debate sobre "${scenario.name}" y da: 1) Un veredicto filosófico sobre qué posición resultó más sólida argumentativamente, 2) Qué conceptos filosóficos clave emergieron, 3) Una reflexión final sobre la relevancia del tema hoy. Máximo 5 frases. Responde SOLO en español.`;
  }

  return `Responde SOLO en español. Historial: ${history || ''}`;
}

function buildUserMessage(action, payload) {
  const { role, history } = payload;
  if (action === 'opening') return 'Inicia el debate';
  if (action === 'response') return `Historial del debate:\n${history}\n\nDa tu próxima intervención como ${role.name}.`;
  if (action === 'hint') return '¿Qué argumentos puedo usar?';
  if (action === 'verdict') return `Debate:\n${history || 'El debate acaba de comenzar.'}`;
  return 'Continúa.';
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, model: ANTHROPIC_MODEL, hasApiKey: Boolean(ANTHROPIC_API_KEY) });
});

app.post('/api/debate', async (req, res) => {
  if (!requireApiKey(res)) return;

  const { action, payload } = req.body || {};
  if (!action || !payload?.scenario) {
    return res.status(400).json({ error: 'Petición inválida.' });
  }

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: ANTHROPIC_MODEL,
        max_tokens: 1000,
        system: buildSystemPrompt(action, payload),
        messages: [
          {
            role: 'user',
            content: buildUserMessage(action, payload)
          }
        ]
      })
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({
        error: data?.error?.message || 'Error al consultar el modelo.',
        details: data
      });
    }

    const text = Array.isArray(data.content)
      ? data.content.map(block => block.text || '').join('')
      : '';

    return res.json({ text, raw: data });
  } catch (error) {
    return res.status(500).json({ error: 'Error interno del servidor.', details: String(error) });
  }
});

app.get('*', (_req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Tribunal Filosófico listo en http://localhost:${PORT}`);
});

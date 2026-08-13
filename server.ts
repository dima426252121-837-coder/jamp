import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', time: new Date().toISOString() });
  });

  // AI Match Commentary Route
  app.post('/api/commentary', async (req, res) => {
    try {
      const { hero, eventType, eventDetails, score } = req.body;
      const heroName = hero === 'ronaldo' ? 'Криштиану Роналду (CR7)' : 'Лионель Месси (LM10)';
      
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
        // Fallback commentary generator
        const fallbacks: Record<string, string[]> = {
          goal: [
            `ГО-О-О-О-Л! Фантастика от ${heroName}! Невероятная траектория в верхний угол! Стадион ликует!`,
            `ГО-О-О-Л! ${heroName} снова доказывает, что он футбольный инопланетянин! Какая техника!`,
            `ГОЛИЩЕ! Это шедевр от ${heroName}! Вратарь даже не шелохнулся!`
          ],
          superGoal: [
            `СУПЕРГОЛ! ${heroName} исполняет фирменный фирменный прием! Вратарь бессилен перед этим ударом!`,
            `НЕВЕРОЯТНО! ${heroName} посылает мяч прямо в девятку с пушечной мощью! Это кандидат на Премию Пушкаша!`,
            `ЛЕГЕНДАРНЫЙ МОМЕНТ! ${heroName} творит настоящую магию на поле! Весь стадион скандирует имя героя!`
          ],
          miss: [
            `Опасно! ${heroName} бьет чуть выше перекладины! Вратарь провожает мяч взглядом!`,
            `Какой шанс! Мяч облизал штангу после удара ${heroName}! Совсем немного не хватило!`
          ],
          dribble: [
            `Какое феноменальное соло! ${heroName} на скорости обыгрывает двух защитников!`,
            `Невероятный дриблинг от ${heroName}! Защита соперника разваливается на части!`
          ]
        };

        const list = fallbacks[eventType] || fallbacks.goal;
        const text = list[Math.floor(Math.random() * list.length)];
        return res.json({ commentary: text, source: 'standard' });
      }

      const ai = new GoogleGenAI({ apiKey });
      const prompt = `Ты — эмоциональный, профессиональный и драйвовый спортивный комментатор (в стиле лучших российских трансляций Лиги Чемпионов).
Герой игры: ${heroName}.
Событие в матче: ${eventType} (${eventDetails || 'отличный момент'}).
Текущий счет/статистика: ${score || '1:0'}.

Напиши 1-2 ярких, коротких, экспрессивных предложения комментатора с эмоциями (можно капсом ГО-О-О-Л!, восклицания, футбольный жаргон). Ответь ТОЛЬКО текстом комментария на русском языке.`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
      });

      const text = response.text ? response.text.trim() : `ГО-О-О-Л от ${heroName}!`;
      res.json({ commentary: text, source: 'gemini' });
    } catch (error) {
      console.error('Commentary error:', error);
      res.json({
        commentary: 'ГО-О-О-О-Л! Невероятная игра легендарного мастера!',
        source: 'fallback'
      });
    }
  });

  // AI Tactics & Motivation Coach
  app.post('/api/tactics', async (req, res) => {
    try {
      const { hero } = req.body;
      const heroName = hero === 'ronaldo' ? 'Криштиану Роналду' : 'Лионель Месси';
      const apiKey = process.env.GEMINI_API_KEY;

      if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
        const defaultAdvice = hero === 'ronaldo'
          ? "Трудись усерднее всех! Забивай пушечным ударом в верхнюю девятку и празднуй: SUI!"
          : "Смотри за движением вратаря. Минимальное касание, финт корпусом и крученый удар в дальний угол.";
        return res.json({ advice: defaultAdvice });
      }

      const ai = new GoogleGenAI({ apiKey });
      const prompt = `Напиши 2 коротких вдохновляющих совета и тактический лайфхак от лица ${heroName} для игрока в мобильной футбольной игре. На русском языке, с харизмой автора.`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
      });

      res.json({ advice: response.text ? response.text.trim() : 'Работаем на 100%!' });
    } catch (error) {
      res.json({ advice: 'Всегда верь в свою победу и бей по воротам!' });
    }
  });

  // Vite Middleware for dev or static serving for prod
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();

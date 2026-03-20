// Configuración centralizada para Assistant
import { registerAs } from '@nestjs/config';

export default registerAs('assistant', () => ({
  openaiApiKey: process.env.OPENAI_API_KEY,
  openaiModel: process.env.OPENAI_MODEL || 'gpt-3.5-turbo',
  assistantEnabled: process.env.ASSISTANT_ENABLED === 'true',
  embeddingsEnabled: process.env.EMBEDDINGS_ENABLED === 'true',
  assistantWebsocketPort: process.env.ASSISTANT_WEBSOCKET_PORT || 5001,
  redisUrl: process.env.REDIS_URL,
}));

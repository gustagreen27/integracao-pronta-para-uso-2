import Fastify from 'fastify';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import rateLimit from '@fastify/rate-limit';
import { config } from 'dotenv';
import { pool, testConnection } from './services/database.js';
import { authRoutes } from './routes/auth.js';
import { profileRoutes } from './routes/profiles.js';
import { generatorRoutes } from './routes/generators.js';
import { orderRoutes } from './routes/orders.js';
import { cartRoutes } from './routes/carts.js';
import { depositRoutes } from './routes/deposits.js';
import { webhookRoutes } from './routes/webhooks.js';
import { adminRoutes } from './routes/admin.js';
import { blogRoutes } from './routes/blog.js';
import { newsRoutes } from './routes/news.js';
import { faqRoutes } from './routes/faq.js';
import { settingsRoutes } from './routes/settings.js';
import { menuRoutes } from './routes/menu.js';

config();

const PORT = parseInt(process.env.PORT || '3001', 10);
const HOST = process.env.HOST || '0.0.0.0';

async function main() {
 const app = Fastify({
 logger: true,
 trustProxy: true,
 });

 // Security plugins
 await app.register(helmet, { contentSecurityPolicy: false });
 await app.register(cors, {
 origin: [
 'https://veriftools.io',
 'https://www.veriftools.io',
 ...(process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(',') : []),
 ],
 credentials: true,
 });
 await app.register(rateLimit, {
 max: 100,
 timeWindow: '1 minute',
 });

 // Health check
 app.get('/health', async () => ({ status: 'ok', timestamp: new Date().toISOString() }));

 // API Routes
 await app.register(authRoutes, { prefix: '/api/auth' });
 await app.register(profileRoutes, { prefix: '/api/profiles' });
 await app.register(generatorRoutes, { prefix: '/api/generators' });
 await app.register(orderRoutes, { prefix: '/api/orders' });
 await app.register(cartRoutes, { prefix: '/api/carts' });
 await app.register(depositRoutes, { prefix: '/api/deposits' });
 await app.register(webhookRoutes, { prefix: '/api/webhook' });
 await app.register(adminRoutes, { prefix: '/api/admin' });
 await app.register(blogRoutes, { prefix: '/api/blog' });
 await app.register(newsRoutes, { prefix: '/api/news' });
 await app.register(faqRoutes, { prefix: '/api/faq' });
 await app.register(settingsRoutes, { prefix: '/api/settings' });
 await app.register(menuRoutes, { prefix: '/api/menu' });

 // Test DB connection before starting
 try {
 await testConnection();
 app.log.info('Database connection established');
 } catch (err) {
 app.log.error(err, 'Failed to connect to database');
 process.exit(1);
 }

 // Graceful shutdown
 const shutdown = async (signal: string) => {
 app.log.info(`${signal} received, shutting down gracefully`);
 await app.close();
 await pool.end();
 process.exit(0);
 };

 process.on('SIGTERM', () => shutdown('SIGTERM'));
 process.on('SIGINT', () => shutdown('SIGINT'));

 await app.listen({ port: PORT, host: HOST });
 app.log.info(`Server listening on http://${HOST}:${PORT}`);
}

main().catch((err) => {
 console.error('Fatal error:', err);
 process.exit(1);
});
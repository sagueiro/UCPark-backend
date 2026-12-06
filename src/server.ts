import app from './app';
import { config } from './config';
import { prisma } from './prisma';

const server = app.listen(config.port, '0.0.0.0', () => {
  console.log(`UCPark-Backend jalan di http://localhost:${config.port}`);
  console.log(`Swagger docs        di http://localhost:${config.port}/docs`);
  console.log(`Emulator Android    pakai http://10.0.2.2:${config.port}/`);
});

async function shutdown() {
  server.close();
  await prisma.$disconnect();
  process.exit(0);
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

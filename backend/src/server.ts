import http from 'http';
import app from './app';
import { connectDb } from './config/db';
import { env } from './config/env';
import { initSocket } from './config/socket';

const start = async () => {
  try {
    await connectDb(env.mongoUri);

    const server = http.createServer(app);
    initSocket(server);

    server.listen(env.port, () => {
      // eslint-disable-next-line no-console
      console.log(`API listening on http://localhost:${env.port}`);
    });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('Failed to start server', err);
    process.exit(1);
  }
};

void start();
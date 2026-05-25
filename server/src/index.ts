import 'dotenv/config';
import http from 'http';
import app from './app';
import { initSocket } from './services/socket.service';
import { startCronJobs } from './services/cron.service';

const server = http.createServer(app);

initSocket(server);
startCronJobs();

const PORT = Number(process.env.PORT) || 5000;
server.listen(PORT, () => {
  console.log(`🚀 MediConsult server running on http://localhost:${PORT}`);
});

export default app;

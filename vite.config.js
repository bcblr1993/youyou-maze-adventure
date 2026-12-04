import { attachRoomRelay, createLanMiddleware } from './server/roomRelay.js';

function lanRoomPlugin() {
  return {
    name: 'lan-room-relay',
    configureServer(server) {
      server.middlewares.use(createLanMiddleware(() => server.config.server.port || 5173));
      attachRoomRelay(server.httpServer);
    },
    configurePreviewServer(server) {
      server.middlewares.use(createLanMiddleware(() => server.config.preview.port || 4173));
      attachRoomRelay(server.httpServer);
    }
  };
}

export default {
  base: './',
  plugins: [lanRoomPlugin()]
};

// Proxy do dev server: encaminha /api para o backend.
// Em Docker (compose) o backend é o serviço "backend"; fora do Docker, localhost.
// Configurável via API_PROXY_TARGET (definido no docker-compose.dev.yml).
const target = process.env.API_PROXY_TARGET || 'http://localhost:3000';

module.exports = {
  '/api': {
    target,
    secure: false,
    changeOrigin: true,
  },
};

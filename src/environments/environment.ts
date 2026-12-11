// Producción (AWS): Nginx en la EC2 envía /api/usuarios y /api/auth a ms-usuarios,
// y /api/temas y /api/categorias a ms-foro. Por eso ambas rutas son relativas.
export const environment = {
  usuariosApiUrl: '/api',
  foroApiUrl: '/api'
};

export type Rol = 'USUARIO' | 'MODERADOR' | 'ADMIN';

// Respuesta de ms-usuarios (UsuarioResponseDTO): nunca incluye la contraseña
export interface Usuario {
  id: number;
  nombre: string;
  email: string;
  rol: Rol;
  activo: boolean;
  fechaRegistro: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegistroRequest {
  nombre: string;
  email: string;
  password: string;
}

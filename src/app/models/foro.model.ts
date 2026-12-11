export interface Categoria {
  id: number;
  nombre: string;
  descripcion?: string;
}

// TemaResponseDTO de ms-foro
export interface Tema {
  id: number;
  titulo: string;
  contenido: string;
  autorId: number;
  fechaCreacion: string;
  categoriaId: number;
  categoriaNombre: string;
}

// ComentarioResponseDTO de ms-foro
export interface Comentario {
  id: number;
  contenido: string;
  autorId: number;
  fechaCreacion: string;
}

// TemaDetalleDTO de ms-foro: el tema con sus comentarios
export interface TemaDetalle {
  tema: Tema;
  comentarios: Comentario[];
}

export interface TemaRequest {
  titulo: string;
  contenido: string;
  autorId: number;
  categoriaId: number;
}

export interface ComentarioRequest {
  contenido: string;
  autorId: number;
}

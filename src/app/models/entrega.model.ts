export interface DetalleCriterio {
  criterio: string;
  puntuacion: number;
  maximo: number;
}

export interface Entrega {
  _id?: string;
  tareaId: string | any;
  estudianteId: string | any;
  resumen: string;
  nota: number | null;
  fortalezas: string[];
  mejoras: string[];
  recomendacion: string;
  detalleCriterios: DetalleCriterio[];
  fechaEntrega: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

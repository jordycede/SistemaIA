export interface CriterioRubrica {
  nombre: string;
  porcentaje: number;
  descripcion: string;
}

export interface Rubrica {
  criterios: CriterioRubrica[];
  total: number;
}

export interface Tarea {
  _id?: string;
  titulo: string;
  textoOriginal: string;
  rubrica: Rubrica;
  docenteId: string | any;
  asignaturaId: string | any;
  activa: boolean;
  fechaLimite: Date | string;
  createdAt?: Date;
  updatedAt?: Date;
}

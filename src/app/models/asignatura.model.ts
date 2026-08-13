export interface Asignatura {
  _id?: string;
  nombre: string;
  descripcion: string;
  departamentoId: string | any;
  createdAt?: Date;
  updatedAt?: Date;
}

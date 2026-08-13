export interface Usuario {
  _id?: string;
  nombre: string;
  email: string;
  password?: string;
  rol: 'admin' | 'docente';
  departamentoId?: string | any;
  asignaturas?: string[] | any[];
  createdAt?: Date;
  updatedAt?: Date;
}

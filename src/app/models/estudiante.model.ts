export interface Estudiante {
  _id?: string;
  nombre: string;
  email: string;
  password?: string;
  asignaturaId: string | any;
  docenteId: string | any;
  createdAt?: Date;
  updatedAt?: Date;
}

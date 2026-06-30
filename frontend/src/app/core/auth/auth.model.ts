export interface UsuarioAutenticado {
  id: string;
  email: string;
  papel: 'admin' | 'operador';
  nome: string;
}

export interface ResultadoLogin {
  accessToken: string;
  usuario: UsuarioAutenticado;
}

export interface CredenciaisLogin {
  email: string;
  senha: string;
}

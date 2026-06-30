import { formatarBytes, validarArquivo } from './upload.validators';

describe('validarArquivo', () => {
  it.each(['musica.mp3', 'musica.wav', 'musica.flac', 'musica.aac', 'musica.m4a', 'musica.ogg'])(
    'aceita a extensão suportada %s mesmo com MIME genérico',
    (nome) => {
      const arquivo = new File(['audio'], nome, { type: 'application/octet-stream' });
      expect(validarArquivo(arquivo)).toBeNull();
    },
  );

  it('rejeita arquivo vazio', () => {
    expect(validarArquivo(new File([], 'vazio.mp3', { type: 'audio/mpeg' }))).toBe('Arquivo vazio');
  });

  it('rejeita formato não suportado', () => {
    const arquivo = new File(['video'], 'video.mp4', { type: 'video/mp4' });
    expect(validarArquivo(arquivo)).toBe('Formato não suportado');
  });

  it('formata bytes para exibição', () => {
    expect(formatarBytes(1024 * 1024)).toBe('1.0 MB');
  });
});

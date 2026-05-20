// Declaração de tipos mínima para o pacote essentia.js (0.1.3), que não
// publica tipos próprios. Cobre apenas o que o backend utiliza.
declare module 'essentia.js' {
  export const EssentiaWASM: unknown;

  export interface EssentiaVector {
    size(): number;
    get(index: number): number;
    delete(): void;
  }

  export interface BpmResult {
    bpm: number;
  }

  export interface KeyResult {
    key: string;
    scale: string;
    strength: number;
  }

  export class Essentia {
    constructor(wasm: unknown, isDebug?: boolean);
    version: string;
    arrayToVector(array: Float32Array): EssentiaVector;
    vectorToArray(vector: EssentiaVector): Float32Array;
    PercivalBpmEstimator(
      signal: EssentiaVector,
      frameSize?: number,
      frameSizeOSS?: number,
      hopSize?: number,
      hopSizeOSS?: number,
      maxBPM?: number,
      minBPM?: number,
      sampleRate?: number,
    ): BpmResult;
    KeyExtractor(
      audio: EssentiaVector,
      averageDetuningCorrection?: boolean,
      frameSize?: number,
      hopSize?: number,
      hpcpSize?: number,
      maxFrequency?: number,
      maximumSpectralPeaks?: number,
      minFrequency?: number,
      pcpThreshold?: number,
      profileType?: string,
      sampleRate?: number,
      spectralPeaksThreshold?: number,
      tuningFrequency?: number,
      weightType?: string,
      windowType?: string,
    ): KeyResult;
  }
}

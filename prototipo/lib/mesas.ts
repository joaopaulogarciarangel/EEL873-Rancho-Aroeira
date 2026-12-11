
export const MESA_MIN = 1;
export const MESA_MAX = 15;


export const NUMEROS_DAS_MESAS: readonly number[] = Array.from(
  { length: MESA_MAX - MESA_MIN + 1 },
  (_, i) => MESA_MIN + i,
);

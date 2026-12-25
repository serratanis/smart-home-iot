export const numberText = (value: number | null | undefined, unit = '', digits = 0) => typeof value === 'number' && Number.isFinite(value) ? value.toFixed(digits) + unit : '—';
export const uid = () => Array.from(crypto.getRandomValues(new Uint32Array(4)), n => n.toString(16).padStart(8,'0')).join('-');

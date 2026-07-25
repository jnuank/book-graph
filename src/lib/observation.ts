import type { Observation } from '../types';
import { uid } from './id';

export function newObservation(): Observation {
  return { id: uid(), situation: '', who: '', mode: 'quote', what: '', page: '', impact: '' };
}

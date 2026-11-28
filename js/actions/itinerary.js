/** Operações do roteiro: reordenar atividades e criar atividades a partir de lugares. */
import { uid } from '../lib/util.js';
import { timeToMinutes, minutesToTime, roundUpTo5 } from '../lib/dates.js';
import { trip } from '../state/store.js';
import { mutate } from '../state/mutations.js';
import { hopMinutes } from '../model/trip.js';

/**
 * Coloca as atividades na ordem de `ids` e recalcula os horários: a primeira
 * mantém o horário mais cedo do grupo; cada seguinte começa quando a anterior
 * termina + deslocamento estimado (arredondado para 5 min).
 */
export function reorderActivities(ids, message) {
  mutate('activities', () => {
    const acts = ids.map(id => trip.activities.find(a => a.id === id));
    let start = Math.min(...acts.map(a => timeToMinutes(a.start)));
    acts.forEach((a, i) => {
      if (i) {
        const prev = acts[i - 1];
        start = roundUpTo5(timeToMinutes(prev.start) + (+prev.dur || 0) + hopMinutes(prev, a));
      }
      a.start = minutesToTime(start);
    });
  }, message);
}

/** Horário logo após a última atividade do dia (+ deslocamento até `next`). */
export function startAfter(last, next) {
  return minutesToTime(roundUpTo5(timeToMinutes(last.start) + (+last.dur || 0) + hopMinutes(last, next)));
}

const isAttraction = place => place.type === 'atracao';

/** Nova atividade a partir de um lugar cadastrado. */
export function activityFromPlace(place, date) {
  return {
    id: uid('a'),
    date,
    start: '09:00',
    dur: isAttraction(place) ? 90 : 60,
    name: place.name,
    cat: isAttraction(place) ? 'Atração' : 'Alimentação',
    city: place.city,
    place: place.id,
    addr: '',
    cost: +place.cost || 0,
    cur: place.cur || 'EUR',
    mode: '',
    status: 'planejado',
    url: place.url || '',
    rain: '',
    notes: '',
  };
}

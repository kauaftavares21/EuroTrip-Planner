/**
 * Registro de ações disparadas por cliques em elementos com `data-act="<nome>"`.
 * Cada handler recebe o elemento clicado (`el.dataset` traz id, dia etc.) e o evento.
 */
import { $, clone, uid, parseNumber } from '../lib/util.js';
import { endTime, addDays, diffDays } from '../lib/dates.js';
import { trip, ui } from '../state/store.js';
import { mutate, addItem, removeItem, findItem } from '../state/mutations.js';
import { render, goTo } from '../ui/render.js';
import { toast } from '../ui/toast.js';
import { openForm, editItem, confirmDialog } from '../ui/forms.js';
import { NEW_ITEM } from '../ui/schemas.js';
import { travelers, findCity, findCityByName, findPlace, cityName, activitiesOn, lodgingNights } from '../model/trip.js';
import { showSuggestions } from '../pages/itinerary.js';
import { SETTINGS_TEXT_FIELDS, FOREIGN_CURRENCIES } from '../pages/settings.js';
import { save } from '../state/persistence.js';
import { signOutSupabase } from '../state/supabase.js';
import { reorderActivities, startAfter, activityFromPlace } from './itinerary.js';
import { exportCSV, exportXLSX, exportBackup, loadSeed } from './data-io.js';

/* ---------------- helpers ---------------- */

/** Despesa nova vinculada a outro item (`src` evita lançar duas vezes). */
const linkedExpense = ({ name, cat, city, date, est, cur, base, status, url, notes, src }) => ({
  id: uid('e'), name, cat, city, date, due: '', est, paid: null, cur, rate: null, base, status, pay: '', url, notes, src,
});

/** Categoria de despesa correspondente à categoria da atividade. */
function expenseCategoryFor(activityCategory) {
  if (activityCategory === 'Alimentação') return 'Alimentação';
  if (activityCategory === 'Transporte') return 'Transporte público';
  if (activityCategory === 'Experiência' || activityCategory === 'Passeio') return 'Passeios e experiências';
  return 'Ingressos e atrações';
}

/** Abre o formulário de lugar já com tipo/cidade preenchidos. */
function newPlace(defaults, message, title) {
  openForm('places', Object.assign(NEW_ITEM.places(), defaults), item => addItem('places', item, message), title);
}

/* ---------------- despesas ---------------- */

const expenseActions = {
  'new-exp': () => editItem('expenses', null, 'Nova despesa'),
  'edit-exp': el => editItem('expenses', el.dataset.id, 'Editar despesa'),
  'dup-exp': el => mutate('expenses', () => {
    const original = findItem('expenses', el.dataset.id);
    const copy = clone(original);
    copy.id = uid('e');
    copy.name += ' (cópia)';
    copy.src = '';
    trip.expenses.splice(trip.expenses.indexOf(original) + 1, 0, copy);
  }, 'Despesa duplicada.'),
  'del-exp': el => removeItem('expenses', el.dataset.id, 'Despesa excluída.'),
  'clear-f': () => {
    Object.keys(ui.expenseFilter).forEach(k => (ui.expenseFilter[k] = ''));
    render();
  },
};

/* ---------------- roteiro ---------------- */

const itineraryActions = {
  'new-act': () => editItem('activities', null, 'Nova atividade'),
  'edit-act': el => editItem('activities', el.dataset.id, 'Editar atividade'),
  'dup-act': el => mutate('activities', () => {
    const copy = clone(findItem('activities', el.dataset.id));
    copy.id = uid('a');
    copy.start = endTime(copy.start, copy.dur);
    trip.activities.push(copy);
  }, 'Atividade duplicada.'),
  'del-act': el => removeItem('activities', el.dataset.id, 'Atividade removida.'),

  // Sobe/desce uma posição no dia e recalcula os horários.
  'mv': el => {
    const ids = activitiesOn(ui.day).map(a => a.id);
    const from = ids.indexOf(el.dataset.id);
    const to = from + +el.dataset.dir;
    if (to < 0 || to >= ids.length) return;
    [ids[from], ids[to]] = [ids[to], ids[from]];
    reorderActivities(ids, 'Ordem alterada e horários recalculados.');
  },
  'recalc': () => reorderActivities(activitiesOn(ui.day).map(a => a.id), 'Horários recalculados com os deslocamentos.'),
  'suggest': () => showSuggestions(),

  // Adiciona uma sugestão logo depois da última atividade do dia.
  'addsug': el => {
    const place = findPlace(el.dataset.id);
    const day = activitiesOn(ui.day);
    const last = day[day.length - 1];
    const act = activityFromPlace(place, ui.day);
    if (last) act.start = startAfter(last, act);
    addItem('activities', act, `${place.name} adicionado às ${act.start}.`);
  },

  'act2exp': el => {
    const a = findItem('activities', el.dataset.id);
    addItem('expenses', linkedExpense({
      name: a.name,
      cat: expenseCategoryFor(a.cat),
      city: a.city === 'br' ? '' : a.city,
      date: a.date,
      est: +a.cost || 0,
      cur: a.cur,
      base: 'pessoa',
      status: 'planejado',
      url: a.url,
      notes: 'Lançado a partir do roteiro.',
      src: 'act:' + a.id,
    }), 'Custo lançado na planilha.');
  },

  // Abre o formulário de atividade a partir de um lugar (gastronomia/passeios).
  'toact': el => {
    const place = findPlace(el.dataset.id);
    const city = findCity(place.city);
    const isAttraction = place.type === 'atracao';
    const draft = Object.assign(NEW_ITEM.activities(), {
      id: '',
      name: place.name,
      date: city ? city.arrive : trip.settings.start,
      city: place.city,
      place: place.id,
      cat: isAttraction ? 'Atração' : 'Alimentação',
      cost: +place.cost || 0,
      cur: place.cur,
      url: place.url,
      dur: isAttraction ? 90 : 60,
    });
    openForm('activities', draft, item => {
      item.id = uid('a');
      addItem('activities', item, 'Adicionado ao roteiro.');
    }, 'Adicionar ao roteiro');
  },

  'rv': el => {
    ui.itineraryView = el.dataset.v;
    render();
  },
  'day': el => {
    ui.day = el.dataset.d;
    render();
  },
  'goday': (el, ev) => {
    ev.preventDefault();
    ui.day = el.dataset.d;
    ui.itineraryView = 'agenda';
    goTo('roteiro');
    render();
    scrollTo(0, 0);
  },
};

/* ---------------- mapa ---------------- */

const mapActions = {
  'mapmode': el => {
    ui.map = el.dataset.v;
    ui.mapDay = '';
    ui.mapFilter = {};
    goTo('mapa');
    render();
  },
};

/* ---------------- transportes ---------------- */

const transportActions = {
  'new-leg': () => editItem('legs', null, 'Novo trecho'),
  'edit-leg': el => editItem('legs', el.dataset.id, 'Editar trecho'),
  'del-leg': el => removeItem('legs', el.dataset.id, 'Trecho excluído.'),

  // Marca esta opção como escolhida e desmarca as alternativas do mesmo trecho.
  'choose-leg': el => {
    const leg = findItem('legs', el.dataset.id);
    mutate('legs', () => trip.legs.forEach(x => {
      if (x.from === leg.from && x.to === leg.to) x.chosen = x.id === leg.id;
    }), `Escolhido: ${leg.mode}. Atualize a despesa na planilha se necessário.`);
  },

  'leg2exp': el => {
    const leg = findItem('legs', el.dataset.id);
    const city = findCityByName(leg.to) || findCityByName(leg.from);
    addItem('expenses', linkedExpense({
      name: `${leg.mode} ${leg.from} → ${leg.to}`,
      cat: leg.cur === 'BRL' && leg.mode === 'avião' ? 'Passagens aéreas internacionais' : 'Transporte entre cidades',
      city: city ? city.id : '',
      date: leg.date,
      est: (+leg.pricePP || 0) + (+leg.extras || 0) / travelers(),
      cur: leg.cur,
      base: 'pessoa',
      status: leg.status,
      url: leg.url,
      notes: 'Lançado a partir de Transportes.',
      src: 'leg:' + leg.id,
    }), 'Trecho lançado na planilha.');
  },
};

/* ---------------- lugares (hospedagem, gastronomia, atrações) ---------------- */

const placeActions = {
  'new-hotel': el => newPlace({ type: 'hospedagem', city: el.dataset.city || trip.cities[0]?.id }, 'Hospedagem adicionada.', 'Nova hospedagem'),
  'new-food': () => newPlace({ type: 'restaurante', city: ui.foodFilter.city || trip.cities[0]?.id }, 'Lugar adicionado.', 'Novo lugar para comer'),
  'new-attr': () => newPlace({ type: 'atracao' }, 'Atração adicionada.', 'Nova atração'),
  'edit-place': el => editItem('places', el.dataset.id, 'Editar local'),
  'del-place': el => removeItem('places', el.dataset.id, 'Local excluído.'),

  'hotel2exp': el => {
    const lodging = findPlace(el.dataset.id);
    const nights = lodgingNights(lodging);
    addItem('expenses', linkedExpense({
      name: `Hospedagem ${cityName(lodging.city)} (${nights} noites)`,
      cat: 'Hospedagem',
      city: lodging.city,
      date: lodging.checkin,
      est: (+lodging.nightly || 0) * nights,
      cur: lodging.cur,
      base: 'casal',
      status: lodging.status,
      url: lodging.url,
      notes: lodging.name,
      src: 'place:' + lodging.id,
    }), 'Hospedagem lançada na planilha.');
  },
};

/* ---------------- dicas, checklist, links, cidades ---------------- */

const listActions = {
  'new-tip': () => editItem('tips', null, 'Nova dica'),
  'edit-tip': el => editItem('tips', el.dataset.id, 'Editar dica'),
  'del-tip': el => removeItem('tips', el.dataset.id, 'Dica excluída.'),

  'new-chk': () => editItem('checklist', null, 'Novo item'),
  'edit-chk': el => editItem('checklist', el.dataset.id, 'Editar item'),
  'chk': el => {
    const item = findItem('checklist', el.dataset.id);
    mutate('checklist', () => { item.done = el.checked; });
  },

  'new-link': () => editItem('links', null, 'Novo link ou reserva'),
  'edit-link': el => editItem('links', el.dataset.id, 'Editar'),
  'del-link': el => removeItem('links', el.dataset.id, 'Excluído.'),
  'copy': el => {
    navigator.clipboard?.writeText(el.dataset.t).then(() => toast('Copiado.'), () => toast('Não foi possível copiar.'));
  },

  'new-city': () => editItem('cities', null, 'Nova cidade'),
  'edit-city': el => editItem('cities', el.dataset.id, 'Editar cidade'),
  'del-city': el => confirmDialog('Excluir esta cidade? Atividades e despesas ligadas a ela ficam sem cidade.', 'Excluir',
    () => removeItem('cities', el.dataset.id, 'Cidade excluída.')),
};

/* ---------------- dados ---------------- */

const dataActions = {
  'csv': () => exportCSV(),
  'xlsx': () => exportXLSX(),
  'backup': () => exportBackup(),
  'restore': () => $('#fileIn').click(),
  'reseed': () => confirmDialog('Substituir todos os dados pelo planejamento inicial? Faça um backup antes.', 'Substituir', loadSeed),
  'reseed-now': () => loadSeed(),
  'signout': () => signOutSupabase(),
};

export const ACTIONS = {
  ...expenseActions,
  ...itineraryActions,
  ...mapActions,
  ...transportActions,
  ...placeActions,
  ...listActions,
  ...dataActions,
};

/** Salva o formulário de configurações da viagem. */
export function saveSettingsForm(form) {
  const fd = new FormData(form);
  const oldStart = trip.settings.start;
  const nextStart = fd.get('start') || oldStart;
  const shift = oldStart && nextStart && oldStart !== nextStart ? diffDays(oldStart, nextStart) : 0;
  const datedSections = {
    cities: ['arrive', 'depart'], activities: ['date'], legs: ['date'],
    expenses: ['date', 'due'], places: ['checkin', 'checkout'],
    checklist: ['due'], links: ['date'],
  };
  mutate('settings', () => {
    const s = trip.settings;
    SETTINGS_TEXT_FIELDS.forEach(k => (s[k] = fd.get(k) || ''));
    s.start = nextStart;
    if (shift) {
      s.end = addDays(s.end, shift);
      Object.entries(datedSections).forEach(([section, fields]) => {
        trip[section].forEach(item => fields.forEach(field => {
          if (item[field]) item[field] = addDays(item[field], shift);
        }));
        save(section);
      });
    }
    s.travelers = Math.max(1, Math.round(parseNumber(fd.get('travelers')) || 2));
    s.budget = parseNumber(fd.get('budget')) || 0;
    s.saved = parseNumber(fd.get('saved')) || 0;
    s.flexible = fd.has('flexible');
    s.rates = s.rates || { BRL: 1 };
    FOREIGN_CURRENCIES.forEach(c => {
      const rate = parseNumber(fd.get('rate_' + c));
      if (rate) s.rates[c] = rate;
    });
  }, shift ? '' : 'Configurações salvas.');
  if (shift) toast('Datas e itens da viagem ajustados.');
}

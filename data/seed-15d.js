/*
 * Planejamento demonstrativo de 15 dias (nov/2026).
 * Preços e horários são estimativas editáveis, não reservas ou cotações.
 * Os lugares sem coordenadas usam busca externa no mapa para evitar pontos inventados.
 */
import { PLACE_LIBRARY } from './seed-library.js';

const START = '2027-03-26';
const dateOn = day => {
  const date = new Date(`${START}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + day - 1);
  return date.toISOString().slice(0, 10);
};
let seq = 0;
const id = prefix => `${prefix}-15d-${++seq}`;

const cities = [
  { id: 'mad', name: 'Madrid', country: 'Espanha', arrive: dateOn(1), depart: dateOn(3), lat: 40.4168, lon: -3.7038, color: '#0a5cff', cur: 'EUR' },
  { id: 'bcn', name: 'Barcelona', country: 'Espanha', arrive: dateOn(3), depart: dateOn(5), lat: 41.3874, lon: 2.1686, color: '#ffb400', cur: 'EUR' },
  { id: 'par', name: 'Paris', country: 'França', arrive: dateOn(5), depart: dateOn(9), lat: 48.8566, lon: 2.3522, color: '#7b3fe4', cur: 'EUR' },
  { id: 'rom', name: 'Roma', country: 'Itália', arrive: dateOn(9), depart: dateOn(14), lat: 41.9028, lon: 12.4964, color: '#00a05a', cur: 'EUR' },
  { id: 'mad2', name: 'Madrid (retorno)', country: 'Espanha', arrive: dateOn(14), depart: dateOn(15), lat: 40.4168, lon: -3.7038, color: '#0a5cff', cur: 'EUR' },
];

const places = PLACE_LIBRARY
  .filter(p => ['mad', 'bcn', 'par', 'rom'].includes(p.city))
  .map(p => ({ ...p }));
const place = (pid, type, city, name, extra = {}) => ({
  id: pid, type, city, name, addr: '', lat: null, lon: null, price: '', cost: 0,
  cur: 'EUR', dish: '', cuisine: '', hours: '', closed: [], book: false,
  indoor: false, tags: '', rating: '', src: 'Estimativa de planejamento; confirme no site oficial',
  url: '', desc: '', nightly: null, checkin: '', checkout: '', status: 'planejado',
  ...extra,
});

// Madrid no início e no fim são estadias distintas, embora compartilhem a cidade.
const madridAirport = places.find(p => p.id === 'mad-ap');
places.push(
  place('puerta-sol', 'atracao', 'mad', 'Puerta del Sol', { addr: 'Puerta del Sol, Madrid' }),
  place('gran-via', 'atracao', 'mad', 'Gran Vía', { addr: 'Gran Vía, Madrid' }),
  place('palacio-cristal', 'atracao', 'mad', 'Palácio de Cristal', { addr: 'Palacio de Cristal, Parque del Retiro', desc: 'Disponibilidade e acesso precisam ser confirmados.' }),
  place('almudena', 'atracao', 'mad', 'Catedral de la Almudena', { addr: 'Catedral de la Almudena, Madrid' }),
  place('oriente', 'atracao', 'mad', 'Plaza de Oriente', { addr: 'Plaza de Oriente, Madrid' }),
  place('la-latina', 'restaurante', 'mad', 'La Latina — opções de tapas', { addr: 'La Latina, Madrid', tags: 'jantar típico, almoço barato' }),
  place('ciutadella', 'atracao', 'bcn', 'Parc de la Ciutadella', { addr: 'Parc de la Ciutadella, Barcelona' }),
  place('montjuic', 'atracao', 'bcn', 'Montjuïc', { addr: 'Montjuïc, Barcelona' }),
  place('champs-elysees', 'atracao', 'par', 'Champs-Élysées', { addr: 'Avenue des Champs-Élysées, Paris' }),
  place('concorde', 'atracao', 'par', 'Place de la Concorde', { addr: 'Place de la Concorde, Paris' }),
  place('tuileries', 'atracao', 'par', 'Jardim das Tulherias', { addr: 'Jardin des Tuileries, Paris' }),
  place('champ-mars', 'atracao', 'par', 'Champ de Mars - area externa da Torre Eiffel', { addr: 'Champ de Mars, Paris', desc: 'Passeio externo; nao inclui ingresso para subir na Torre Eiffel.' }),
  place('arc-triomphe', 'atracao', 'par', 'Arco do Triunfo', { addr: 'Arc de Triomphe, Paris', desc: 'Ingresso e horário devem ser confirmados.' }),
  place('seine', 'atracao', 'par', 'Margem do Rio Sena', { addr: 'Berges de Seine, Paris' }),
  place('vatican-castle', 'atracao', 'rom', 'Castel Sant’Angelo', { addr: 'Castel Sant’Angelo, Roma' }),
  place('par-nord', 'estacao', 'par', 'Gare du Nord, Paris', { addr: 'Gare du Nord, Paris', desc: 'Estação do Eurostar para Bruxelles-Midi; confirme o terminal no bilhete.' }),
  place('tiber-bridge', 'atracao', 'rom', 'Ponte Sant’Angelo e Rio Tibre', { addr: 'Ponte Sant’Angelo, Roma' }),
  place('campidoglio', 'atracao', 'rom', 'Campidoglio', { addr: 'Piazza del Campidoglio, Roma' }),
  place('spanish-steps', 'atracao', 'rom', 'Piazza di Spagna', { addr: 'Piazza di Spagna, Roma' }),
  place('corso', 'atracao', 'rom', 'Via del Corso', { addr: 'Via del Corso, Roma' }),
  place('popolo', 'atracao', 'rom', 'Piazza del Popolo', { addr: 'Piazza del Popolo, Roma' }),
  place('villa-borghese', 'atracao', 'rom', 'Villa Borghese', { addr: 'Villa Borghese, Roma' }),
  place('galleria-borghese', 'atracao', 'rom', 'Galleria Borghese', { addr: 'Galleria Borghese, Roma', cost: 20, book: true, indoor: true, desc: 'Custo estimado; reserva e disponibilidade devem ser confirmadas.' }),
  place('h-mad-final', 'hospedagem', 'mad2', 'Hospedagem em Madrid — última noite (a definir)', { addr: 'Madrid, Espanha', nightly: 130, checkin: dateOn(14), checkout: dateOn(15), desc: 'Estimativa para uma noite. Escolher localização com acesso simples ao aeroporto.' }),
  place('mad2-airport', 'aeroporto', 'mad2', 'Aeroporto Adolfo Suárez Madrid-Barajas (MAD)', { addr: 'Madrid, Espanha', lat: madridAirport?.lat ?? null, lon: madridAirport?.lon ?? null, desc: 'Confirmar terminal e transporte conforme o voo.' }),
  place('bxl-grand-place', 'atracao', 'par', 'Bruxelas — Grand-Place', { country: 'Bélgica', dayTripCity: 'Bruxelas', addr: 'Grand-Place, Bruxelles', desc: 'Bate-volta de Paris. Endereço para abrir no Google Maps; confirmar horários e custos localmente.' }),
  place('bxl-manneken', 'atracao', 'par', 'Bruxelas — Manneken Pis', { country: 'Bélgica', dayTripCity: 'Bruxelas', addr: 'Manneken Pis, Bruxelles', desc: 'Bate-volta; visita externa sugerida.' }),
  place('bxl-galeries', 'atracao', 'par', 'Bruxelas — Galeries Royales Saint-Hubert', { country: 'Bélgica', dayTripCity: 'Bruxelas', addr: 'Galeries Royales Saint-Hubert, Bruxelles', desc: 'Galerias cobertas, alternativa para chuva.' }),
  place('bxl-mont', 'atracao', 'par', 'Bruxelas — Mont des Arts', { country: 'Bélgica', dayTripCity: 'Bruxelas', addr: 'Mont des Arts, Bruxelles', desc: 'Passeio sujeito ao tempo disponível do bate-volta.' }),
  place('nap-centro', 'atracao', 'rom', 'Nápoles — centro histórico e Spaccanapoli', { country: 'Itália', dayTripCity: 'Nápoles', addr: 'Centro Storico, Napoli', desc: 'Bate-volta de Roma; rota e distâncias devem ser conferidas no mapa.' }),
  place('nap-san-gregorio', 'atracao', 'rom', 'Nápoles — Via San Gregorio Armeno', { country: 'Itália', dayTripCity: 'Nápoles', addr: 'Via San Gregorio Armeno, Napoli', desc: 'Confirmar estabelecimentos abertos no dia.' }),
  place('nap-lungomare', 'atracao', 'rom', 'Nápoles — Lungomare', { country: 'Itália', dayTripCity: 'Nápoles', addr: 'Lungomare, Napoli', desc: 'Opcional conforme clima e tempo disponível.' }),
);

const stay = (pid, city, name, checkin, checkout, nightly, desc) => {
  const existing = places.find(p => p.id === pid);
  if (existing) Object.assign(existing, { city, name, checkin, checkout, nightly, status: 'planejado', desc });
};
stay('h-mad', 'mad', 'Hospedagem em Madrid — início (a definir)', dateOn(1), dateOn(3), 130, 'Estimativa para duas noites; acomodação ainda não reservada.');
stay('h-bcn', 'bcn', 'Hospedagem em Barcelona (a definir)', dateOn(3), dateOn(5), 150, 'Estimativa para duas noites; acomodação ainda não reservada.');
stay('h-par', 'par', 'Hospedagem em Paris (a definir)', dateOn(5), dateOn(9), 180, 'Estimativa para quatro noites; acomodação ainda não reservada.');
stay('h-rom', 'rom', 'Hospedagem em Roma (a definir)', dateOn(9), dateOn(14), 150, 'Estimativa para cinco noites; acomodação ainda não reservada.');

const A = (day, start, dur, name, cat, city, pid = '', cost = 0, o = {}) => {
  const p = places.find(x => x.id === pid);
  return {
    id: id('a'), date: dateOn(day), start, dur, name, cat, city, place: pid,
    addr: o.addr || p?.addr || '', cost, cur: 'EUR', mode: '', status: 'planejado',
    url: o.url || p?.url || '', rain: '', notes: '', ...o,
  };
};

const activities = [
  // Dia 1 — chegada a Madrid
  A(1,'08:30',90,'Chegada ao Aeroporto Madrid-Barajas, imigração e bagagem','Transporte','mad','mad-ap',0,{notes:'Horário apenas ilustrativo; ajustar ao voo real.'}),
  A(1,'10:00',60,'Traslado até a hospedagem e guarda de bagagem','Transporte','mad','h-mad',5,{notes:'Metrô, trem, ônibus e táxi são alternativas. Tempo e tarifa dependem do endereço.'}),
  A(1,'11:30',90,'Descanso e check-in quando disponível','Descanso','mad','h-mad'),
  A(1,'13:15',60,'Almoço ou lanche econômico','Alimentação','mad','sfernando',12,{notes:'Estimativa por pessoa; confirmar horário de funcionamento.'}),
  A(1,'15:00',60,'Puerta del Sol','Passeio','mad','puerta-sol'),
  A(1,'16:15',60,'Plaza Mayor','Passeio','mad','pmayor',0),
  A(1,'17:30',45,'Mercado de San Miguel — visita opcional','Alimentação','mad','smiguel',15,{notes:'Estimativa de consumo; local turístico, preços variam.'}),
  A(1,'19:00',75,'Caminhada pela Gran Vía','Passeio','mad','gran-via'),
  A(1,'20:30',90,'Jantar econômico com gastronomia espanhola','Alimentação','mad','campana',12,{notes:'Estimativa por pessoa; confirmar funcionamento.'}),

  // Dia 2 — Madrid
  A(2,'08:30',45,'Café da manhã','Alimentação','mad','gines',6),
  A(2,'09:45',90,'Parque do Retiro','Passeio','mad','retiro'),
  A(2,'11:15',45,'Palácio de Cristal — consultar disponibilidade','Atração','mad','palacio-cristal',0,{rain:'Museu do Prado ou Reina Sofía (verificar ingressos e abertura).'}),
  A(2,'12:15',150,'Museu do Prado — opcional, ingresso a confirmar','Museu','mad','prado',15,{notes:'Estimativa. Consultar ingressos, horários e dias gratuitos no site oficial.',rain:'Museo Reina Sofía, sujeito a abertura.'}),
  A(2,'15:15',60,'Almoço econômico','Alimentação','mad','sfernando',12),
  A(2,'17:00',90,'Palácio Real de Madrid — ingresso a confirmar','Atração','mad','palacio',14,{rain:'Coberto; verificar fechamento para eventos oficiais.'}),
  A(2,'18:45',45,'Catedral de la Almudena','Atração','mad','almudena',0,{notes:'Verificar condições de acesso e celebrações.'}),
  A(2,'19:30',30,'Plaza de Oriente','Passeio','mad','oriente'),
  A(2,'20:30',90,'La Latina e jantar de tapas','Alimentação','mad','la-latina',16,{notes:'Sugestão de bairro; preço estimado por pessoa.'}),

  // Dia 3 — Madrid para Barcelona
  A(3,'07:30',45,'Check-out e deslocamento até Atocha','Transporte','mad','atocha',3),
  A(3,'09:00',180,'Trem de alta velocidade Madrid → Barcelona','Transporte','bcn','sants',0,{notes:'Horário e duração ilustrativos; consultar Renfe, Ouigo e Iryo. Incluir antecedência e acesso à estação.'}),
  A(3,'12:30',60,'Chegada, traslado e guarda de bagagem','Transporte','bcn','h-bcn',3),
  A(3,'14:00',60,'Almoço perto da hospedagem','Alimentação','bcn','',12,{addr:'Eixample, Barcelona',notes:'Escolher local aberto no domingo e confirmar preços.'}),
  A(3,'15:30',105,'Sagrada Família — ingresso com horário a confirmar','Atração','bcn','sagrada',26,{rain:'Visita interna; confirmar horário no site oficial.'}),
  A(3,'17:45',75,'Passeig de Gràcia','Passeio','bcn','pgracia'),
  A(3,'19:00',45,'Fachadas da Casa Batlló e Casa Milà','Passeio','bcn','pgracia',0,{notes:'Contemplação externa; ingressos internos não incluídos.'}),
  A(3,'20:30',90,'Jantar com gastronomia catalã','Alimentação','bcn','',20,{addr:'Eixample, Barcelona',notes:'Sugestão de região; escolher estabelecimento e confirmar preço.'}),

  // Dia 4 — Barcelona
  A(4,'08:30',45,'Café da manhã','Alimentação','bcn','viader',6),
  A(4,'09:30',105,'Bairro Gótico e Catedral de Barcelona','Passeio','bcn','gotic',0,{notes:'Confirmar acesso à catedral.'}),
  A(4,'11:30',75,'Caminhada pelo El Born','Passeio','bcn','gotic'),
  A(4,'13:00',60,'Almoço econômico','Alimentação','bcn','scaterina',12),
  A(4,'14:30',75,'Parc de la Ciutadella','Passeio','bcn','ciutadella',0,{rain:'Museu Picasso — verificar ingresso e disponibilidade.'}),
  A(4,'16:00',90,'Passeio pela Barceloneta','Passeio','bcn','barceloneta',0,{rain:'Museu ou café em área coberta.'}),
  A(4,'18:00',120,'Montjuïc — alternativa opcional','Passeio','bcn','montjuic',0,{notes:'Opcional; deslocamento pode exigir mais tempo. Escolher entre Montjuïc e Barceloneta.'}),
  A(4,'20:30',90,'Jantar e preparação da bagagem','Alimentação','bcn','',18,{addr:'Barcelona',notes:'Confirmar o horário do voo do dia seguinte.'}),

  // Dia 5 — Barcelona para Paris
  A(5,'06:30',60,'Check-out e traslado ao aeroporto BCN','Transporte','bcn','bcn-ap',7,{notes:'Estimativa; incluir margem de segurança e regras da companhia.'}),
  A(5,'09:00',120,'Voo Barcelona → Paris','Transporte','par','cdg',0,{notes:'Horário, aeroporto e duração não confirmados. Comparar custo porta a porta de CDG e ORY antes da compra.'}),
  A(5,'12:00',90,'Desembarque e traslado até a hospedagem','Transporte','par','h-par',12,{notes:'O tempo e o preço dependem do aeroporto de chegada e do endereço.'}),
  A(5,'14:00',60,'Check-in ou guarda de bagagem','Hospedagem','par','h-par'),
  A(5,'16:00',60,'Trocadéro','Passeio','par','trocadero',0,{rain:'Museu do Quai Branly (consultar ingresso).'}),
  A(5,'17:15',75,'Torre Eiffel e Champ de Mars — área externa','Passeio','par','champ-mars',0,{rain:'Museu ou atração coberta próxima.'}),
  A(5,'19:00',60,'Caminhada pela margem do Sena','Passeio','par','seine'),
  A(5,'20:30',90,'Jantar econômico em padaria ou bistrô','Alimentação','par','painidees',12,{notes:'Preço e horário estimados; confirmar no dia.'}),

  // Dia 6 — Paris
  A(6,'08:00',45,'Café da manhã em padaria','Alimentação','par','painidees',6),
  A(6,'09:30',210,'Museu do Louvre — reservar horário','Museu','par','louvre',22,{rain:'Atração coberta. Horário e ingresso precisam ser confirmados no site oficial.'}),
  A(6,'13:30',60,'Almoço econômico','Alimentação','par','fallafel',12),
  A(6,'14:45',60,'Jardim das Tulherias','Passeio','par','tuileries'),
  A(6,'16:00',30,'Place de la Concorde','Passeio','par','concorde'),
  A(6,'16:45',90,'Champs-Élysées','Passeio','par','champs-elysees'),
  A(6,'18:30',75,'Arco do Triunfo — ingresso opcional','Atração','par','arc-triomphe',0,{rain:'Visita interna; confirmar tarifa e horário.'}),
  A(6,'20:15',90,'Jantar econômico','Alimentação','par','chartier',20),

  // Dia 7 — bate-volta a Bruxelas, sem hospedagem adicional
  A(7,'06:30',45,'Deslocamento até a Gare du Nord','Transporte','par','par-nord',4,{notes:'Estimativa; confirme estação, horário e antecedência no bilhete.'}),
  A(7,'07:30',100,'Trem Paris → Bruxelas','Transporte','par','bxl-grand-place',0,{addr:'Paris Gare du Nord → Bruxelles-Midi',notes:'Horário ilustrativo. Consultar Eurostar; reservar ida e volta.'}),
  A(7,'09:30',75,'Grand-Place','Passeio','par','bxl-grand-place'),
  A(7,'10:45',30,'Manneken Pis','Passeio','par','bxl-manneken'),
  A(7,'11:30',60,'Galeries Royales Saint-Hubert','Passeio','par','bxl-galeries',0,{rain:'Galerias cobertas.'}),
  A(7,'12:45',60,'Almoço com gastronomia belga','Alimentação','par','',18,{addr:'Centro de Bruxelas',notes:'Waffle e chocolate são opcionais; valores não confirmados.'}),
  A(7,'14:00',75,'Mont des Arts e tempo livre','Passeio','par','bxl-mont'),
  A(7,'16:30',100,'Trem Bruxelas → Paris','Transporte','par','bxl-grand-place',0,{addr:'Bruxelles-Midi → Paris Gare du Nord',notes:'Horário ilustrativo; escolher retorno que permita margem para imprevistos.'}),
  A(7,'19:00',60,'Jantar simples e retorno à hospedagem','Alimentação','par','',15,{addr:'Paris',notes:'Bate-volta sujeito à disponibilidade e custo dos trens. Se inviável, permaneçam em Paris.'}),

  // Dia 8 — Paris
  A(8,'08:30',45,'Café da manhã','Alimentação','par','painidees',6),
  A(8,'10:00',120,'Montmartre e Basílica de Sacré-Cœur','Passeio','par','montmartre',0,{rain:'Alternativa coberta: Musée de Montmartre; verificar ingresso e horário.'}),
  A(8,'12:15',45,'Place du Tertre','Passeio','par','montmartre'),
  A(8,'13:30',60,'Almoço econômico','Alimentação','par','fallafel',12),
  A(8,'15:00',90,'Le Marais','Passeio','par','marais'),
  A(8,'16:45',45,'Place des Vosges','Passeio','par','marais'),
  A(8,'17:45',90,'Tempo livre, cafés e lojas','Descanso','par','enfants',0,{rain:'Marché des Enfants Rouges, sujeito ao horário de funcionamento.'}),
  A(8,'20:00',90,'Jantar e organização da bagagem','Alimentação','par','chartier',20,{notes:'Preparar o deslocamento do dia seguinte.'}),

  // Dia 9 — Paris para Roma
  A(9,'06:30',60,'Check-out e traslado ao aeroporto','Transporte','par','cdg',12,{notes:'Aeroporto depende do voo escolhido; considerar tempo total, não só o voo.'}),
  A(9,'09:00',135,'Voo Paris → Roma','Transporte','rom','fco',0,{notes:'Horário e aeroporto ilustrativos; comparar FCO e CIA e os custos de traslado.'}),
  A(9,'13:00',90,'Desembarque e deslocamento até a hospedagem','Transporte','rom','h-rom',14,{notes:'Estimativa de traslado; consultar operador e endereço.'}),
  A(9,'14:30',60,'Check-in ou guarda de bagagem','Hospedagem','rom','h-rom'),
  A(9,'16:00',45,'Fontana di Trevi','Passeio','rom','trevi'),
  A(9,'17:15',60,'Panteão — verificar ingresso e acesso','Atração','rom','pantheon',5),
  A(9,'18:30',45,'Piazza Navona','Passeio','rom','navona'),
  A(9,'20:00',90,'Jantar com gastronomia italiana','Alimentação','rom','roscioli',18,{notes:'Sugestão de região/estabelecimento; confirmar funcionamento.'}),

  // Dia 10 — Roma Antiga
  A(10,'08:00',210,'Coliseu, Fórum Romano e Monte Palatino — ingresso com horário','Atração','rom','coliseu',18,{rain:'Museus Capitolinos como alternativa coberta; confirmar ingressos.'}),
  A(10,'12:00',60,'Almoço econômico','Alimentação','rom','suppli',12),
  A(10,'13:30',60,'Campidoglio','Passeio','rom','campidoglio'),
  A(10,'14:30',120,'Tempo livre e descanso','Descanso','rom','h-rom'),
  A(10,'19:30',90,'Jantar: carbonara, amatriciana ou cacio e pepe','Alimentação','rom','suppli',20,{notes:'Estimativa por pessoa; verificar cardápio e preço no local.'}),

  // Dia 11 — Vaticano e Trastevere
  A(11,'08:00',210,'Museus Vaticanos e Capela Sistina — reservar','Museu','rom','vaticano',25,{rain:'Atração coberta. Conferir calendário, ingresso e código de vestimenta no site oficial.'}),
  A(11,'11:45',90,'Basílica de São Pedro','Atração','rom','spedro',0,{notes:'Acesso sujeito a filas, celebrações e regras de vestimenta.'}),
  A(11,'13:30',60,'Almoço','Alimentação','rom','pizzarium',12),
  A(11,'14:45',75,'Castel Sant’Angelo','Atração','rom','vatican-castle',0,{rain:'Museu coberto; consultar ingresso e horário.'}),
  A(11,'16:15',45,'Ponte Sant’Angelo e margem do Tibre','Passeio','rom','tiber-bridge'),
  A(11,'18:00',90,'Passeio por Trastevere','Passeio','rom','trastevere'),
  A(11,'20:00',90,'Jantar em Trastevere','Alimentação','rom','suppli',20,{notes:'Escolher restaurante e confirmar preço.'}),

  // Dia 12 — bate-volta a Nápoles, sem hospedagem adicional
  A(12,'06:30',45,'Deslocamento até Roma Termini','Transporte','rom','termini',3),
  A(12,'07:30',75,'Trem Roma → Nápoles','Transporte','rom','nap-centro',0,{addr:'Roma Termini → Napoli Centrale',notes:'Horário ilustrativo; comparar operadoras e comprar ida e volta.'}),
  A(12,'09:00',90,'Centro histórico e Spaccanapoli','Passeio','rom','nap-centro'),
  A(12,'10:45',60,'Via San Gregorio Armeno','Passeio','rom','nap-san-gregorio'),
  A(12,'12:00',75,'Almoço: pizza napolitana','Alimentação','rom','',15,{addr:'Centro Storico, Napoli',notes:'Sugestão gastronômica; restaurante e preço a confirmar.'}),
  A(12,'13:30',90,'Lungomare — opcional se houver tempo e clima favorável','Passeio','rom','nap-lungomare',0,{rain:'Permanecer no centro histórico e visitar um museu, após confirmar abertura.'}),
  A(12,'16:30',75,'Trem Nápoles → Roma','Transporte','rom','nap-centro',0,{addr:'Napoli Centrale → Roma Termini',notes:'Horário ilustrativo; escolher retorno com margem. Não inclui Pompeia nem Costa Amalfitana.'}),
  A(12,'18:30',60,'Jantar leve e retorno à hospedagem','Alimentação','rom','roscioli',10,{notes:'Bate-volta condicionado a horários, preço e tempo útil.'}),

  // Dia 13 — Roma
  A(13,'08:30',60,'Piazza di Spagna','Passeio','rom','spanish-steps'),
  A(13,'09:45',60,'Caminhada pela Via del Corso','Passeio','rom','corso'),
  A(13,'11:00',45,'Piazza del Popolo','Passeio','rom','popolo'),
  A(13,'12:30',60,'Almoço econômico','Alimentação','rom','testaccio',12),
  A(13,'14:00',120,'Villa Borghese','Passeio','rom','villa-borghese',0,{rain:'Galleria Borghese — reservar e confirmar ingresso/horário.'}),
  A(13,'16:15',90,'Galleria Borghese — visita opcional, reservar','Museu','rom','galleria-borghese',20,{rain:'Atração coberta; confirmar ingresso, horário e política de reserva.'}),
  A(13,'18:00',60,'Tempo livre: compras ou descanso','Descanso','rom','h-rom'),
  A(13,'19:30',90,'Jantar especial ou econômico','Alimentação','rom','',22,{addr:'Roma',notes:'Ajustar ao orçamento do casal.'}),

  // Dia 14 — retorno a Madrid e última noite
  A(14,'07:00',60,'Check-out e traslado ao aeroporto','Transporte','rom','fco',14,{notes:'Usar o aeroporto indicado na passagem e manter margem para imprevistos.'}),
  A(14,'10:00',150,'Voo Roma → Madrid','Transporte','mad2','mad2-airport',0,{notes:'Horário ilustrativo. A última noite em Madrid evita conexão no mesmo dia do voo internacional.'}),
  A(14,'13:00',90,'Traslado e check-in em Madrid','Transporte','mad2','h-mad-final',8),
  A(14,'15:00',120,'Descanso e conferência de documentos','Descanso','mad2','h-mad-final'),
  A(14,'18:00',90,'Gran Vía ou centro histórico — opcional','Passeio','mad2','',0,{addr:'Gran Vía, Madrid'}),
  A(14,'20:00',90,'Jantar de despedida','Alimentação','mad2','',25,{addr:'Madrid',notes:'Planejar retorno cedo para a hospedagem.'}),

  // Dia 15 — Madrid para São Paulo
  A(15,'05:30',45,'Check-out e saída da hospedagem','Transporte','mad2','h-mad-final',0,{notes:'Horário a ajustar ao voo e ao terminal.'}),
  A(15,'06:15',60,'Traslado até Madrid-Barajas','Transporte','mad2','mad2-airport',8,{notes:'Metrô, trem, ônibus ou táxi; confirmar operação e tempo no dia.'}),
  A(15,'07:15',180,'Check-in, despacho de bagagem e procedimentos internacionais','Transporte','mad2','mad2-airport',0,{notes:'Margem ilustrativa; seguir orientação da companhia aérea.'}),
  A(15,'10:15',660,'Voo Madrid → São Paulo','Transporte','mad2','mad2-airport',0,{notes:'Horário e duração ilustrativos. Não programar atrações neste dia.'}),
];

const L = (lid, from, to, day, time, mode, o = {}) => ({
  id: lid, from, to, date: day ? dateOn(day) : '', time, mode, op: '', board: '', alight: '',
  dur: 0, access: 0, advance: 0, pricePP: 0, cur: 'EUR', bag: '', extras: 0,
  conns: 0, url: '', status: 'cotado', chosen: false, notes: 'Estimativa de planejamento; confirmar antes da compra.', ...o,
});
const legs = [
  L('outbound', 'São Paulo (GRU)', 'Madrid', 1, '18:00', 'avião', { date: '2027-03-25', op: 'A definir', board: 'GRU', alight: 'MAD', dur: 600, access: 60, advance: 180, pricePP: 2900, cur: 'BRL', bag: 'Confirmar franquia', url: 'https://www.google.com/travel/flights', chosen: true, notes: 'Partida na véspera para chegada no Dia 1; tarifa e horários não confirmados.' }),
  L('mad-bcn', 'Madrid', 'Barcelona', 3, '09:00', 'trem', { op: 'Renfe / Ouigo / Iryo', board: 'Madrid Atocha', alight: 'Barcelona Sants', dur: 180, access: 45, advance: 30, pricePP: 35, url: 'https://www.renfe.com', chosen: true }),
  L('bcn-par', 'Barcelona', 'Paris', 5, '09:00', 'avião', { op: 'A definir', board: 'BCN', alight: 'CDG ou ORY', dur: 120, access: 60, advance: 120, pricePP: 70, extras: 60, bag: 'Confirmar bagagem e taxas', url: 'https://www.google.com/travel/flights', notes: 'Comparar custo porta a porta de CDG e ORY; horários e tarifa são estimativas.' }),
  L('par-bxl-out', 'Paris', 'Bruxelas', 7, '07:30', 'trem', { op: 'Eurostar', board: 'Paris Gare du Nord', alight: 'Bruxelles-Midi', dur: 100, access: 30, advance: 30, pricePP: 45, url: 'https://www.eurostar.com', notes: 'Bate-volta; horário, preço e disponibilidade não confirmados.' }),
  L('bxl-par-back', 'Bruxelas', 'Paris', 7, '16:30', 'trem', { op: 'Eurostar', board: 'Bruxelles-Midi', alight: 'Paris Gare du Nord', dur: 100, access: 30, advance: 30, pricePP: 45, url: 'https://www.eurostar.com', notes: 'Retorno estimado; escolher após conferir tempo útil em Bruxelas.' }),
  L('par-rom', 'Paris', 'Roma', 9, '09:00', 'avião', { op: 'A definir', board: 'CDG ou ORY', alight: 'FCO ou CIA', dur: 135, access: 60, advance: 120, pricePP: 80, extras: 60, bag: 'Confirmar franquia', url: 'https://www.google.com/travel/flights', notes: 'Comparar aeroportos e custo total dos traslados.' }),
  L('rom-nap-out', 'Roma', 'Nápoles', 12, '07:30', 'trem', { op: 'Trenitalia / Italo', board: 'Roma Termini', alight: 'Napoli Centrale', dur: 75, access: 30, advance: 30, pricePP: 30, url: 'https://www.trenitalia.com', notes: 'Bate-volta; horários e tarifas não confirmados.' }),
  L('nap-rom-back', 'Nápoles', 'Roma', 12, '16:30', 'trem', { op: 'Trenitalia / Italo', board: 'Napoli Centrale', alight: 'Roma Termini', dur: 75, access: 30, advance: 30, pricePP: 30, url: 'https://www.trenitalia.com', notes: 'Retorno estimado; verificar disponibilidade e tempo útil.' }),
  L('rom-mad', 'Roma', 'Madrid', 14, '10:00', 'avião', { op: 'A definir', board: 'FCO ou CIA', alight: 'MAD', dur: 150, access: 60, advance: 120, pricePP: 85, extras: 60, bag: 'Confirmar franquia', url: 'https://www.google.com/travel/flights', chosen: true }),
  L('return', 'Madrid', 'São Paulo (GRU)', 15, '10:15', 'avião', { op: 'A definir', board: 'MAD', alight: 'GRU', dur: 660, access: 60, advance: 180, pricePP: 2900, cur: 'BRL', bag: 'Confirmar franquia', url: 'https://www.google.com/travel/flights', chosen: true, notes: 'Horário ilustrativo; confirmar voo e antecedência com a companhia.' }),
];

const E = (name, cat, city, est, cur, base, day, extra = {}) => ({
  id: id('e'), name, cat, city, date: dateOn(day), due: '', est, paid: null,
  cur, rate: null, base, status: 'cotado', pay: '', url: '', notes: 'Estimativa para planejamento; não é cotação confirmada.', src: '', ...extra,
});
const expenses = [
  E('Passagem internacional São Paulo ↔ Madrid', 'Passagens aéreas internacionais', '', 5800, 'BRL', 'pessoa', 1, { src: 'leg:outbound' }),
  E('Hospedagem Madrid — 2 noites', 'Hospedagem', 'mad', 260, 'EUR', 'casal', 1, { src: 'place:h-mad' }),
  E('Hospedagem Barcelona — 2 noites', 'Hospedagem', 'bcn', 300, 'EUR', 'casal', 3, { src: 'place:h-bcn' }),
  E('Hospedagem Paris — 4 noites', 'Hospedagem', 'par', 720, 'EUR', 'casal', 5, { src: 'place:h-par' }),
  E('Hospedagem Roma — 5 noites', 'Hospedagem', 'rom', 750, 'EUR', 'casal', 9, { src: 'place:h-rom' }),
  E('Hospedagem Madrid — última noite', 'Hospedagem', 'mad2', 130, 'EUR', 'casal', 14, { src: 'place:h-mad-final' }),
  E('Trem Madrid → Barcelona', 'Transporte entre cidades', 'bcn', 35, 'EUR', 'pessoa', 3, { src: 'leg:mad-bcn' }),
  E('Voos Barcelona → Paris, Paris → Roma e Roma → Madrid', 'Transporte entre cidades', '', 235, 'EUR', 'pessoa', 5),
  E('Trens de ida e volta Paris ↔ Bruxelas', 'Transporte entre cidades', 'par', 90, 'EUR', 'pessoa', 7, { src: 'leg:par-bxl-out' }),
  E('Trens de ida e volta Roma ↔ Nápoles', 'Transporte entre cidades', 'rom', 60, 'EUR', 'pessoa', 12, { src: 'leg:rom-nap-out' }),
  E('Alimentação — 15 dias para o casal', 'Alimentação', '', 1350, 'EUR', 'casal', 1),
  E('Transporte urbano', 'Transporte público', '', 220, 'EUR', 'casal', 1),
  E('Traslados dos aeroportos', 'Traslados de aeroportos', '', 120, 'EUR', 'casal', 1),
  E('Taxas de bagagem em voos europeus', 'Taxas de bagagem', '', 180, 'EUR', 'casal', 5),
  E('Ingressos e atrações', 'Ingressos e atrações', '', 280, 'EUR', 'casal', 2),
  E('Seguro viagem — casal', 'Seguro viagem', '', 900, 'BRL', 'casal', 1),
  E('Internet e chip internacional', 'Internet e chip internacional', '', 50, 'EUR', 'casal', 1),
  E('Compras e lembranças', 'Compras e lembranças', '', 250, 'EUR', 'casal', 1),
  E('Reserva para imprevistos', 'Reserva de emergência', '', 350, 'EUR', 'casal', 1),
];

const C = (text, cat, dueDay) => ({ id: id('c'), text, cat, due: dueDay ? dateOn(dueDay) : '', done: false, notes: '' });
const checklist = [
  C('Conferir validade do passaporte e documentos','Documentos',1),
  C('Comprar voos internacionais e conferir bagagem','Reservas',2),
  C('Reservar hospedagens: 2 + 2 + 4 + 5 + 1 noites','Reservas',2),
  C('Reservar atrações com horário marcado (Sagrada Família, Louvre, Coliseu, Museus Vaticanos)','Reservas',3),
  C('Comparar horários e custo porta a porta dos voos europeus','Reservas',3),
  C('Verificar viabilidade dos bate-voltas a Bruxelas e Nápoles','Planejamento',4),
  C('Contratar seguro viagem e salvar apólice','Saúde',5),
  C('Preparar cartões, dinheiro e meios de pagamento','Dinheiro',10),
  C('Configurar internet/eSIM e mapas offline','Tecnologia',12),
  C('Separar medicamentos e receitas necessárias','Saúde',12),
  C('Conferir bagagem, adaptadores e itens pessoais','Bagagem',14),
  C('Salvar cópias dos documentos e reservas','Documentos',14),
  C('Conferir terminal, horário do voo e transporte até MAD','Planejamento',15),
];

const tips = [
  { id: id('t'), country: 'Geral', cat: 'Estimativas', text: 'Horários, custos e durações pré-preenchidos são referências editáveis, não cotações nem confirmações. Confira companhias, operadores e sites oficiais antes de reservar.' },
  { id: id('t'), country: 'Geral', cat: 'Bate-voltas', text: 'Bruxelas e Nápoles não adicionam noites de hospedagem. Reavalie cada passeio após consultar os horários e preços dos trens; mantenha o dia na cidade-base se o deslocamento ficar inviável.' },
  { id: id('t'), country: 'França', cat: 'Atrações', text: 'Museus e atrações podem exigir reserva e ter dias de fechamento. A aplicação não consulta disponibilidade ou funcionamento em tempo real.' },
  { id: id('t'), country: 'Itália', cat: 'Vestimenta', text: 'Basílicas podem exigir ombros e joelhos cobertos. Consulte as regras oficiais antes da visita.' },
  { id: id('t'), country: 'Geral', cat: 'Clima', text: 'A previsão do tempo não está conectada a um serviço meteorológico; use as alternativas para chuva como ideias e confira a previsão perto da viagem.' },
];
const dishes = [
  { country: 'Espanha', items: 'Madrid: bocadillo de calamares, churros e tapas · Barcelona: pa amb tomàquet, tapas e crema catalana' },
  { country: 'França', items: 'Croissant, pain au chocolat, falafel no Marais, pratos de bistrô e queijos' },
  { country: 'Bélgica', items: 'Waffle, chocolate e pratos locais; valores e estabelecimentos a confirmar' },
  { country: 'Itália', items: 'Roma: carbonara, amatriciana, cacio e pepe e supplì · Nápoles: pizza napolitana' },
];

const settings = {
  name: 'EuroTrip Planner — 15 dias', origin: 'São Paulo (GRU)', airports: 'GRU → MAD · MAD → GRU',
  start: dateOn(1), end: dateOn(15), flexible: true, travelers: 2, travelersNote: 'Casal',
  style: 'Econômico, com atrações selecionadas', lodging: 'Hospedagem central com acesso ao transporte público',
  food: 'Gastronomia local com refeições econômicas', priorities: 'Orçamento, deslocamentos viáveis e tempo para descanso',
  budget: 60000, saved: 0, rates: { BRL: 1, EUR: 6.55, USD: 5.70, GBP: 7.50, CHF: 7.00 },
  rateNote: 'Câmbio apenas ilustrativo; atualize a taxa usada no planejamento.',
};

export const SEED = { settings, cities, expenses, activities, legs, places, checklist, links: [], tips, dishes };


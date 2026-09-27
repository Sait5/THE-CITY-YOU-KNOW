import type { CityData } from "./types";

export const LISBON: CityData = {
  name: "Лиссабон",
  country: "Португалия",
  tagline: "Город семи холмов, тёплого света и неспешных трамваев.",
  coordinates: { latitude: 38.7078, longitude: -9.1366 },
  mapPosition: { x: ((-9.1366 + 25) / 70) * 100, y: ((72 - 38.7078) / 44) * 100 },
  bonusFacts: [
    "Лиссабон старше Рима примерно на четыре столетия.",
    "Жёлтый трамвай № 28 проходит через самые старые кварталы города.",
    "Узорная плитка азулежу здесь рассказывает истории прямо на фасадах.",
  ],
  sections: [
    {
      id: "places",
      title: "Интересные места",
      eyebrow: "Истории города",
      description: "Архитектура, площади и места, с которых удобно начать знакомство.",
      items: [
        { id: "belem", title: "Башня Белен", description: "Крепость у воды и символ эпохи португальских мореплавателей.", accent: "#b9d4d0" },
        { id: "jeronimos", title: "Монастырь Жеронимуш", description: "Светлый камень, морские мотивы и впечатляющие своды XVI века.", accent: "#e8c9a8" },
        { id: "alfama", title: "Алфама", description: "Лабиринт узких улиц, лестниц и маленьких площадей на склоне.", accent: "#d8a99a" },
      ],
    },
    {
      id: "food",
      title: "Где поесть",
      eyebrow: "Вкус Лиссабона",
      description: "Три повода остановиться между прогулками и посмотреть по сторонам.",
      items: [
        { id: "pasteis", title: "Pastéis de Belém", description: "Тёплые корзиночки с заварным кремом и корицей рядом с монастырём.", accent: "#f2d49b" },
        { id: "time-out", title: "Mercado da Ribeira", description: "Большой гастрономический зал с современной португальской кухней.", accent: "#b7cfbf" },
        { id: "tasca", title: "Небольшая таска", description: "Домашняя еда, жареные сардины и разговоры за соседним столом.", accent: "#dba68a" },
      ],
    },
    {
      id: "views",
      title: "Красивые точки",
      eyebrow: "Город сверху",
      description: "Смотровые площадки для закатного света, крыш и реки Тежу.",
      items: [
        { id: "senhora", title: "Senhora do Monte", description: "Высокая и спокойная площадка с широким видом на центр.", accent: "#a8c8d8" },
        { id: "portas", title: "Portas do Sol", description: "Красные крыши Алфамы, купола и река в одном кадре.", accent: "#e1b49e" },
        { id: "graca", title: "Miradouro da Graça", description: "Терраса под соснами, откуда особенно хорошо виден замок.", accent: "#b9c9a6" },
      ],
    },
  ],
};

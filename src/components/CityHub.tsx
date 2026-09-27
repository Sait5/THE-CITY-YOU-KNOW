import type { CityData, CitySection } from "@/data/types";
import { CinematicMedia } from "./CinematicMedia";

type CityHubProps = { city: CityData; onSelect: (section: CitySection) => void };

export function CityHub({ city, onSelect }: CityHubProps) {
  return (
    <section className="city-screen">
      <div className="journal-masthead"><span>Город, который ты знаешь</span><span>Путевой дневник / 01</span></div>
      <header className="city-hero">
        <div>
          <p className="eyebrow">{city.country} · 38.72° N</p>
          <h1>{city.name}</h1>
          <p>{city.tagline}</p>
        </div>
        <div className="city-postcard"><CinematicMedia scene="arrival" /><span>Семь холмов. Тысяча историй.</span></div>
      </header>
      <div className="section-grid" aria-label="Разделы путеводителя">
        {city.sections.map((section, index) => (
          <button data-section={section.id} className={`section-tile tile-${index + 1}`} type="button" key={section.id} onClick={() => onSelect(section)} aria-label={`Открыть раздел «${section.title}»`}>
            <CinematicMedia scene={section.id} paused />
            <span className="tile-number">0{index + 1}</span>
            <span className="tile-content"><small>{section.eyebrow}</small><strong>{section.title}</strong><em>{section.description}</em></span>
            <span className="tile-arrow" aria-hidden="true">↗</span>
          </button>
        ))}
      </div>
      <footer className="journal-footer"><span>Не спешите. Вы уже здесь.</span><span>Lisboa, Portugal · 38°43′ N / 9°08′ W</span></footer>
    </section>
  );
}

import type { CitySection } from "@/data/types";
import { CinematicMedia } from "./CinematicMedia";

type SectionViewProps = { section: CitySection; onBack: () => void };

export function SectionView({ section, onBack }: SectionViewProps) {
  return (
    <section className="collection-screen">
      <header className="collection-header">
        <button className="back-button" type="button" onClick={onBack} aria-label="Вернуться к разделам">← <span>Все разделы</span></button>
        <div><p className="eyebrow">{section.eyebrow}</p><h1>{section.title}</h1><p>{section.description}</p></div>
      </header>
      <div className="collection-film"><CinematicMedia scene={section.id} /><span>Заметки из Лиссабона / {section.eyebrow}</span></div>
      <div className="card-grid">
        {section.items.map((item, index) => (
          <article className="place-card" key={item.id}>
            <div className="place-index" style={{ backgroundColor: item.accent }}>
              <span aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
            </div>
            <div className="place-copy"><span>Лиссабон · маршрут {index + 1}</span><h2>{item.title}</h2><p>{item.description}</p></div>
          </article>
        ))}
      </div>
      <button className="button button-secondary collection-back" type="button" onClick={onBack}>Вернуться к трём разделам</button>
    </section>
  );
}

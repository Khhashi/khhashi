"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Project } from "./projects";

type Props = { projects: Project[] };

export function ProjectCarousel({ projects }: Props) {
  const [active, setActive] = useState(0);
  const requested = useRef(0);
  const carousel = useRef<HTMLElement>(null);
  const card = useRef<HTMLElement>(null);
  const imageLoads = useRef<Map<string, Promise<boolean>>>(new Map());

  // Bildene lastes på forhånd, så kortet ikke blinker tomt når man blar.
  useEffect(() => {
    imageLoads.current = new Map(
      projects.map((project) => {
        const preview = new window.Image();
        const loaded = new Promise<boolean>((resolve) => {
          preview.onload = () => resolve(true);
          preview.onerror = () => resolve(false);
        });
        preview.src = project.image.src;
        return [project.name, loaded];
      }),
    );
  }, [projects]);

  const show = useCallback(
    async (index: number) => {
      if (index < 0 || index >= projects.length || index === requested.current) return;
      requested.current = index;
      await imageLoads.current.get(projects[index].name);
      if (requested.current !== index) return;
      setActive(index);
    },
    [projects],
  );

  // Kortet glir litt inn hver gang prosjektet byttes.
  useEffect(() => {
    const element = card.current;
    if (!element) return;
    element.classList.remove("enter");
    void element.offsetWidth;
    element.classList.add("enter");
  }, [active]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!carousel.current?.contains(document.activeElement)) return;
      if (event.key === "ArrowLeft") show(requested.current - 1);
      if (event.key === "ArrowRight") show(requested.current + 1);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [show]);

  const project = projects[active];

  return (
    <section ref={carousel} className="carousel" aria-label="Prosjektkarusell" aria-roledescription="karusell">
      <article ref={card} className="card" aria-live="polite">
        <div className="preview">
          <a href={project.demo} target="_blank" rel="noopener noreferrer">
            <Image src={project.image} alt={project.alt} priority={active === 0} sizes="(max-width: 760px) 100vw, 560px" />
          </a>
        </div>
        <div className="details">
          <span className="number">PROSJEKT {String(active + 1).padStart(2, "0")}</span>
          <h2>{project.name}</h2>
          <p className="summary">{project.summary}</p>
          <div className="tags">
            {project.tags.map((tag) => (
              <span className="tag" key={tag}>
                {tag}
              </span>
            ))}
          </div>
          <div className="actions">
            <a className="button" href={project.demo} target="_blank" rel="noopener noreferrer">
              Åpne demo ↗
            </a>
            <a className="button secondary" href={project.source} target="_blank" rel="noopener noreferrer">
              Kildekode ↗
            </a>
          </div>
        </div>
      </article>

      <div className="controls" aria-label="Velg prosjekt">
        <button className="arrow" type="button" aria-label="Forrige prosjekt" disabled={active === 0} onClick={() => show(requested.current - 1)}>
          ‹
        </button>
        <div className="dots">
          {projects.map((item, index) => (
            <button
              key={item.name}
              className="dot"
              type="button"
              aria-label={`Vis ${item.name}`}
              aria-current={index === active}
              onClick={() => show(index)}
            />
          ))}
        </div>
        <span className="count" aria-live="polite">
          {active + 1} / {projects.length}
        </span>
        <button
          className="arrow"
          type="button"
          aria-label="Neste prosjekt"
          disabled={active === projects.length - 1}
          onClick={() => show(requested.current + 1)}
        >
          ›
        </button>
      </div>
      <p className="hint">Ingen automatisk avspilling · Bruk ← og → når karusellen har fokus</p>

      {/* Uten JavaScript kan man ikke bla, så da vises lenker til alle prosjektene. */}
      <noscript>
        <ul className="fallback">
          {projects.map((item) => (
            <li key={item.name}>
              <strong>{item.name}</strong> – <a href={item.demo}>demo</a> · <a href={item.source}>kildekode</a>
            </li>
          ))}
        </ul>
      </noscript>
    </section>
  );
}

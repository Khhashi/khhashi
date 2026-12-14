import { ProjectCarousel } from "./ProjectCarousel";
import { projects } from "./projects";

export default function ProjectsPage() {
  return (
    <main className="wrap">
      <nav className="top" aria-label="Navigasjon">
        <a className="back" href="https://github.com/Khhashi">
          ← Til GitHub-profilen
        </a>
        <span className="kicker">Khalid Hashi · Utvalgte prosjekter</span>
      </nav>
      <p className="kicker">Portfolio</p>
      <h1>Prosjekter</h1>
      <p className="intro">
        Velg selv hva du vil se. Bruk pilene eller prikkene for å bla mellom prosjektene. Trykk på bildet eller «Åpne
        demo» for å besøke nettsiden.
      </p>
      <ProjectCarousel projects={projects} />
    </main>
  );
}

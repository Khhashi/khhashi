import type { StaticImageData } from "next/image";
import nordly from "./images/nordly.jpg";
import moeteplass from "./images/moeteplass.jpg";
import helsekvalitet from "./images/helsekvalitet.jpg";

export type Project = {
  name: string;
  image: StaticImageData;
  alt: string;
  summary: string;
  tags: string[];
  demo: string;
  source: string;
};

// Rekkefølgen her er rekkefølgen i karusellen.
export const projects: Project[] = [
  {
    name: "Nordly",
    image: nordly,
    alt: "Forsiden til Nordly-nettbutikken",
    summary: "En nettbutikk med handlekurv, Stripe-betaling og en ryddig handleopplevelse.",
    tags: [".NET", "PostgreSQL", "Stripe"],
    demo: "https://ordermanager-8ym2.onrender.com",
    source: "https://github.com/Khhashi/Nordly",
  },
  {
    name: "Møteplass",
    image: moeteplass,
    alt: "Forsiden til Møteplass med oversikt over arrangementer",
    summary: "En plattform der folk kan finne, opprette og bli med på arrangementer.",
    tags: ["React", "Node.js", "MongoDB", "Socket.IO"],
    demo: "https://eventmeeting-f3eu.onrender.com/events",
    source: "https://github.com/Khhashi/eventhub",
  },
  {
    name: "Helsekvalitet",
    image: helsekvalitet,
    alt: "Kvalitetsdata for helseforetak, vist i tabell og kart",
    summary: "Se kvalitetsdata for helseforetak i en tabell og på et kart.",
    tags: ["Next.js", "TypeScript", "Datavisualisering"],
    demo: "https://helse-kvalitet-dashboard.vercel.app",
    source: "https://github.com/Khhashi/helse-kvalitet-dashboard",
  },
];

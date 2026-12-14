import type { NextConfig } from "next";

// Siden ligger på https://khhashi.github.io/Khhashi/projects/ og lages som statiske filer.
// `npm run publish-site` bygger og kopierer resultatet til ../projects, som GitHub Pages viser.
const nextConfig: NextConfig = {
  output: "export",
  basePath: "/Khhashi/projects",
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;

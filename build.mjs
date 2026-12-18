// Publish only the public assets and a preselected copy of the shell for each URL.
import { readFileSync, writeFileSync, mkdirSync, cpSync } from "node:fs";

const html = readFileSync("index.html", "utf8");
const origin = new URL(html.match(/rel="canonical" href="([^"]+)"/)[1]).origin;
const descriptions = {
  "/": html.match(/name="description" content="([^"]+)"/)[1],
  "/ventures": JSON.parse(html.split('application/ld+json">')[1].split("</script>")[0]).affiliation.map(o => o.name).join(" · "),
  "/projects": "Selected software projects in machine learning, markets, games, cryptography and infrastructure.",
  "/writing": "Explore Supranthropy, the philosophical school founded by Jan Formánek.",
  "/gallery": "Interactive octopus studies drawn live in ASCII.",
  "/bragging": "My last estimate of AI usage across my ventures, including token volume, equivalent API value and environmental footprint.",
  "/cv": "Jan Formánek’s experience in founding ventures, research, engineering and defensive security.",
  "404": "Page not found."
};
const titles = { "/": "", "/gallery": "Gallery", "/writing": "Writing", "/cv": "CV", "404": "Lost at sea" };
const urls = [];
mkdirSync("dist", { recursive: true });
for (const file of ["assets", "favicon.svg", "apple-touch-icon.png", "favicon-32.png", "og.png", "Jan_Formanek_CV.pdf"]) {
  cpSync(file, "dist/" + file, { recursive: true });
}
// Pair section tags so nested sections (such as the CV entries) stay inside their page.
const sections = [];
const openings = [];
for (const tag of html.matchAll(/<\/?section\b[^>]*>/g)) {
  if (!tag[0].startsWith("</")) {
    openings.push(tag);
    continue;
  }
  const opening = openings.pop();
  if (!opening) throw new Error("Unmatched </section> in index.html");
  const route = opening[0].match(/\bdata-page="([^"]+)"/);
  if (!route) continue;
  const path = route[1];
  const section = html.slice(opening.index, tag.index + tag[0].length);
  descriptions[path] ??= section.match(/<p>(.*?)<\/p>/)[1].replace(/<[^>]+>/g, "");
  const attrs = opening[0].replace(/(?: hidden)?>$/, "")
    .replace(route[0], attr => attr + ' data-description="' + descriptions[path].replaceAll('"', "&quot;") + '"');
  const content = section.slice(opening[0].length);
  sections.push({
    path, section,
    active: attrs + ">" + content,
    inactive: '<template data-route-content>' + attrs + ' hidden>' + content + '</template>'
  });
}
if (openings.length) throw new Error("Unclosed <section> in index.html");
for (const { section, path } of sections) {
  const name = titles[path] ?? section.match(/<h1[^>]*>(.*?)<\/h1>/)[1];
  const title = name ? name + " · Jan Formánek" : "Jan Formánek";
  const description = descriptions[path];
  const url = origin + (path === "/" ? "/" : path + "/");
  let shell = html;
  for (const route of sections) {
    shell = shell.replace(route.section, () => route.path === path ? route.active : route.inactive);
  }
  const page = shell
    .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, script => {
      if (path === "404") return "";
      const person = JSON.parse(script.split(">")[1].split("<")[0]);
      const page = { "@context": "https://schema.org", "@type": path === "/" ? "ProfilePage" : "WebPage",
        "@id": url + "#page", url, name: title, author: person };
      if (path === "/") page.mainEntity = { "@id": person["@id"] };
      if (path === "/writing") page.about = {
        "@type": "CreativeWork", name: "The Supranthropic Manifesto",
        url: "https://www.supranthropy.org/corpus/the-supranthropic-manifesto", author: { "@id": person["@id"] }
      };
      return '<script type="application/ld+json">' + JSON.stringify(page).replaceAll("<", "\\u003c") + "</script>";
    })
    .replace('property="og:type" content="profile"', path === "/" ? 'property="og:type" content="profile"' : 'property="og:type" content="website"')
    .replace(/<title>.*?<\/title>/, "<title>" + title + "</title>")
    .replace(/((?:og|twitter):title" content=")[^"]+/g, "$1" + title)
    .replace(/((?:name|property)="(?:og:|twitter:)?description" content=")[^"]+/g, (_, prefix) => prefix + description)
    .replace(/.*(?:rel="canonical"|property="og:url").*/g, line =>
      path === "404" ? "" : line.replace(origin + "/", url));
  if (path === "404") {
    writeFileSync("dist/404.html", page.replace("<head>", '<head>\n<meta name="robots" content="noindex">'));
  } else {
    mkdirSync("dist" + path, { recursive: true });
    writeFileSync("dist" + path + "/index.html", page);
    urls.push("  <url><loc>" + url + "</loc></url>");
  }
}
writeFileSync("dist/sitemap.xml", '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + urls.join("\n") + "\n</urlset>\n");
writeFileSync("dist/robots.txt", "User-agent: *\nAllow: /\nSitemap: " + origin + "/sitemap.xml\n");

// Public IndexNow ownership file. Keep its value stable across deployments.
const indexNowKey = "029395d7af7ce438161438795072e762";
writeFileSync("dist/" + indexNowKey + ".txt", indexNowKey);

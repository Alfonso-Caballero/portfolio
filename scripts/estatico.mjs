// Vuelca en index.html, entre las marcas "estatico", lo esencial de js/data.js como HTML normal:
// es lo que ve quien entra sin JavaScript y lo que leen los buscadores sin ejecutar nada. También
// pone al día el título, la descripción y los datos estructurados (JSON-LD).
// Uso: node scripts/estatico.mjs   (tras cambiar js/data.js; el despliegue también lo ejecuta)
import { readFileSync, writeFileSync } from "node:fs";
import vm from "node:vm";

const root = new URL("..", import.meta.url);
const P = vm.runInNewContext(`${readFileSync(new URL("js/data.js", root), "utf8")}; PORTFOLIO`);
const SITE = P.site || "";
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const name = P.name.replace(/\.$/, "");
const title = `${name} · ${P.role}`;
const description = `${name}, ${P.role.toLowerCase()} en ${P.location}. ${P.headline}${P.projects[0] ? ` Autor de ${P.projects[0].title}.` : ""}`;

const rows = (list, extra = () => "") =>
  list.map((e) => `          <li><strong>${esc(e.title)}</strong> · ${esc(e.center)} · ${esc(e.period)}${extra(e)}</li>`).join("\n");
const body = `      <main class="plain">
        <h1>${esc(name)}</h1>
        <p><strong>${esc(P.role)}</strong> · ${esc(P.location)}</p>
        <p>${esc(P.headline)}</p>
${P.about.map((p) => `        <p>${esc(p)}</p>`).join("\n")}
        <h2>Proyectos</h2>
${P.projects
  .map(
    (p) => `        <h3>${p.demo ? `<a href="${esc(p.demo)}">${esc(p.title)}</a>` : esc(p.title)}</h3>
        <p>${esc(p.text)}</p>${p.problem ? `\n        <p>${esc(p.problem)}</p>` : ""}${
      p.decisions ? `\n        <ul>\n${p.decisions.map((d) => `          <li><strong>${esc(d.title)}.</strong> ${esc(d.text)}</li>`).join("\n")}\n        </ul>` : ""
    }
        <p>${(p.tags || []).map(esc).join(" · ")}</p>`
  )
  .join("\n")}
        <h2>Experiencia</h2>
        <ul>
${rows(P.experience || [], (e) => `. ${esc(e.text)}`)}
        </ul>
        <h2>Formación</h2>
        <ul>
${rows(P.education)}
${(P.certs || []).map((c) => `          <li><strong>${esc(c.title)}</strong> · ${esc(c.center)}</li>`).join("\n")}
        </ul>
        <h2>Habilidades</h2>
        <ul>
${P.skills.map((g) => `          <li><strong>${esc(g.title)}:</strong> ${g.items.map(esc).join(", ")}</li>`).join("\n")}
        </ul>
        <h2>Contacto</h2>
        <ul>
          <li><a href="mailto:${esc(P.email)}">${esc(P.email)}</a></li>
${[["GitHub", P.links.github], ["LinkedIn", P.links.linkedin], ["CV (PDF)", P.links.cv]]
  .filter(([, u]) => u)
  .map(([t, u]) => `          <li><a href="${esc(u)}">${t}</a></li>`)
  .join("\n")}
        </ul>
        <p>Esta página es un edificio interactivo: con JavaScript activado se recorre en ascensor.</p>
      </main>`;

const ld = {
  "@context": "https://schema.org",
  "@type": "Person",
  name,
  jobTitle: P.role,
  description: P.headline,
  url: SITE || undefined,
  email: `mailto:${P.email}`,
  address: { "@type": "PostalAddress", addressLocality: P.location, addressCountry: "ES" },
  sameAs: [P.links.github, P.links.linkedin].filter(Boolean),
  knowsAbout: P.skills.flatMap((g) => g.items),
  alumniOf: P.education.map((e) => e.center),
};

let html = readFileSync(new URL("index.html", root), "utf8");
const between = (a, b, inner) => {
  const i = html.indexOf(a);
  const j = html.indexOf(b);
  if (i < 0 || j < 0) throw new Error(`Faltan las marcas ${a} … ${b} en index.html`);
  html = html.slice(0, i + a.length) + "\n" + inner + "\n      " + html.slice(j);
};
between("<!-- estatico:inicio -->", "<!-- estatico:fin -->", body);
between("<!-- datos:inicio -->", "<!-- datos:fin -->", `    <script type="application/ld+json">${JSON.stringify(ld)}</script>`.replace(/\n {6}$/, ""));
html = html
  .replace(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`)
  .replace(/(<meta\s+name="description"\s+content=")[^"]*(")/, `$1${esc(description)}$2`)
  .replace(/(<meta property="og:title" content=")[^"]*(")/, `$1${esc(title)}$2`)
  .replace(/(<meta property="og:description" content=")[^"]*(")/, `$1${esc(P.headline)}$2`);
writeFileSync(new URL("index.html", root), html);
console.log(`index.html al día: ${title}`);

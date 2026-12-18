# Ink & Gold – nettside

Statisk nettside for et tatoveringsstudio i Oslo. Ingen byggesteg: `index.html` + `assets/`, publiseres med GitHub Pages fra `main` / rot.

## Filer

- `index.html` – all tekst og struktur
- `assets/css/style.css` – all stil, fargevariabler øverst
- `assets/js/main.js` – Lenis, GSAP-animasjoner, skjema, fast mobilknapp
- `assets/js/tryon.js` – 3D-armen (Three.js + DecalGeometry), lastes først når seksjonen nærmer seg
- `assets/js/motifs.js` – strekmotivene (SVG, viewBox 0 0 200 200). Nye motiver legges til her.
- `assets/js/vendor/` – GSAP 3.15, ScrollTrigger, Lenis 1.3 og en Three.js 0.187-bunt (bare det vi bruker, laget med esbuild)
- `assets/fonts/` – Gloock og Hanken Grotesk (woff2, latin), ligger lokalt
- `assets/img/` – favicon, apple-touch-icon, og `og-image.jpg` (1200×630, delingsbilde)
- `.claude/skills/frontend-design/` – designskillen. Bruk den ved alle designendringer.

## Regler fra oppdraget (følg dem ved alle endringer)

1. **Effekt etter materiale.** Ingen bilder eller video fantes, så wow-effekten er laget med kode: en SVG-pion som «tatoveres» frem i toppen, og en interaktiv 3D-arm der kunden prøver motiver (DecalGeometry). Kommer det ekte bilder av studio eller arbeider: bruk img-auto-parallax med ferdig dybdekart (`npx img-auto-parallax-build precompute`, `trigger="hover gyro"`). Kommer det video: scroll-film (ffmpeg → WebP-bilder, avspilt med GSAP ScrollTrigger + Lenis).
2. **Alltid en enkel versjon bak effekten.** 3D-armen har en SVG-tegning under seg som vises til WebGL er klart, og blir stående hvis 3D ikke starter. Uten JavaScript vises all tekst, og 3D-knappene skjules.
3. **Innhold:** realistisk norsk (bokmål). Alt vi ikke vet står i [KLAMMER]. Ikke finn på ekte navn, priser eller omtaler.
4. **Seksjoner:** topp, prøv motiv (3D), tjenester, slik jobber vi, om oss, omtaler, priser, bestill time (skjema), bunntekst.
5. **Én handling hele veien: «Bestill time».** Alle hovedknapper sier akkurat det og går til `#kontakt`. Sekundære lenker er tekstlenker, ikke knapper.
6. **Skjema:** Formspree via `data-formspree="[FORMSPREE-ID]"`. Uten gyldig ID åpnes e-postprogrammet med ferdig utfylt melding (adressen står i `FALLBACK_EMAIL` øverst i `main.js`). Viser «Sender …», takker med fornavn, gir tydelig feilmelding, og har et skjult `_gotcha`-felt mot spam.
7. **Mobil først**, med fast «Bestill time»-knapp nederst på mobil. Den skjules når skjemaet er synlig.
8. **Fart:** fontene og bibliotekene ligger lokalt, og Three.js lastes først når 3D-seksjonen nærmer seg. 3D tegner bare når noe endrer seg og seksjonen er synlig.
9. **Tilgjengelighet:** synlig fokus (gullkant), god kontrast, alt-tekster eller aria-label på grafikk, og tastaturstyring på 3D (piltaster snur, Enter plasserer). `prefers-reduced-motion` slår av Lenis, GSAP-animasjoner og den automatiske rotasjonen.
10. **SEO:** norsk tittel og beskrivelse, Open Graph, og JSON-LD (`TattooParlor`).
11. **Test** i Chrome og i mobilstørrelse, også med redusert bevegelse og med JS av. Ta skjermbilder av toppen på PC og mobil før du leverer.

## Designvalg

**Retning:** blått blekk og bladgull. Mørke seksjoner føles som studioet om kvelden, og lyse pergamentseksjoner som tegnepapiret der motivet blir til. Det minneverdige er 3D-armen; alt rundt den er rolig.

| Navn | Hex | Bruk |
|---|---|---|
| Blekk | `#141A24` | hovedbakgrunn (blåsort som tatoveringsblekk, ikke ren svart) |
| Blekk 2 | `#1C2431` | flater på mørk bakgrunn |
| Bladgull | `#C9A14A` | knapper, linjetegninger, fokus |
| Pergament | `#ECE4D6` | lys tekst, og bakgrunn i papirseksjoner |
| Tekst mørk | `#1E2430` | tekst på pergament |
| Hud | `#D8B49A` | bare i 3D-armen |
| Rødt blekk | `#A8332B` | feilmeldinger |

**Skrift**
- *Gloock* (overskrifter, priser, sitater): skarp graverings-serif som minner om håndtegnet tatoveringsskrift. Bare én vekt.
- *Hanken Grotesk* (brødtekst og knapper): rolig og lettlest, vekt 400–600.
- Skala: h1 `clamp(2.9rem, 8.4vw, 7.25rem)`, h2 `clamp(2.1rem, 4.8vw, 3.75rem)`, brødtekst 17px / 1.6. Linjer under ca. 70 tegn.

**Layout:** venstrejustert. Tjenester, priser og kunstnere er lister med tynne skillelinjer, ikke kort. Prosessen er nummerert fordi den faktisk er en rekkefølge, og gullinjen tegnes i takt med scrollingen. Omtaler: ett stort sitat og to mindre.

**Bevegelse:** én tydelig innlasting (pionen tegnes, teksten glir inn), myk scroll med Lenis, prosesslinjen i takt med scroll, og rolige innganger for overskrifter og blokker én gang. Ikke legg til flere effekter.

**Unngå:** lilla gradienter, like kort overalt, generiske ikoner, ord i versaler over overskrifter, «→» i knapper, middelpunkt-separerte metalinjer, og å fremheve ett enkelt ord i en overskrift med annen farge eller kursiv.

## Plassholdere som må byttes

Søk etter `[` i `index.html` og `assets/js/main.js`: BYDEL, ADRESSE, POSTNUMMER, TELEFON, E-POST, ÅPNINGSTIDER, ANTALL (ventetid i uker), PRIS, BELØP (depositum), ÅRSTALL, KOMMUNE/BYDEL (godkjenning), NAVN 1/2, INSTAGRAM, INSTAGRAM-LENKE, ORG.NR., OMTALE 1–3, KUNDENAVN 1–3, KILDE (omtaler), NETTADRESSE (canonical, og:url, og:image), FORMSPREE-ID.

## Oppdatere biblioteker

Three-bunten lages slik (i en midlertidig mappe): installer `three` og `esbuild`, lag `entry.js` som eksporterer de klassene `tryon.js` importerer, pluss `DecalGeometry` fra `three/examples/jsm/geometries/DecalGeometry.js`, og kjør `npx esbuild entry.js --bundle --minify --format=esm --outfile=three-bundle.min.js`.

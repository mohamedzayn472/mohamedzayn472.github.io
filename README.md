# F Mohamed Zayn Ismail

[View the live portfolio](https://mohamedzayn472.github.io/) · [Download my résumé](Zayn-Resume.pdf)

Open index.html in a browser to see the site offline. Links to GitHub, LinkedIn and videos need internet access.

## Make changes

Edit layout.html for copy and links, style.css for styling, and main.js for the 3D keyboard, motion controls and test replay. Replace Zayn-Resume.pdf to update the embedded download. The files in this folder are build inputs. Editing index.html directly will lose those edits on the next build.

Run npm ci with Node.js and then npm run build to regenerate index.html. Only index.html is needed for static hosting.

## Evidence

tests.json is a compact extract from the [ECC simulation log](https://github.com/mohamedzayn472/secded-ecc-memory-controller/blob/main/results/simulation/simulation_log.txt). The fields in order are address, first fault position, second fault position or null, single and double error flags, original value, unprotected read, and protected read. The demonstration replays recorded data.

The keyboard uses Three.js. fallback.json stores projected key coordinates and a rendered WebP for browsers without WebGL. To refresh it after changing the keys, open index.html#capture in Chromium, wait for the model to load, run `copy(JSON.stringify(window.snapshot()))` in DevTools, paste into fallback.json and rebuild.

The build includes the licences for Three.js, Archivo, Space Grotesk and IBM Plex Mono in the HTML.


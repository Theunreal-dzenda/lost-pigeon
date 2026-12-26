# Lost Pigeon – web studia

Statický web. Nahoře video s ukázkou her a název studia, níže hry. Hra se otevře na vlastní stránce s hlavním obrázkem, tlačítkem Hrát a pod tím feedbackem.

## Spuštění u sebe
Stačí dvakrát kliknout na `index.html`. Web i hry fungují bez serveru.

## Co doplnit
- **Video:** soubor `video/showreel.mp4` (krátká ukázka z her, ideálně do 20 MB, H.264). Bez něj je v úvodu tmavé pozadí.
- **Hry:** v `games.js` upravte název, popis, ovládání, `cover` (hlavní obrázek, např. `games/underground-world/cover.jpg`) a `path` (např. `games/underground-world/index.html`). Dokud je `path` prázdné, tlačítko ukazuje „Brzy“.
- **Hra do složky:** HTML5 nebo Unity WebGL build do `games/<id>/` s `index.html`.

## Ukládání postupu
Hra běží na stejné adrese jako web, takže co si uloží do `localStorage` nebo IndexedDB, hráč najde i příště ve stejném prohlížeči. Každá hra musí mít vlastní názvy klíčů. Mezi zařízeními se postup nepřenáší. Safari může data smazat, když hráč web 7 dní používání Safari nenavštíví.

## Feedback
Chodí do Google Formuláře s jedinou otázkou typu „Odstavec“ (bez přihlášení, bez dalších povinných otázek). Hra, hvězdy, jméno i text přijdou v jedné zprávě. V `app.js` vyplň `FEEDBACK_FORM`: `url` končí na `/formResponse`, `field` je název pole `entry.…`. Dokud `url` chybí, feedback se na webu nezobrazuje. Když vypadne spojení, zpráva počká v prohlížeči hráče a odešle se při další návštěvě.

## Zveřejnění
Web běží na GitHub Pages z větve `main`: https://theunreal-dzenda.github.io/lost-pigeon/. Každá změna v `main` se tam během pár minut objeví sama.

Kterýkoli statický hosting (GitHub Pages, Netlify, Cloudflare Pages) – nahraje se celá složka.

## Zveřejnění na Firebase (Google)
Jednou nainstalovat a přihlásit se:
```
npm install -g firebase-tools
firebase login
```
Nahrát web (i po každé změně):
```
cd herni-web
firebase deploy --only hosting --project ID_PROJEKTU
```
Co se nenahrává, je v `firebase.json` (zálohy, README).

# Na plný proud 2027 – návod pro tebe (dárce)

Webová aplikace do mobilu: tréninkový průvodce, deník, kalendář a atlas cviků. Funguje offline a jde nainstalovat na plochu jako ikona. Všechna data zůstávají v jejím telefonu.

## Co je uvnitř
- **99 cviků v atlasu s vlastními animovanými ilustracemi:** 28 silových, 14 plyometrických, 18 sprintových a technických, 33 mobilizačních (M01–M33) a 6 na válec. Každý má postup, dýchání, chyby, dávkování, pauzu, RIR, varianty a alternativy. Je tam i místo na vlastní fotku a odkaz na zdroj nebo vyhledání videa.
- **47 hotových tréninků** s režimem „Začít“: odškrtávání cvik po cviku a odpočet pauzy.
- **Deník:** po tréninku 3 klepnutí smajlíky, volitelně poznámka a výsledek. Stavy 📅 ✅ 🔄 🏔️ 🌿, žádné „nesplněno“.
- **Kalendář**, vzorové týdny, „Naplánovat podle vzoru“ a fáze sezony s časovou osou.
- **15 předběžných závodů**, odpočet do nejbližšího.
- **Týmový trénink** jako nastavitelné pravidlo (den, čas, od–do). Změna se projeví v celém kalendáři.
- **„Co dnes?“:** výběr tréninku podle času a energie.
- **9 kapitol příručky** (rychlá vrstva + „Do hloubky“ + zdroje) a kapitola „Jak aplikaci používat“.
- **Pokrok:** testy, osobní rekordy, graf, aktivity po měsících a měsíční ohlédnutí.
- **Kalkulačka** bílkovin a sacharidů (hmotnost se neukládá).
- **Záloha a obnova** dat (.json) a stažení souborů kalendáře (.ics).

## 1. Zveřejnění (jednorázově, ~5 minut)
Aplikace potřebuje adresu na internetu, aby šla otevřít v telefonu a nainstalovat.

**Nejjednodušší: Netlify Drop (zdarma, bez programování)**
1. Otevři https://app.netlify.com/drop a přihlas se (stačí e-mail nebo GitHub).
2. Přetáhni do okna celou složku `na-plny-proud`.
3. Dostaneš adresu typu `https://neco-nahodneho.netlify.app`. V *Site settings → Change site name* ji můžeš přejmenovat, např. `na-plny-proud-2027`.

**Alternativa: GitHub Pages.** Nahraj obsah složky do repozitáře a zapni *Settings → Pages → Deploy from branch*.

Adresu nikde nezveřejňuj. Obsah aplikace (cviky, plány) je stejný pro všechny, ale deník a data každého člověka zůstávají jen v jeho telefonu.

## 2. Instalace do jejího telefonu
- **iPhone (Safari):** otevři adresu → tlačítko Sdílet → *Přidat na plochu*.
- **Android (Chrome):** otevři adresu → menu ⋮ → *Instalovat aplikaci* / *Přidat na plochu*.

Pak běží jako samostatná aplikace i bez internetu.

## 3. Personalizace před předáním
- V aplikaci: **⚙️ Nastavení** → jméno pro pozdrav a **věnování**. Výchozí text je ukázka – přepiš ho vlastními slovy.
- Nebo uprav výchozí věnování v souboru `app.js` (hledej `ded:"Tohle je pro tebe`).
- **Dárková kartička** `Darkova-karticka.png` je připravená k tisku (A6 na šířku). QR kód na ni přidej až podle skutečné adresy z bodu 1 (např. přes qr-code-generator.com).

## 4. Co funguje samo a co se nastavuje ručně
| Funkce | Stav |
|---|---|
| Deník, kalendář, stavy, přesouvání, mazání | ✅ funguje hned |
| Ukládání dat v telefonu, offline režim | ✅ (po prvním otevření s internetem) |
| Týmový trénink – změna dne pro celou sezonu | ✅ v Nastavení |
| Režim tréninku s odpočtem pauzy (vibrace na Androidu) | ✅ |
| Grafy pokroku, osobní rekordy | ✅ |
| Vlastní fotky ke cvikům | ✅ uloží se v telefonu |
| **Připomínky** | ⚙️ ručně: stáhni .ics (Nastavení nebo složka `kalendare/`) a otevři v Google / Apple kalendáři. Webová aplikace spolehlivě neumí posílat notifikace na iPhonu. |
| **Záloha** | ⚙️ ručně: Nastavení → Zálohovat. Při mazání dat prohlížeče se deník smaže! Doporuč jí zálohu občas. |
| Sdílení dat mezi vámi dvěma | ❌ data jsou jen v jejím telefonu (soukromí). Můžete si přeposlat zálohu. |
| Ilustrace ke všem 99 cvikům | ✅ vlastní kresby: animovaný pohyb + výchozí a konečná pozice, fungují offline |
| Fotky a videa | U 31 cviků odkaz na ověřený odborný zdroj s fotkami a videi, u ostatních vyhledání videa (neověřené). Vlastní fotku lze přidat ke každému cviku. |

## 5. Důležité poznámky
- **Termíny závodů** jsou převzaté z předchozí verze balíčku (v zadání byla jen místa a časy). Všechny jsou označené jako předběžné. Uprav je v `data/season.js` (pole `RACES`) a nahraj složku znovu.
- **Ověřené zdroje (✅):** stránka existuje a pochází od uvedeného odborníka (kontrola 6. 12. 2026). Jednotlivá videa nebyla přehrána.
- Metodika vychází z obecných principů silové a sprinterské přípravy a z citované literatury. **Není to program vědecky ověřený přímo pro proudařky** a všechny hodnoty jsou orientační, protože chybí vstupní vyšetření a měření.
- **Úpravy obsahu:** všechno je v čitelných souborech ve složce `data/` (cviky, tréninky, sezona, kapitoly). Po úpravě zvyš v `sw.js` číslo `npp-v1` → `npp-v2`, aby se telefonu stáhla nová verze.

Veselé Vánoce! 🎄

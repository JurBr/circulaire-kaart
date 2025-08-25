# Circulaire Kaart (Provinces & Hubs)

Een supersnelle interactieve Leaflet-kaart om via GitHub Pages te hosten.

## Features
- Grayscale basemap zonder plaatsnamen (CARTO light_nolabels).
- Provincies in dikke contouren; kleurverloop wit → donkergroen op basis van gekozen indicator.
- Indicatoren komen uit `data/profiles.json` (afgeleid van je Excel).
- Hubs uit `data/hubs.json` met eenvoudige emoji-iconen: 🔬 (campus/onderzoek) en ⚙️ (clusters e.d.).
- Pop-ups:
  - Klik op provincie: actuele waarde van indicator + opsplitsing *Bedrijvigheid* en *R-strategieën* (voor zover aanwezig in Excel).
  - Klik op een hub: specialisme, (hoe) circulair en mogelijkheden.
  
## Gebruik
1. Push de volledige mapinhoud naar een GitHub repo (bijv. `docs/` of root).
2. Zet **GitHub Pages** aan (Settings → Pages).
3. Open `https://<jouw-account>.github.io/<repo>/`.

### Data vervangen/bijwerken
- **Provincies**: vervang `data/provinces.geojson` door jouw GeoJSON (eigenschap `name` moet de provincienaam bevatten).
- **Indicatoren**: bewerk `data/profiles.json`. Je kunt ook je Excel opnieuw omzetten en dit JSON overschrijven.
- **Hubs**: bewerk `data/hubs.json`. `lat`/`lon` moeten decimale graden zijn.

> Let op: het Excel-voorbeeld bevat geen kolom met beleidsinstrumenten. In de provincie-pop-up wordt dat vermeld als *Niet beschikbaar in dataset*. Voeg dit later toe aan `profiles.json` als je het hebt, en pas `app.js` eventueel aan voor weergave.

## Licenties & Tiles
De gebruikte basemap is van CARTO (light_nolabels) met OpenStreetMap-data; hou je aan de attributie in de kaart.

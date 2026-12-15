
/* CARTE DES COLLECTES DE TOUS LES CLUBS */

// Initialisation de la carte
const map = L.map("map").setView([48.35, -4.48], 10);

// Fond de carte OpenStreetMap
L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "&copy; OpenStreetMap contributors"
}).addTo(map);

// Groupe contenant les marqueurs
const markersLayer = L.layerGroup().addTo(map);

// Affichage des collectes déclarées
function renderMap() {
    markersLayer.clearLayers();

    const groups = TropheeData.getDeclaredOutingsByZone();

    groups.forEach(group => {
        const marker = L.marker(group.position).addTo(markersLayer);

        // Construction du popup sans injecter de HTML provenant des données
        const popup = document.createElement("div");

        const heading = document.createElement("strong");
        heading.textContent = group.zone;
        popup.appendChild(heading);

        group.outings.forEach(outing => {
            const separator = document.createElement("hr");
            popup.appendChild(separator);

            const club = document.createElement("p");
            club.textContent = outing.clubName;
            popup.appendChild(club);

            const date = document.createElement("p");
            date.textContent = `Date : ${TropheeData.formatDate(outing.date)}`;
            popup.appendChild(date);

            const weight = document.createElement("p");
            weight.textContent =
                `Déchets collectés : ${TropheeData.formatWeight(outing.declaration.weight)}`;
            popup.appendChild(weight);
        });

        marker.bindPopup(popup, { maxWidth: 280, maxHeight: 260 });
    });
}

// Premier affichage
renderMap();

// Actualisation lorsque les données changent
TropheeData.onChange(renderMap);

const DEFAULT_CENTER = [48.35, -4.48];
const DEFAULT_ZOOM = 10;
let popupOpen = false;

map.on("popupopen", () => { popupOpen = true; });

map.on("popupclose", () => {
    popupOpen = false;
    // petit délai : si on ouvre un autre marqueur direct, on ne recentre pas
    setTimeout(() => {
        if (!popupOpen) {
            map.flyTo(DEFAULT_CENTER, DEFAULT_ZOOM);
        }
    }, 50);
});

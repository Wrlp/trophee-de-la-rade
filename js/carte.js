
/* INITIALISATION DE LA CARTE */

const map = L.map('map').setView([48.35, -4.45], 10);

// Fond de carte OpenStreetMap
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors'
}).addTo(map);


/* SORTIES DE DÉMONSTRATION */

// Coordonnées approximatives autour de la rade de Brest
const sorties = [
    {
        club: "Club Nautique de Brest",
        date: "05/12/2026",
        poids: 45,
        latitude: 48.36,
        longitude: -4.48
    },
    {
        club: "Voile de Plougastel",
        date: "08/12/2026",
        poids: 30,
        latitude: 48.34,
        longitude: -4.37
    },
    {
        club: "Club de Camaret",
        date: "12/12/2026",
        poids: 25,
        latitude: 48.28,
        longitude: -4.59
    },
    {
        club: "Club Nautique de Brest",
        date: "14/12/2026",
        poids: 80,
        latitude: 48.39,
        longitude: -4.42
    }
];


/* AJOUT DES MARQUEURS */

sorties.forEach(sortie => {

    const marker = L.marker([
        sortie.latitude,
        sortie.longitude
    ]).addTo(map);

    marker.bindPopup(`
        <strong>${sortie.club}</strong><br>
        Date : ${sortie.date}<br>
        Déchets collectés : <strong>${sortie.poids} kg</strong>
    `);

});

// Le Trophée de la Rade - système central de données
//
// Ce fichier doit être chargé AVANT les autres scripts de la page.
// Toutes les pages passent par l'objet TropheeData : aucune ne lit ni n'écrit
// directement dans le localStorage, ce qui garantit des chiffres identiques
// partout.
//
// Démonstration uniquement : il n'y a pas de serveur, les comptes ne sont pas
// sécurisés. Ne pas utiliser de vrai mot de passe.

const TropheeData = (() => {
    const DATA_KEY = "trophee-rade-donnees";
    const SESSION_KEY = "trophee-rade-session";
    const CHANGE_EVENT = "trophee-rade-changement";

    const DEMO_PASSWORD = "demo1234";

    // ---------------------------------------------------------------
    // Données de départ (à modifier ensemble si besoin)
    // ---------------------------------------------------------------

    // Contributions mensuelles à la cagnotte : total 2 800 €
    const PARTNERS = [
        { name: "Partenaire A", amount: 1200 },
        { name: "Partenaire B", amount: 900 },
        { name: "Partenaire C", amount: 700 }
    ];

    // Position approximative de chaque zone sur la carte : [latitude, longitude]
    const ZONE_POSITIONS = {
        "Brest": [48.380, -4.480],
        "Plougastel-Daoulas": [48.373, -4.370],
        "Roscanvel": [48.315, -4.547],
        "Camaret-sur-Mer": [48.275, -4.596],
        "Le Relecq-Kerhuon": [48.408, -4.397]
    };

    const ZONES = Object.keys(ZONE_POSITIONS);

    const WASTE_TYPES = [
        "Plastique",
        "Métal",
        "Verre",
        "Filets et cordages",
        "Déchets divers"
    ];

    // [nom du club, kg collectés dans le mois, nombre de sorties]
    // 42 clubs fictifs, 1 250 kg au total.
    const DEMO_CLUBS = [
        ["Voile Horizon Plougastel", 168, 10],
        ["Kayak Club des Abers", 142, 9],
        ["Club Nautique de Brest", 125, 8],
        ["Les Pagayeurs du Relecq", 96, 7],
        ["Plongée Passion Camaret", 84, 6],
        ["Aviron de l'Élorn", 72, 6],
        ["Voiles de Roscanvel", 61, 5],
        ["Paddle Rade Aventure", 54, 5],
        ["Les Vieux Gréements Réunis", 47, 4],
        ["Surf Club des Tas de Pois", 41, 4],
        ["Cap Sud Voile", 30, 3],
        ["Les Dauphins de la Rade", 27, 3],
        ["Régates et Compagnie", 25, 3],
        ["Club Kayak du Goulet", 23, 3],
        ["Plongeurs de la Pointe", 21, 2],
        ["Sillage Plougastel", 20, 2],
        ["Les Rameurs du Ponant", 18, 2],
        ["Glisse et Vent", 17, 2],
        ["École de Voile des Embruns", 16, 2],
        ["Nautique Loisirs Kerhuon", 15, 2],
        ["Les Marins d'Eau Salée", 14, 2],
        ["Wing Club Iroise", 13, 2],
        ["Pirogue Armorique", 12, 2],
        ["Les Goélands Voileux", 11, 1],
        ["Club Dériveur du Moulin", 11, 1],
        ["Apnée Finistère Ouest", 10, 1],
        ["Les Copains du Large", 9, 1],
        ["Catamaran Club de l'Anse", 9, 1],
        ["Voile Pour Tous Brest", 8, 1],
        ["Windsurf Camaret", 7, 1],
        ["Les Bernaches", 7, 1],
        ["Pêche Plaisance du Port", 6, 1],
        ["Kayak des Îles", 6, 1],
        ["Les Moussaillons", 5, 1],
        ["Nage en Mer Roscanvel", 4, 1],
        ["Club Motonautique du Fret", 4, 1],
        ["Les Voiles Rouges", 3, 1],
        ["Stand-Up Paddle Moulin Blanc", 3, 1],
        ["Amis du Phare", 2, 1],
        ["Bordée Libre", 2, 1],
        ["Les Hippocampes", 1, 1],
        ["Vent d'Ouest Plaisance", 1, 1]
    ];

    // Compte conseillé pour la démonstration
    const MAIN_CLUB_ID = "club-3";
    const MAIN_CLUB_EMAIL = "club@email.fr";

    // ---------------------------------------------------------------
    // Outils
    // ---------------------------------------------------------------

    const pad = number => String(number).padStart(2, "0");

    // "2026-12-15", en heure locale
    const toDateKey = date =>
        `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

    const getToday = () => toDateKey(new Date());

    // "2026-12"
    const getMonthKey = () => getToday().slice(0, 7);

    const roundWeight = weight => Math.round(weight * 10) / 10;

    const normalizeEmail = email => email.trim().toLowerCase();

    const createId = prefix =>
        `${prefix}-${Date.now()}-${Math.floor(Math.random() * 100000)}`;

    // Évite d'écrire le mot de passe en clair dans le navigateur.
    // Ce n'est PAS une protection : un vrai site le vérifierait sur un serveur.
    function scramble(password) {
        let hash = 5381;
        for (const character of password) {
            hash = (hash * 33 + character.codePointAt(0)) % 4294967296;
        }
        return hash.toString(16);
    }

    // ---------------------------------------------------------------
    // Création des données de démonstration
    // ---------------------------------------------------------------

    function createDemoClubs() {
        return DEMO_CLUBS.map(([name], index) => {
            const id = `club-${index + 1}`;
            return {
                id,
                name,
                email: id === MAIN_CLUB_ID ? MAIN_CLUB_EMAIL : `${id}@demo.fr`,
                contact: "Responsable du club",
                phone: `02 61 91 00 ${pad(index + 1)}`, // numéros fictifs
                members: 15 + (index * 7) % 40,
                password: scramble(DEMO_PASSWORD)
            };
        });
    }

    // Les sorties de démonstration sont toujours placées dans le mois en cours,
    // jamais dans le futur.
    function createDemoOutings() {
        const month = getMonthKey();
        const today = new Date().getDate();
        const dayInMonth = day => `${month}-${pad(Math.min(day, today))}`;
        const outings = [];

        DEMO_CLUBS.forEach(([, totalWeight, count], clubIndex) => {
            const clubId = `club-${clubIndex + 1}`;
            const share = Math.floor(totalWeight / count);

            for (let i = 0; i < count; i++) {
                const isLast = i === count - 1;
                outings.push({
                    id: `demo-${month}-${clubId}-${i + 1}`,
                    clubId,
                    date: dayInMonth(i + 1 + (isLast ? 2 : 0)),
                    zone: ZONES[(clubIndex + i + 1) % ZONES.length],
                    members: 4 + (clubIndex + i) % 7,
                    status: "declared",
                    declaration: {
                        // La dernière sortie prend le reste de la division
                        weight: isLast ? totalWeight - share * (count - 1) : share,
                        type: WASTE_TYPES[(clubIndex + i) % WASTE_TYPES.length],
                        photoName: ""
                    },
                    demo: true
                });
            }
        });

        // Une sortie déjà passée, prête à être déclarée pendant la démonstration
        outings.push({
            id: `demo-${month}-${MAIN_CLUB_ID}-a-declarer`,
            clubId: MAIN_CLUB_ID,
            date: dayInMonth(12),
            zone: "Plougastel-Daoulas",
            members: 6,
            status: "planned",
            declaration: null,
            demo: true
        });

        return outings;
    }

    function createInitialData() {
        return {
            demoMonth: getMonthKey(),
            clubs: createDemoClubs(),
            outings: createDemoOutings()
        };
    }

    // ---------------------------------------------------------------
    // Lecture et écriture dans le localStorage
    // ---------------------------------------------------------------

    function save(data) {
        try {
            localStorage.setItem(DATA_KEY, JSON.stringify(data));
        } catch (error) {
            throw new Error("Le navigateur n'a pas pu enregistrer les données.");
        }
    }

    // Enregistre une modification et prévient les scripts de la page
    function saveAndNotify(data) {
        save(data);
        window.dispatchEvent(new Event(CHANGE_EVENT));
    }

    function load() {
        let data = null;

        try {
            data = JSON.parse(localStorage.getItem(DATA_KEY));
        } catch (error) {
            console.warn("Données illisibles : retour aux données de départ.");
        }

        if (!data || !Array.isArray(data.clubs) || !Array.isArray(data.outings)) {
            data = createInitialData();
            save(data);
        } else if (data.demoMonth !== getMonthKey()) {
            // Nouveau mois : on renouvelle les sorties fictives et on garde
            // tout ce qui a été saisi à la main.
            data.outings = data.outings
                .filter(outing => !outing.demo)
                .concat(createDemoOutings());
            data.demoMonth = getMonthKey();
            save(data);
        }

        return data;
    }

    // Remet la démonstration à zéro (à lancer dans la console du navigateur)
    function reset() {
        localStorage.removeItem(SESSION_KEY);
        saveAndNotify(createInitialData());
    }

    // ---------------------------------------------------------------
    // Comptes et connexion simulée
    // ---------------------------------------------------------------

    function getCurrentClub() {
        const clubId = localStorage.getItem(SESSION_KEY);
        return load().clubs.find(club => club.id === clubId) || null;
    }

    function requireCurrentClub() {
        const club = getCurrentClub();
        if (!club) {
            throw new Error("Vous devez être connecté.");
        }
        return club;
    }

    function login(email, password) {
        const club = load().clubs.find(
            item => item.email === normalizeEmail(email)
        );

        if (!club || club.password !== scramble(password)) {
            throw new Error("Adresse e-mail ou mot de passe incorrect.");
        }

        localStorage.setItem(SESSION_KEY, club.id);
        return club;
    }

    function logout() {
        localStorage.removeItem(SESSION_KEY);
    }

    // Vérifie les informations d'un club et les renvoie nettoyées.
    // clubId : club en cours de modification, absent pour une inscription.
    function checkClubInfo(data, { name, email, contact, phone = "", members }, clubId) {
        const otherClubs = data.clubs.filter(club => club.id !== clubId);
        const cleanName = name.trim();
        const cleanEmail = normalizeEmail(email);
        const memberCount = Number(members);

        if (!cleanName || !cleanEmail || !contact.trim()) {
            throw new Error("Veuillez remplir tous les champs.");
        }
        if (!Number.isInteger(memberCount) || memberCount < 1) {
            throw new Error("Le nombre de membres doit être au moins 1.");
        }
        if (otherClubs.some(club => club.email === cleanEmail)) {
            throw new Error("Un compte existe déjà avec cette adresse e-mail.");
        }
        if (otherClubs.some(
            club => club.name.toLowerCase() === cleanName.toLowerCase()
        )) {
            throw new Error("Un club porte déjà ce nom.");
        }

        return {
            name: cleanName,
            email: cleanEmail,
            contact: contact.trim(),
            phone: phone.trim(),
            members: memberCount
        };
    }

    function register({ password, ...info }) {
        const data = load();
        const cleanInfo = checkClubInfo(data, info);

        if (password.length < 8) {
            throw new Error("Le mot de passe doit contenir au moins 8 caractères.");
        }

        const club = {
            id: createId("club"),
            ...cleanInfo,
            password: scramble(password)
        };

        data.clubs.push(club);
        saveAndNotify(data);
        localStorage.setItem(SESSION_KEY, club.id);
        return club;
    }

    // Modifie le profil du club connecté.
    // Les champs absents de changes gardent leur valeur actuelle.
    function updateProfile(changes) {
        const { id } = requireCurrentClub();
        const data = load();
        const club = data.clubs.find(item => item.id === id);

        Object.assign(club, checkClubInfo(data, { ...club, ...changes }, id));
        saveAndNotify(data);
        return club;
    }

    // ---------------------------------------------------------------
    // Sorties et déclarations
    // ---------------------------------------------------------------

    // Sorties d'un club, de la plus récente à la plus ancienne
    function getOutings(clubId) {
        return load().outings
            .filter(outing => outing.clubId === clubId)
            .reverse()
            .sort((a, b) => b.date.localeCompare(a.date));
    }

    // Sorties d'un club regroupées par zone, pour afficher un marqueur par zone
    function getOutingsByZone(clubId) {
        const outings = getOutings(clubId);
        return ZONES
            .map(zone => ({
                zone,
                position: ZONE_POSITIONS[zone],
                outings: outings.filter(outing => outing.zone === zone)
            }))
            .filter(group => group.outings.length > 0);
    }

    // Collectes déclarées de tous les clubs, regroupées par zone
    function getDeclaredOutingsByZone() {
        const data = load();

        const declaredOutings = data.outings
            .filter(outing =>
                outing.status === "declared" &&
                outing.declaration &&
                ZONE_POSITIONS[outing.zone]
            )
            .map(outing => {
                const club = data.clubs.find(item => item.id === outing.clubId);

                return {
                    ...outing,
                    clubName: club ? club.name : "Club inconnu"
                };
            });

        return ZONES
            .map(zone => ({
                zone,
                position: ZONE_POSITIONS[zone],
                outings: declaredOutings.filter(outing => outing.zone === zone)
            }))
            .filter(group => group.outings.length > 0);
    }

    function addOuting({ date, zone, members }) {
        const club = requireCurrentClub();
        const memberCount = Number(members);

        if (!date || date < getToday()) {
            throw new Error("Choisissez la date du jour ou une date à venir.");
        }
        if (!zone) {
            throw new Error("Choisissez une zone de navigation.");
        }
        if (!Number.isInteger(memberCount) || memberCount < 1) {
            throw new Error("Le nombre de participants doit être au moins 1.");
        }

        const data = load();
        const outing = {
            id: createId("sortie"),
            clubId: club.id,
            date,
            zone,
            members: memberCount,
            status: "planned",
            declaration: null,
            demo: false
        };

        data.outings.push(outing);
        saveAndNotify(data);
        return outing;
    }

    function declareWaste({ outingId, weight, type, photoName = "" }) {
        const club = requireCurrentClub();
        const data = load();
        const outing = data.outings.find(
            item => item.id === outingId && item.clubId === club.id
        );
        const cleanWeight = roundWeight(Number(weight));

        if (!outing) {
            throw new Error("Choisissez une sortie.");
        }
        if (outing.status === "declared") {
            throw new Error("Cette sortie a déjà été déclarée.");
        }
        if (outing.date > getToday()) {
            throw new Error("Cette sortie n'a pas encore eu lieu.");
        }
        if (!Number.isFinite(cleanWeight) || cleanWeight <= 0) {
            throw new Error("Le poids doit être supérieur à 0 kg.");
        }
        if (!type) {
            throw new Error("Choisissez un type de déchets.");
        }

        outing.status = "declared";
        outing.declaration = { weight: cleanWeight, type, photoName };
        outing.demo = false; // saisie réelle : à conserver au mois suivant
        saveAndNotify(data);
        return outing;
    }

    // ---------------------------------------------------------------
    // Statistiques et classement du mois en cours
    // ---------------------------------------------------------------

    // Classement de tous les clubs. Les ex æquo partagent le même rang et un
    // club sans collecte n'est pas classé (rank vaut null).
    function getRanking() {
        const data = load();
        const month = getMonthKey();
        const totals = new Map(
            data.clubs.map(club => [club.id, { weight: 0, outings: 0 }])
        );

        data.outings.forEach(outing => {
            const total = totals.get(outing.clubId);
            if (total && outing.status === "declared" && outing.date.startsWith(month)) {
                total.weight += outing.declaration.weight;
                total.outings += 1;
            }
        });

        const ranking = data.clubs
            .map(club => ({
                clubId: club.id,
                name: club.name,
                weight: roundWeight(totals.get(club.id).weight),
                outings: totals.get(club.id).outings
            }))
            .sort((a, b) => b.weight - a.weight || a.name.localeCompare(b.name, "fr"));

        ranking.forEach((entry, index) => {
            const previous = ranking[index - 1];
            if (entry.weight === 0) {
                entry.rank = null;
            } else if (previous && previous.weight === entry.weight) {
                entry.rank = previous.rank;
            } else {
                entry.rank = index + 1;
            }
        });

        return ranking;
    }

    const getPrizePool = () =>
        PARTNERS.reduce((total, partner) => total + partner.amount, 0);

    function getGlobalStats() {
        const ranking = getRanking();
        return {
            totalWeight: roundWeight(
                ranking.reduce((total, entry) => total + entry.weight, 0)
            ),
            clubCount: ranking.length,
            prizePool: getPrizePool()
        };
    }

    function getClubStats(clubId) {
        const { weight, outings, rank } =
            getRanking().find(entry => entry.clubId === clubId);
        return { weight, outings, rank };
    }

    // Début du mois, dernier jour, et instant où le classement se termine
    function getPeriod() {
        const now = new Date();
        const year = now.getFullYear();
        const month = now.getMonth();
        return {
            start: new Date(year, month, 1),
            lastDay: new Date(year, month + 1, 0),
            end: new Date(year, month + 1, 1)
        };
    }

    // ---------------------------------------------------------------
    // Mise en forme commune à toutes les pages
    // ---------------------------------------------------------------

    const formatWeight = weight =>
        `${weight.toLocaleString("fr-FR", { maximumFractionDigits: 1 })} kg`;

    const formatMoney = amount => `${amount.toLocaleString("fr-FR")} €`;

    const formatDate = dateKey =>
        new Date(`${dateKey}T12:00:00`).toLocaleDateString("fr-FR", {
            day: "numeric",
            month: "long",
            year: "numeric"
        });

    const formatRank = rank => {
        if (rank === null) {
            return "Non classé";
        }
        return rank === 1 ? "1er" : `${rank}e`;
    };

    const formatCount = (count, word) => `${count} ${word}${count > 1 ? "s" : ""}`;

    // Appelle callback quand les données changent, dans cette page ou dans un
    // autre onglet
    function onChange(callback) {
        window.addEventListener(CHANGE_EVENT, () => callback());
        window.addEventListener("storage", event => {
            // key vaut null quand tout le localStorage est vidé
            if ([DATA_KEY, SESSION_KEY, null].includes(event.key)) {
                callback();
            }
        });
    }

    return {
        reset, onChange, getToday,
        login, logout, register, getCurrentClub, updateProfile,
        getOutings, getOutingsByZone, getDeclaredOutingsByZone ,addOuting, declareWaste,
        getRanking, getGlobalStats, getClubStats, getPrizePool, getPeriod,
        formatWeight, formatMoney, formatDate, formatRank, formatCount
    };
})();

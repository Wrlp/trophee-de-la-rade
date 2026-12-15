// Page classement (nécessite data.js)
//
// Identifiants attendus dans classement.html :
//   ranking-list    liste du classement (<table>, <tbody>, <ol>, <ul> ou <div>)
//                   colonnes du tableau : rang, club, sorties, poids
//   prize-pool      montant de la cagnotte
//   countdown       compte à rebours
//   ranking-period  période du classement
//
// Classes disponibles pour le CSS :
//   ranking-item, ranking-current (club connecté), ranking-podium (3 premiers),
//   ranking-position, ranking-club, ranking-outings, ranking-weight

(() => {
    // Nombre de clubs affichés. Le club connecté est ajouté à la fin
    // s'il est plus loin dans le classement.
    const VISIBLE_CLUBS = 10;

    let rankingList = document.getElementById("ranking-list");
    if (rankingList && rankingList.tagName === "TABLE") {
        // On remplit le corps du tableau sans toucher à l'en-tête
        rankingList = rankingList.tBodies[0] || rankingList.createTBody();
    }

    const prizePool = document.getElementById("prize-pool");
    const countdown = document.getElementById("countdown");
    const rankingPeriod = document.getElementById("ranking-period");

    let period = TropheeData.getPeriod();

    function createRow(entry, currentClubId) {
        const parentTag = rankingList.tagName;
        const isTable = parentTag === "TBODY";
        const isList = parentTag === "OL" || parentTag === "UL";

        const row = document.createElement(isTable ? "tr" : isList ? "li" : "div");
        row.className = "ranking-item";
        row.classList.toggle("ranking-current", entry.clubId === currentClubId);
        row.classList.toggle("ranking-podium", entry.rank !== null && entry.rank <= 3);

        const cells = [
            ["ranking-position", TropheeData.formatRank(entry.rank)],
            ["ranking-club", entry.name],
            ["ranking-outings", TropheeData.formatCount(entry.outings, "sortie")],
            ["ranking-weight", TropheeData.formatWeight(entry.weight)]
        ];

        cells.forEach(([className, text]) => {
            const cell = document.createElement(isTable ? "td" : "span");
            cell.className = className;
            cell.textContent = text;
            row.append(cell, " ");
        });

        return row;
    }

    function renderRanking() {
        if (!rankingList) {
            return;
        }

        const ranking = TropheeData.getRanking();
        const club = TropheeData.getCurrentClub();
        const currentClubId = club ? club.id : null;

        const visible = ranking.filter((entry, index) =>
            index < VISIBLE_CLUBS || entry.clubId === currentClubId);

        rankingList.replaceChildren(
            ...visible.map(entry => createRow(entry, currentClubId)));
    }

    function renderPeriod() {
        if (rankingPeriod) {
            const monthAndYear = period.start.toLocaleDateString("fr-FR", {
                month: "long",
                year: "numeric"
            });
            rankingPeriod.textContent =
                `Du 1er au ${period.lastDay.getDate()} ${monthAndYear}`;
        }
    }

    function renderCountdown() {
        if (!countdown) {
            return;
        }

        const seconds = Math.max(0, Math.floor((period.end - new Date()) / 1000));
        const days = Math.floor(seconds / 86400);
        const hours = Math.floor(seconds / 3600) % 24;
        const minutes = Math.floor(seconds / 60) % 60;

        countdown.textContent =
            `${days} j ${hours} h ${minutes} min ${seconds % 60} s`;
    }

    function render() {
        period = TropheeData.getPeriod();
        renderRanking();
        renderPeriod();
        renderCountdown();
        if (prizePool) {
            prizePool.textContent =
                TropheeData.formatMoney(TropheeData.getPrizePool());
        }
    }

    setInterval(() => {
        if (new Date() >= period.end) {
            render(); // le mois est terminé : un nouveau classement commence
        } else {
            renderCountdown();
        }
    }, 1000);

    TropheeData.onChange(render);
    render();
})();

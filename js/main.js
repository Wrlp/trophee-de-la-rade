// Le Trophée de la Rade - chiffres de la page d'accueil (nécessite data.js)

(() => {
    console.log("Bienvenue sur le site du Trophée de la Rade !");

    // Retrouve une statistique grâce à son libellé
    function setStat(label, value) {
        document.querySelectorAll(".statistics .stat").forEach(stat => {
            if (stat.textContent.includes(label)) {
                stat.querySelector("strong").textContent = value;
            }
        });
    }

    function render() {
        const stats = TropheeData.getGlobalStats();
        setStat("Ramassés", TropheeData.formatWeight(stats.totalWeight));
        setStat("Clubs inscrits", stats.clubCount);
        setStat("Dans la cagnotte", TropheeData.formatMoney(stats.prizePool));
    }

    TropheeData.onChange(render);
    render();
})();

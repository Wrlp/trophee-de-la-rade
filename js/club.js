// Espace club : sorties, déclarations et statistiques (nécessite data.js)

(() => {
    // Page réservée aux clubs connectés
    if (!TropheeData.getCurrentClub()) {
        window.location.replace("connexion.html");
        return;
    }

    const outingForm = document.getElementById("outing-form");
    const outingList = document.getElementById("outing-list");
    const outingMessage = document.getElementById("outing-message");
    const outingDate = document.getElementById("outing-date");

    const declarationForm = document.getElementById("declaration-form");
    // const declarationList = document.getElementById("declaration-list");
    const declarationMessage = document.getElementById("declaration-message");
    const declarationSelect = document.getElementById("declaration-outing");

    // ---------------------------------------------------------------
    // Affichage
    // ---------------------------------------------------------------

    function createItem(titleText, lines, outing) {
        const item = document.createElement("article");
        item.className = "outing-item";

        const information = document.createElement("div");
        const title = document.createElement("h3");
        title.textContent = titleText;
        information.appendChild(title);

        lines.forEach(line => {
            const paragraph = document.createElement("p");
            paragraph.textContent = line;
            information.appendChild(paragraph);
        });

        const status = document.createElement("span");
        status.className = `status ${outing.status}`;
        status.textContent = outing.status === "declared" ? "Déclarée" : "Planifiée";

        item.append(information, status);
        return item;
    }

    function showItems(container, items, emptyText) {
        if (items.length === 0) {
            const empty = document.createElement("p");
            empty.textContent = emptyText;
            items = [empty];
        }
        container.replaceChildren(...items);
    }

    // Retrouve une carte de statistique grâce à son libellé
    function setStat(label, value) {
        document.querySelectorAll(".stat-card").forEach(card => {
            if (card.textContent.includes(label)) {
                card.querySelector("strong").textContent = value;
            }
        });
    }

    function renderStats(club) {
        const stats = TropheeData.getClubStats(club.id);

        document.querySelector(".club-welcome h1").textContent =
            `Bienvenue, ${club.name} !`;
        setStat("Déchets collectés", TropheeData.formatWeight(stats.weight));
        setStat("Classement", TropheeData.formatRank(stats.rank));
        setStat("Sorties réalisées", stats.outings);
    }

    function renderOutings(outings) {
        showItems(outingList, outings.map(outing => {
            const date = TropheeData.formatDate(outing.date);
            let lines;

            if (outing.declaration) {
                const { weight, type, photoName } = outing.declaration;
                lines = [`${date} · ${TropheeData.formatWeight(weight)} · ${type}`];
                if (photoName) {
                    lines.push(`Photo jointe : ${photoName}`);
                }
            } else {
                lines = [`${date} · ` +
                    TropheeData.formatCount(outing.members, "participant")];
            }

            return createItem(`Sortie à ${outing.zone}`, lines, outing);
        }), "Aucune sortie pour le moment.");
    }

    // function renderDeclarations(outings) {
    //     const declared = outings.filter(outing => outing.status === "declared");

    //     showItems(declarationList, declared.map(outing => {
    //         const { weight, type, photoName } = outing.declaration;
    //         const lines = [
    //             `${TropheeData.formatDate(outing.date)} · ` +
    //                 `${TropheeData.formatWeight(weight)} · ${type}`
    //         ];
    //         if (photoName) {
    //             lines.push(`Photo jointe : ${photoName}`);
    //         }
    //         return createItem(`Sortie à ${outing.zone}`, lines, outing);
    //     }), "Aucune déclaration pour le moment.");
    // }

    // Seules les sorties non déclarées sont proposées. Celles à venir sont
    // visibles mais ne peuvent pas encore être choisies.
    function renderOutingOptions(outings) {
        const selected = declarationSelect.value;
        const options = outings
            .filter(outing => outing.status === "planned")
            .map(outing => {
                const isUpcoming = outing.date > TropheeData.getToday();
                const option = new Option(
                    `${outing.zone} - ${TropheeData.formatDate(outing.date)}` +
                        (isUpcoming ? " (à venir)" : ""),
                    outing.id
                );
                option.disabled = isUpcoming;
                return option;
            });

        declarationSelect.replaceChildren(
            new Option(
                options.length ? "Choisir une sortie" : "Aucune sortie à déclarer",
                ""
            ),
            ...options
        );

        // Garde le choix en cours s'il est toujours disponible
        if (options.some(option => option.value === selected)) {
            declarationSelect.value = selected;
        }
    }

    function render() {
        const club = TropheeData.getCurrentClub();
        if (!club) {
            // Déconnexion depuis un autre onglet
            window.location.replace("connexion.html");
            return;
        }

        const outings = TropheeData.getOutings(club.id);
        outingDate.min = TropheeData.getToday();

        renderStats(club);
        renderProfile(club);
        renderOutings(outings);
        // renderDeclarations(outings);
        renderOutingOptions(outings);
    }

    // ---------------------------------------------------------------
    // Planifier une sortie
    // ---------------------------------------------------------------

    outingForm.addEventListener("submit", event => {
        event.preventDefault();

        if (!document.getElementById("safety-charter").checked) {
            outingMessage.textContent = "Veuillez accepter la charte de sécurité.";
            return;
        }

        try {
            TropheeData.addOuting({
                date: outingDate.value,
                zone: document.getElementById("outing-zone").value,
                members: document.getElementById("outing-members").value
            });
            outingForm.reset();
            outingMessage.textContent = "Votre sortie a bien été ajoutée !";
        } catch (error) {
            outingMessage.textContent = error.message;
        }
    });

    // ---------------------------------------------------------------
    // Déclarer les déchets collectés
    // ---------------------------------------------------------------

    declarationForm.addEventListener("submit", event => {
        event.preventDefault();

        // Seul le nom de la photo est enregistré : l'image elle-même
        // remplirait trop vite le localStorage.
        const photo = document.getElementById("waste-photo").files[0];

        try {
            TropheeData.declareWaste({
                outingId: declarationSelect.value,
                weight: document.getElementById("waste-weight").value,
                type: document.getElementById("waste-type").value,
                photoName: photo ? photo.name : ""
            });
            declarationForm.reset();
            declarationMessage.textContent =
                "Votre déclaration a bien été ajoutée !";
        } catch (error) {
            declarationMessage.textContent = error.message;
        }
    });


    // ---------------------------------------------------------------
    // Gestion du profil du club
    // ---------------------------------------------------------------

    const profileForm = document.getElementById("profile-form");
    const profileMessage = document.getElementById("profile-message");

    function renderProfile(club) {
        if (!profileForm) return;

        document.getElementById("club-name").value = club.name || "";
        document.getElementById("manager-name").value = club.contact || "";
        document.getElementById("club-email").value = club.email || "";
        document.getElementById("club-phone").value = club.phone || "";
        document.getElementById("club-members").value = club.members || 1;
    }

    if (profileForm) {
        profileForm.addEventListener("submit", event => {
            event.preventDefault();

            try {
                TropheeData.updateProfile({
                    name: document.getElementById("club-name").value,
                    contact: document.getElementById("manager-name").value,
                    email: document.getElementById("club-email").value,
                    phone: document.getElementById("club-phone").value,
                    members: document.getElementById("club-members").value
                });

                profileMessage.textContent = "Profil mis à jour avec succès !";
            } catch (error) {
                profileMessage.textContent = error.message;
            }
        });
    }


    // ---------------------------------------------------------------
    // Déconnexion
    // ---------------------------------------------------------------

    // document.querySelectorAll('a[href="connexion.html"]').forEach(link => {
    //     link.addEventListener("click", () => TropheeData.logout());
    // });

    const logoutButton = document.getElementById("logout-button");
    if (logoutButton) {
        logoutButton.addEventListener("click", () => {
            TropheeData.logout();
        });
    }

    TropheeData.onChange(render);
    render();
})();

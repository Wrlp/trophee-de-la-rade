
// Gestion des onglets Connexion / Inscription

const tabs = document.querySelectorAll(".auth-tab");
const forms = document.querySelectorAll(".auth-form");

tabs.forEach(tab => {
    tab.addEventListener("click", () => {
        tabs.forEach(t => t.classList.remove("active"));
        forms.forEach(form => form.classList.remove("active"));

        tab.classList.add("active");

        document
            .getElementById(tab.dataset.target)
            .classList.add("active");
    });
});

// Démonstration temporaire : aucune création de compte réelle

document.getElementById("login").addEventListener("submit", event => {
    event.preventDefault();

    document.getElementById("login-message").textContent =
        "La connexion sera activée lors de la mise en place du système de comptes.";
});

document.getElementById("register").addEventListener("submit", event => {
    event.preventDefault();

    document.getElementById("register-message").textContent =
        "Le formulaire fonctionne ! La création réelle du compte sera ajoutée ultérieurement.";
});

// Connexion et inscription simulées (nécessite data.js)

(() => {
    // Gestion des onglets Connexion / Inscription

    const tabs = document.querySelectorAll(".auth-tab");
    const forms = document.querySelectorAll(".auth-form");

    function showForm(target) {
        tabs.forEach(tab =>
            tab.classList.toggle("active", tab.dataset.target === target));
        forms.forEach(form =>
            form.classList.toggle("active", form.id === target));
    }

    tabs.forEach(tab => {
        tab.addEventListener("click", () => showForm(tab.dataset.target));
    });

    // Les boutons « Inscrire mon club » mènent à connexion.html#inscription
    function openTabFromUrl() {
        if (window.location.hash === "#inscription") {
            showForm("register");
        }
    }

    window.addEventListener("hashchange", openTabFromUrl);
    openTabFromUrl();

    // Envoi des formulaires

    const getValue = id => document.getElementById(id).value;

    function handleSubmit(formId, messageId, action) {
        document.getElementById(formId).addEventListener("submit", event => {
            event.preventDefault();

            try {
                action();
                window.location.href = "espace-club.html";
            } catch (error) {
                document.getElementById(messageId).textContent = error.message;
            }
        });
    }

    handleSubmit("login", "login-message", () =>
        TropheeData.login(getValue("login-email"), getValue("login-password")));

    handleSubmit("register", "register-message", () =>
        TropheeData.register({
            name: getValue("club-name"),
            email: getValue("register-email"),
            contact: getValue("contact"),
            members: getValue("members"),
            password: getValue("register-password")
        }));
})();

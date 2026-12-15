
// Gestion des sorties du club

const outingForm = document.getElementById("outing-form");
const outingList = document.getElementById("outing-list");
const outingMessage = document.getElementById("outing-message");

outingForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const date = document.getElementById("outing-date").value;
    const zone = document.getElementById("outing-zone").value;
    const members = document.getElementById("outing-members").value;
    const charter = document.getElementById("safety-charter").checked;

    if (!charter) {
        outingMessage.textContent = "Veuillez accepter la charte de sécurité.";
        return;
    }

    const formattedDate = new Date(date + "T12:00:00")
        .toLocaleDateString("fr-FR");

    const outing = document.createElement("article");
    outing.className = "outing-item";

    const information = document.createElement("div");

    const title = document.createElement("h3");
    title.textContent = "Sortie à " + zone;

    const details = document.createElement("p");
    details.textContent = formattedDate + " · " + members + " participants";

    const status = document.createElement("span");
    status.className = "status planned";
    status.textContent = "Planifiée";

    information.appendChild(title);
    information.appendChild(details);

    outing.appendChild(information);
    outing.appendChild(status);

    outingList.prepend(outing);

    outingMessage.textContent = "Votre sortie a bien été ajoutée !";

    outingForm.reset();
});

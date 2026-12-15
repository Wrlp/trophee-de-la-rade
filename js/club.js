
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


// Déclaration des déchets collectés

const declarationForm = document.getElementById("declaration-form");
const declarationList = document.getElementById("declaration-list");
const declarationMessage = document.getElementById("declaration-message");

declarationForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const outing = document.getElementById("declaration-outing").value;
    const weight = document.getElementById("waste-weight").value;
    const type = document.getElementById("waste-type").value;
    const photo = document.getElementById("waste-photo").files[0];

    const declaration = document.createElement("article");
    declaration.className = "outing-item";

    const information = document.createElement("div");

    const title = document.createElement("h3");
    title.textContent = outing;

    const details = document.createElement("p");
    details.textContent = `${weight} kg collectés · ${type}`;

    information.appendChild(title);
    information.appendChild(details);

    if (photo) {
        const photoInfo = document.createElement("p");
        photoInfo.textContent = "Photo jointe : " + photo.name;
        information.appendChild(photoInfo);
    }

    const status = document.createElement("span");
    status.className = "status declared";
    status.textContent = "Déclarée";

    declaration.appendChild(information);
    declaration.appendChild(status);

    declarationList.prepend(declaration);

    declarationMessage.textContent =
        "Votre déclaration a bien été ajoutée !";

    declarationForm.reset();
});

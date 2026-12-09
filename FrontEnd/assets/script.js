// La classe "cache" sert à montrer ou cacher un élément :
// - dans le CSS, chaque règle #élément.cache vaut display: none (l'élément disparaît)
// - dans le JS, classList.add("cache") cache l'élément et classList.remove("cache") l'affiche
// Elle est utilisée pour : le bandeau "Mode édition", le bouton "modifier", les filtres,
// la modale, et ses deux vues (galerie et formulaire d'ajout).


// Sélection des éléments HTML
let projets = []; // Liste de tous les projets, remplie par getWorks()
const gallery = document.querySelector(".gallery");
const filters = document.querySelector(".filters");
const token = localStorage.getItem("token"); // Récupération du token depuis le localStorage
const bandeau = document.querySelector("#mode-edition"); 
const lienLogin = document.querySelector("#lien-login");
const boutonModifier = document.querySelector("#bouton-modifier"); 
const modale = document.querySelector("#modale");
const boutonFermer = document.querySelector("#bouton-fermer");
const vueGalerie = document.querySelector("#vue-galerie");
const vueAjout = document.querySelector("#vue-ajout");
const boutonAjouterPhoto = document.querySelector("#bouton-ajouter-photo");
const boutonRetour = document.querySelector("#bouton-retour");
const galerieModale = document.querySelector(".modale-galerie"); 
const formulaireAjout = document.querySelector("#formulaire-ajout");
const champPhoto = document.querySelector("#fichier-photo");



// Récupération des travaux depuis l'API
async function getWorks() {
  const url = "http://localhost:5678/api/works";
  try {
    const reponse = await fetch(url);
    if (!reponse.ok) {
      throw new Error(`Statut de réponse : ${reponse.status}`);
    }
    projets = await reponse.json();
    afficherGalerie(projets);
  } catch (erreur) {
    console.error(erreur.message);
  }
}
getWorks(); 

function afficherGalerie(liste) { 
  gallery.textContent = "";
  for (let i = 0; i < liste.length; i++) {
    afficherProjet(liste[i]);
  }
}

// Affiche un projet dans la galerie
function afficherProjet(projet) { 
  const figure = document.createElement("figure");
  const image = document.createElement("img");
  image.src = projet.imageUrl;
  image.alt = projet.title;
  const legende = document.createElement("figcaption");
  legende.textContent = projet.title;
  figure.append(image, legende);
  gallery.appendChild(figure);
}

// Affiche le bouton "Tous" pour réinitialiser les filtres
function afficherBoutonTous() {
  const bouton = document.createElement("button");
  bouton.textContent = "Tous";
  bouton.classList.add("active");

  bouton.addEventListener("click", function () {
    filters.querySelector(".active").classList.remove("active");
    bouton.classList.add("active");
    afficherGalerie(projets);
  });
  
  filters.appendChild(bouton);
}
afficherBoutonTous();

// Récupération des catégories depuis l'API
async function getCategories() {
  const url = "http://localhost:5678/api/categories";
  try {
    const reponse = await fetch(url);
    if (!reponse.ok) {
      throw new Error(`Statut de réponse : ${reponse.status}`);
    }

    const categories = await reponse.json();
    for (let i = 0; i < categories.length; i++) {
      afficherCategorie(categories[i]);

      // Ajoute la catégorie dans la liste déroulante du formulaire d'ajout
      const option = document.createElement("option");
      option.value = categories[i].id;
      option.textContent = categories[i].name;
      document.querySelector("#categorie-photo").appendChild(option);
    }
  } catch (erreur) {
    console.error(erreur.message);
  }
}
getCategories();

// Affiche un bouton pour chaque catégorie, qui filtre les projets
function afficherCategorie(categorie) {
  const bouton = document.createElement("button");
  bouton.textContent = categorie.name;

  bouton.addEventListener("click", function () {
    filters.querySelector(".active").classList.remove("active"); 
    bouton.classList.add("active");
    const projetsFiltres = [];
    for (let i = 0; i < projets.length; i++) {
      if (projets[i].categoryId === categorie.id) {
        projetsFiltres.push(projets[i]);
      }
    }
    afficherGalerie(projetsFiltres);
  });

  filters.appendChild(bouton);
}

// LocalStorage : Token
if (token) {
  bandeau.classList.remove("cache"); // Affiche le bandeau si l'utilisateur est connecté
  boutonModifier.classList.remove("cache"); // Affiche le bouton "modifier" si l'utilisateur est connecté
  lienLogin.textContent = "logout";
  filters.classList.add("cache"); // Cache les filtres si l'utilisateur est connecté

  lienLogin.addEventListener("click", function (event) {
    event.preventDefault(); 
    localStorage.removeItem("token"); // Supprime le token du localStorage
    window.location.href = "./index.html";
  });
}


// Modale //

// Vide le formulaire d'ajout : champs et aperçu de la photo
function viderFormulaire() {
  formulaireAjout.reset(); // Vide le fichier, le titre et la catégorie
  // Remet la zone photo comme au départ
  document.querySelector(".zone-photo img").src = "./assets/icons/image.svg";
  document.querySelector(".zone-photo img").alt = "";
  document.querySelector(".zone-photo img").classList.remove("apercu");
  document.querySelector(".zone-photo label").classList.remove("cache");
  document.querySelector(".zone-photo p").classList.remove("cache");
}

// Remet la modale dans son état de départ //
function reinitialiserModale() {
  vueGalerie.classList.remove("cache");
  vueAjout.classList.add("cache");
  boutonRetour.classList.add("cache");
  viderFormulaire();
}

// Affiche les photos dans la modale, avec un bouton poubelle sur chacune
function afficherGalerieModale() {
  galerieModale.textContent = "";
  for (let i = 0; i < projets.length; i++) {
    const figure = document.createElement("figure");

    const image = document.createElement("img");
    image.src = projets[i].imageUrl; 
    image.alt = projets[i].title; 
    image.classList.add("photo-modale");

    const boutonSupprimer = document.createElement("button");
    boutonSupprimer.classList.add("bouton-supprimer");

    boutonSupprimer.addEventListener("click", () => {
      supprimerTravail(projets[i].id);
    });

    const iconePoubelle = document.createElement("img");
    iconePoubelle.src = "./assets/icons/poubelle.svg";
    iconePoubelle.alt = "icone poubelle";

    boutonSupprimer.appendChild(iconePoubelle);
    figure.append(image, boutonSupprimer);
    galerieModale.appendChild(figure);
  }
}

// Ouvre la modale quand on clique sur le bouton "modifier"
boutonModifier.addEventListener("click", function () {
  reinitialiserModale();
  afficherGalerieModale();
  modale.classList.remove("cache");
});

// Ferme la modale quand on clique sur le bouton "X"
boutonFermer.addEventListener("click", function () {
  modale.classList.add("cache");
});

// Ferme la modale quand on clique en dehors de la modale
modale.addEventListener("click", function (event) {
  if (event.target === modale) {
    modale.classList.add("cache");
  }
});

// Supprime un travail dans l'API (le token prouve qu'on est connecté)
async function supprimerTravail(id) {
  const url = `http://localhost:5678/api/works/${id}`;

  try {
    const reponse = await fetch(url, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    if (reponse.ok) {
      await getWorks();
      afficherGalerieModale(); 
    } else {
      alert("Votre projet n'a pas pu être supprimé");
    }

  } catch (erreur) {
    alert("Problème de connexion avec le serveur");
    console.error(erreur.message);
  }
}

// Passer de la galerie au formulaire d'ajout
boutonAjouterPhoto.addEventListener("click", function () {
  vueGalerie.classList.add("cache");
  vueAjout.classList.remove("cache");
  boutonRetour.classList.remove("cache");
});

// Revenir du formulaire à la galerie
boutonRetour.addEventListener("click", function () {
  vueAjout.classList.add("cache");
  vueGalerie.classList.remove("cache");
  boutonRetour.classList.add("cache");
});


// Formulaire d'ajout de photo //

// Soumet le formulaire d'ajout de photo
formulaireAjout.addEventListener("submit", async (event) => {
  event.preventDefault();

  const image = document.querySelector("#fichier-photo").files[0];
  const titre = document.querySelector("#titre-photo").value;
  const categorie = document.querySelector("#categorie-photo").value;

  if (!image || !titre.trim() || !categorie) {
    alert("Veuillez remplir tous les champs.");
    return;
  }
  // Crée un objet FormData pour envoyer les données du formulaire
  const donnees = new FormData();
  donnees.append("image", image);
  donnees.append("title", titre);
  donnees.append("category", categorie);

  try {
    const reponse = await fetch("http://localhost:5678/api/works", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`
      },
      body: donnees
    });

    if (reponse.ok) {
      await getWorks();
      afficherGalerieModale();
      reinitialiserModale();
    } else {
      alert("Votre projet n'a pas pu être ajouté");
    }
  } catch (erreur) {
    alert("Problème de connexion avec le serveur");
    console.error(erreur.message);
  }
});

// Affiche un aperçu de la photo sélectionnée dans le formulaire
champPhoto.addEventListener("change", () => {
  const fichier = champPhoto.files[0];

  if (!fichier) return;// Si aucun fichier n'est sélectionné, on ne fait rien
  
  const apercu = document.querySelector(".zone-photo img");
  apercu.src = URL.createObjectURL(fichier);
  apercu.alt = "Aperçu de la photo sélectionnée";
  // Ajoute la classe "apercu" pour styliser l'image d'aperçu
  apercu.classList.add("apercu");
  document.querySelector(".zone-photo label").classList.add("cache");
  document.querySelector(".zone-photo p").classList.add("cache");
});
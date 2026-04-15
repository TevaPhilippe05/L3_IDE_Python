import {ref} from "vue";

export const categories= ["autoriser/interdire", "limitation du nombre", "méthodes python"]



export const contraintes_val = ref({
  "Break":{
    active : false,
    description : "Interdit l'utilisation de l'instruction break",
    categorie : "autoriser/interdire"
  },
  "Class":{
    active : false,
    description : "Interdit la définition de classes",
    categorie : "autoriser/interdire"
  },
  "Continue":{
    active : false,
    description : "Interdit l'utilisation de continue",
    categorie : "autoriser/interdire"
  },
  "Del":{
    active : false,
    description : "Interdit l'instruction del",
    categorie : "autoriser/interdire"
  },
  "Dictionnaire":{
    active : false,
    description : "Interdit l'utilisation des dictionnaires({}).",
    categorie : "autoriser/interdire"
  },
  "Except":{
    active : false,
    description : "Interdit la gestion des exceptions",
    categorie : "autoriser/interdire"
  },
  "From":{
    active : false,
    description : "Interdit l'importation ciblée",
    categorie : "autoriser/interdire"
  },
  "Global":{
    active : false,
    description : "Interdit l'utilisation de variables globales",
    categorie : "autoriser/interdire"
  },
  "For_in":{
    active : false,
    description : "Interdit l'utilisation d'un IN dans uen boucle for",
    categorie : "autoriser/interdire"
  },
  "If_Boolean": {
    active : false,
    description :"Interdit tout ce qui n'est pas un booléan dans la condition d'une boucle for.",
    categorie : "autoriser/interdire"
  },

  "Import":{
    active : false,
    description : "Interdit les imports",
    categorie : "autoriser/interdire"
  },
  /*"In":{
    active : false,
    description : "Interdit l'opérateur 'in' (l'appartenance)."
  },*/
  "Is":{
    active : false,
    description : "Interdit l'opérateur is",
    categorie : "autoriser/interdire"
  },
  "Lambda":{
    active : false,
    description : "interdit les fonctions anonymes",
    categorie : "autoriser/interdire"
  },
  "Raise":{
    active : false,
    description : "Interdit de lever des exceptions",
    categorie : "autoriser/interdire"
  },
  "Return":{
    active : false,
    description : "Interdit l'utilisation du double return",
    categorie : "limitation du nombre"
  },
  "Yield":{
    active : false,
    description : "Interdit l'utilisation du yield",
    categorie : "autoriser/interdire"
  },
  "Append":{
    active : false,
    description : "Autorise l'utilisation de la méthode append",
    categorie : "méthodes python"
  },
  "Sort":{
    active : false,
    description : "Autorise l'utilisation de la méthode sort",
    categorie : "autoriser/interdire"
  }

});


export const additionnal_contraintes = [
  /*"Constant",
  "Tuple",
  "Set",
  "Slice",
  "Pass",
  "While"*/
]
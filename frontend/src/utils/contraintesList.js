import {ref} from "vue";

export const contraintes_val = ref({
  "Dictionnaire":{
    active : false,
    description : "Interdit l'utilisation des dictionnaires({})."
  },
  "In":{
    active : false,
    description : "Interdit l'opérateur 'in' (l'appartenance)."
  },
  /*"For":{
    active : false,
    description : ""
  },*/
  "Break":{
    active : false,
    description : "Interdit l'utilisation de l'instruction break"
  },
  "Class":{
    active : false,
    description : "Interdit la définition de classes"
  },
  "Continue":{
    active : false,
    description : "Interdit l'utilisation de continue"
  },
  "Del":{
    active : false,
    description : "Interdit l'instruction del"
  },
  "Except":{
    active : false,
    description : "Interdit la gestion des exceptions"
  },
  "From":{
    active : false,
    description : "Interdit l'importation ciblée"
  },
  "Global":{
    active : false,
    description : "Interdit l'utilisation de variables globales"
  },
  "Import":{
    active : false,
    description : "Interdit les imports"
  },
  "Is":{
    active : false,
    description : "Interdit l'opérateur is"
  },
  "Lambda":{
    active : false,
    description : "interdit les fonctions anonymes"
  },
  "Raise":{
    active : false,
    description : "Interdit de lever des exceptions"
  },
  "Yield":{
    active : false,
    description : "Interdit l'utilisation du yield"
  },
  "Return":{
    active : false,
    description : "Interdit l'utilisation du double return"
  },
  "If_Boolean": {
    active : false,
    description :"Interdit tout ce qui n'est pas un booléan dans la condition d'une boucle for."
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
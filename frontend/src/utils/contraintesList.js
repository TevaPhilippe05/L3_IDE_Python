import {ref} from "vue";

export const contraintes_val = ref({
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
  "Dictionnaire":{
    active : false,
    description : "Interdit l'utilisation des dictionnaires({})."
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
  "For_in":{
    active : false,
    description : "Interdit l'utilisation d'un IN dans uen boucle for"
  },
  "If_Boolean": {
    active : false,
    description :"Interdit tout ce qui n'est pas un booléan dans la condition d'une boucle for."
  },

  "Import":{
    active : false,
    description : "Interdit les imports"
  },
  /*"In":{
    active : false,
    description : "Interdit l'opérateur 'in' (l'appartenance)."
  },*/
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
  "Return":{
    active : false,
    description : "Interdit l'utilisation du double return"
  },
  "Yield":{
    active : false,
    description : "Interdit l'utilisation du yield"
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
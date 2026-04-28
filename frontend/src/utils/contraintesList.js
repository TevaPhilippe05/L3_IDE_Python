import {ref} from "vue";

export const categories= ["autoriser/interdire", "limitation du nombre", "méthodes python"]



export const contraintes_val = ref({
  "Break":{
    active : false,
    description : "Interdit l'utilisation de l'instruction break. \nExemple: \n def interdit_break(): \n \tfor i in range(10): \n \t\tif (i ==5) : \n\t\t\t break \n\t\tprint(i) ",
    categorie : "autoriser/interdire"
  },
  "Class":{
    active : false,
    description : "Interdit la définition de classes",
    categorie : "autoriser/interdire"
  },
  "Continue":{
    active : false,
    description : "Interdit l'utilisation de continue.\nExemple interdit:\n\tdef continue():\n\t\tfor i in range(10):\n\t\t\tif i == 5:\n\t\t\t\tcontinue",
    categorie : "autoriser/interdire"
  },
  "Del":{
    active : false,
    description : "Interdit l'instruction del",
    categorie : "autoriser/interdire"
  },
  "Dictionnaire":{
    active : false,
    description : "Interdit l'utilisation des dictionnaires.\nExemple interdit:\n\tdef dictionnaire():\n\t\td = {'a': 1}",
    categorie : "autoriser/interdire"
  },
  "Except":{
    active : false,
    description : "Interdit la gestion des exceptions.\nExemple interdit:\n\tdef except():\n\t\ttry:\n\t\t\tx = 1/0\n\t\texcept:\n\t\t\tpass",
    categorie : "autoriser/interdire"
  },
  "From":{
    active : false,
    description : "Interdit l'importation ciblée.\nExemple interdit:\n\tfrom math import sqrt",
    categorie : "autoriser/interdire"
  },
  "Global":{
    active : false,
    description : "Interdit l'utilisation de variables globales.\nExemple interdit:\n\tx = 0\n\tdef global():\n\t\tglobal x\n\t\tx = 1",
    categorie : "autoriser/interdire"
  },
  "For_in":{
    active : false,
    description : "Interdit 'in' dans une boucle for.\nExemple interdit:\n\tdef for_in():\n\t\tfor i in [1,2,3]:\n\t\t\tprint(i)",
    categorie : "autoriser/interdire"
  },
  "If_Boolean": {
    active : false,
    description :"Interdit un non-booléen dans un if.\nExemple interdit:\n\tdef if_booleen():\n\t\tif 'toto':\n\t\t\tprint('tutu')",
    categorie : "autoriser/interdire"
  },

  "Import":{
    active : false,
    description : "Interdit les imports. \nExemple interdit:\n\timport math",
    categorie : "autoriser/interdire"
  },
  /*"In":{
    active : false,
    description : "Interdit l'opérateur 'in' (l'appartenance)."
  },*/
  "Is":{
    active : false,
    description : "Interdit l'opérateur is. \nExemple interdit:\n\tdef is(x):\n\t\tif x is None:\n\t\t\tprint('nul')",
    categorie : "autoriser/interdire"
  },
  "Lambda":{
    active : false,
    description : "interdit les fonctions anonymes. \nExemple interdit:\n\tdef lambda():\n\t\tdouble = lambda x: x * 2",
    categorie : "autoriser/interdire"
  },
  "Raise":{
    active : false,
    description : "Interdit de lever des exceptions. \nExemple interdit:\n\tdef raise(x):\n\t\traise ValueError('erreur')",
    categorie : "autoriser/interdire"
  },
  "Return":{
    active : false,
    description : "Interdit l'utilisation du double return. \nExemple interdit\n def multi_return(): \n\t i=3\n\t return i \n\t return i+1",
    categorie : "limitation du nombre"
  },
  "Yield":{
    active : false,
    description : "Interdit l'utilisation du yield.\nExemple interdit:\n\t def yield():\n\t\tfor i in range(n):\n\t\t\tyield i*i",
    categorie : "autoriser/interdire"
  },
  "MethodesFichiers":{
    active: false,
    description: "Autorise les méthodes sur les fichiers.\nMéthodes autorisées:\n\tread(), readline(), readlines()\n\twrite(), writelines()\n\tclose()",
    categorie: "méthodes pythons"
  },
  "MethodesListes":{
    active: false,
    description: "Autorise les méthodes sur les listes.\nMéthodes autorisées:\n\tappend(), sort(), insert()\n\tremove(), pop(), index()\n\tcount(), reverse(), clear(), copy()",
    categorie: "méthodes pythons"
  }
  /*
  "Append":{
    active : false,
    description : "Autorise l'utilisation de la méthode append",
    categorie : "méthodes python"
  },
  "Sort":{
    active : false,
    description : "Autorise l'utilisation de la méthode sort",
    categorie : "autoriser/interdire"
  }*/

});


export const additionnal_contraintes = [
  /*"Constant",
  "Tuple",
  "Set",
  "Slice",
  "Pass",
  "While"*/
]
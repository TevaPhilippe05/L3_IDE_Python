import {ref} from "vue";

export const categories= ["Mots clé", "In", "Limitation", "Paradigme Objet", "Dictionnaire"]



export const contraintes_val = ref({
  "Break":{
    active : true,
    description : "Manipulation de l'instruction break. \nExemple: \n def interdit_break(): \n \tfor i in range(10): \n \t\tif (i ==5) : \n\t\t\t break \n\t\tprint(i) ",
    categorie : "Mots clé"
  },
  "Continue":{
    active : false,
    description : "Manipulation de continue.\nExemple interdit:\n\tdef continue():\n\t\tfor i in range(10):\n\t\t\tif i == 5:\n\t\t\t\tcontinue",
    categorie : "Mots clé"
  },
  "Del":{
    active : false,
    description : "Manipulation de l'instruction del",
    categorie : "Mots clé"
  },
  "Except":{
    active : false,
    description : "Manipuler la gestion des exceptions.\nExemple interdit:\n\tdef except():\n\t\ttry:\n\t\t\tx = 1/0\n\t\texcept:\n\t\t\tpass",
    categorie : "Mots clé"
  },
  "Global":{
    active : false,
    description : "Manipuler l'utilisation de variables globales.\nExemple interdit:\n\tx = 0\n\tdef global():\n\t\tglobal x\n\t\tx = 1",
    categorie : "Mots clé"
  },
  "Import":{
    active : false,
    description : "Manipuler les imports.\nExemple interdit:\n\timport math \n ou \n\t from math import sqrt",
    categorie : "Mots clé"
  },
  "if_X_in_":{
    active : true,
    description : "Manipuler l'utilisation de in dans un if .\nExemple interdit:\n\tdef for_in():\n\t\tif i in [1,2,3]:\n\t\t\tprint(trouvé)",
    categorie : "In"
  },
  "for_X_in_":{
    active : true,
    description : "Manipuler l'utilisation de in dans une boucle for.\nExemple interdit:\n\tdef for_in():\n\t\tfor i in [1,2,3]:\n\t\t\tprint(i)",
    categorie : "In"
  },
  "If_Condition": {
    active : true,
    description :"Manipuler le fait d'avoir un non-booléen dans un if.\nExemple interdit:\n\tdef if_booleen():\n\t\tif 'toto':\n\t\t\tprint('tutu')",
    categorie : "Limitation"
  },
  "Is":{
    active : false,
    description : "Manipulation de l'opérateur is. \nExemple interdit:\n\tdef is(x):\n\t\tif x is None:\n\t\t\tprint('nul')",
    categorie : "Mots clé"
  },
  "Fonction_Lambda":{
    active : false,
    description : "Manipuler les fonctions anonymes. \nExemple interdit:\n\tdef lambda():\n\t\tdouble = lambda x: x * 2",
    categorie : "Mots clé"
  },
  "Raise":{
    active : false,
    description : "Manipulation de la levée des exceptions. \nExemple interdit:\n\tdef raise(x):\n\t\traise ValueError('erreur')",
    categorie : "Mots clé"
  },
  "Mutliple_return":{
    active : true,
    description : "Manipuler l'utilisation du double return. \nExemple interdit\n def multi_return(): \n\t i=3\n\t return i \n\t return i+1",
    categorie : "Limitation"
  },
  "Yield":{
    active : false,
    description : "Manipuler l'utilisation du yield.\nExemple interdit:\n\t def yield():\n\t\tfor i in range(n):\n\t\t\tyield i*i",
    categorie : "Mots clé"
  },
  "read":{
    active : true,
    description : "Manipuler la méthode read().\nExemple:\n\tdef f():\n\t\tf = open('fichier.txt', 'r')\n\t\tx = f.read()",
    categorie : "Paradigme Objet",
    sousCategorie : "méthodes fichiers"
  },
  "readline":{
    active : true,
    descriptiontrue: "Manipuler la méthode readline().\nExemple:\n\tdef f():\n\t\tf = open('fichier.txt', 'r')\n\t\tlignes = f.readline()",
    categorie : "Paradigme Objet",
    sousCategorie : "méthodes fichiers"
  },
  "readlines":{
    active : true,
    description : "Manipuler la méthode readlines().\nExemple:\n\tdef f():\n\t\tf = open('fichier.txt', 'r')\n\t\tlignes = f.readlines()",
    categorie : "Paradigme Objet",
    sousCategorie : "méthodes fichiers"
  },
  "write":{
    active : true,
    description : "Manipuler la méthode write().\nExemple:\n\tdef f():\n\t\tf = open('fichier.txt', 'w')\n\t\tf.write('bonjour')",
    categorie : "Paradigme Objet",
    sousCategorie : "méthodes fichiers"
  },
  "writelines":{
    active : true,
    description : "Manipuler la méthode writelines().\nExemple:\n\tdef f():\n\t\tf = open('fichier.txt', 'w')\n\t\tf.writelines(['a', 'b'])",
    categorie : "Paradigme Objet",
    sousCategorie : "méthodes fichiers"
  },
  "close":{
    active : true,
    description : "Manipuler la méthode close().\nExemple:\n\tdef f():\n\t\tf = open('fichier.txt', 'r')\n\t\tf.close()",
    categorie : "Paradigme Objet",
    sousCategorie : "méthodes fichiers"
  },
  "open":{
    active : true,
    description : "Manipuler la méthode open().\nExemple:\n\tdef f():\n\t\tf = open('fichier.txt', 'r')",
    categorie : "Paradigme Objet",
    sousCategorie : "méthodes fichiers"
  },
  "append":{
    active : true,
    description : "Manipuler la méthode append().\nExemple:\n\tdef f():\n\t\tl = [1,2,3]\n\t\tl.append(4)",
    categorie : "Paradigme Objet",
    sousCategorie : ""
  },
  "Tout_paradigme_objet":{
    active : true,
    description : "Manipuler tout ce qui est du paradigme objet",
    categorie : "Paradigme Objet",
    sousCategorie : ""
  }, 
  "Tout_dictionnaire":{
    active : true,
    description : "Manipuler tout ce qui est de la manipulation et définition de dictionnaire",
    categorie : "Dictionnaire",
    sousCategorie : ""
  }

});


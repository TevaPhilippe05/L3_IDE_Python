import {ref} from "vue";

export const categories= ["autoriser/interdire", "limitation du nombre", "méthodes python"]



export const contraintes_val = ref({
  "Break":{
    active : false,
    description : "Interdit l'utilisation de l'instruction break. \nExemple: \n def interdit_break(): \n \tfor i in range(10): \n \t\tif (i ==5) : \n\t\t\t break \n\t\tprint(i) ",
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
  "Global":{
    active : false,
    description : "Interdit l'utilisation de variables globales.\nExemple interdit:\n\tx = 0\n\tdef global():\n\t\tglobal x\n\t\tx = 1",
    categorie : "autoriser/interdire"
  },
  "Import":{
    active : false,
    description : "Interdit les imports.\nExemple interdit:\n\timport math \n ou \n\t from math import sqrt",
    categorie : "autoriser/interdire"
  },
  "In":{
    active : false,
    description : "Interdit l'utilisation de in (sauf i in range).\nExemple interdit:\n\tdef for_in():\n\t\tfor i in [1,2,3]:\n\t\t\tprint(i)",
    categorie : "autoriser/interdire"
  },
  "If_Condition": {
    active : false,
    description :"Interdit un non-booléen dans un if.\nExemple interdit:\n\tdef if_booleen():\n\t\tif 'toto':\n\t\t\tprint('tutu')",
    categorie : "autoriser/interdire"
  },
  "Is":{
    active : false,
    description : "Interdit l'opérateur is. \nExemple interdit:\n\tdef is(x):\n\t\tif x is None:\n\t\t\tprint('nul')",
    categorie : "autoriser/interdire"
  },
  "Fonction_Lambda":{
    active : false,
    description : "interdit les fonctions anonymes. \nExemple interdit:\n\tdef lambda():\n\t\tdouble = lambda x: x * 2",
    categorie : "autoriser/interdire"
  },
  "Raise":{
    active : false,
    description : "Interdit de lever des exceptions. \nExemple interdit:\n\tdef raise(x):\n\t\traise ValueError('erreur')",
    categorie : "autoriser/interdire"
  },
  "Mutliple_return":{
    active : false,
    description : "Interdit l'utilisation du double return. \nExemple interdit\n def multi_return(): \n\t i=3\n\t return i \n\t return i+1",
    categorie : "limitation du nombre"
  },
  "Yield":{
    active : false,
    description : "Interdit l'utilisation du yield.\nExemple interdit:\n\t def yield():\n\t\tfor i in range(n):\n\t\t\tyield i*i",
    categorie : "autoriser/interdire"
  },
  "read":{
    active : true,
    description : "Autorise la méthode read().\nExemple:\n\tdef f():\n\t\tf = open('fichier.txt', 'r')\n\t\tx = f.read()",
    categorie : "méthodes pythons",
    sousCategorie : "méthodes fichiers"
  },
  "readline":{
    active : true,
    descriptiontrue: "Autorise la méthode readline().\nExemple:\n\tdef f():\n\t\tf = open('fichier.txt', 'r')\n\t\tlignes = f.readline()",
    categorie : "méthodes pythons",
    sousCategorie : "méthodes fichiers"
  },
  "readlines":{
    active : true,
    description : "Autorise la méthode readlines().\nExemple:\n\tdef f():\n\t\tf = open('fichier.txt', 'r')\n\t\tlignes = f.readlines()",
    categorie : "méthodes pythons",
    sousCategorie : "méthodes fichiers"
  },
  "write":{
    active : true,
    description : "Autorise la méthode write().\nExemple:\n\tdef f():\n\t\tf = open('fichier.txt', 'w')\n\t\tf.write('bonjour')",
    categorie : "méthodes pythons",
    sousCategorie : "méthodes fichiers"
  },
  "writelines":{
    active : true,
    description : "Autorise la méthode writelines().\nExemple:\n\tdef f():\n\t\tf = open('fichier.txt', 'w')\n\t\tf.writelines(['a', 'b'])",
    categorie : "méthodes pythons",
    sousCategorie : "méthodes fichiers"
  },
  "close":{
    active : true,
    description : "Autorise la méthode close().\nExemple:\n\tdef f():\n\t\tf = open('fichier.txt', 'r')\n\t\tf.close()",
    categorie : "méthodes pythons",
    sousCategorie : "méthodes fichiers"
  },
  "append":{
    active : true,
    description : "Autorise la méthode append().\nExemple:\n\tdef f():\n\t\tl = [1,2,3]\n\t\tl.append(4)",
    categorie : "méthodes pythons",
    sousCategorie : "méthodes listes"
  },
  "sort":{
    active : true,
    description : "Autorise la méthode sort().\nExemple:\n\tdef f():\n\t\tl = [3,1,2]\n\t\tl.sort()",
    categorie : "méthodes pythons",
    sousCategorie : "méthodes listes"
  },
  "insert":{
    active : true,
    description : "Autorise la méthode insert().\nExemple:\n\tdef f():\n\t\tl = [1,2,3]\n\t\tl.insert(0, 0)",
    categorie : "méthodes pythons",
    sousCategorie : "méthodes listes"
  },
  "remove":{
    active : true,
    description : "Autorise la méthode remove().\nExemple:\n\tdef f():\n\t\tl = [1,2,3]\n\t\tl.remove(2)",
    categorie : "méthodes pythons",
    sousCategorie : "méthodes listes"
  },
  "pop":{
    active : true,
    description : "Autorise la méthode pop().\nExemple:\n\tdef f():\n\t\tl = [1,2,3]\n\t\tl.pop()",
    categorie : "méthodes pythons",
    sousCategorie : "méthodes listes"
  },
  "index":{
    active : true,
    description : "Autorise la méthode index().\nExemple:\n\tdef f():\n\t\tl = [1,2,3]\n\t\tl.index(2)",
    categorie : "méthodes pythons",
    sousCategorie : "méthodes listes"
  },
  "count":{
    active : true,
    description : "Autorise la méthode count().\nExemple:\n\tdef f():\n\t\tl = [1,1,2]\n\t\tl.count(1)",
    categorie : "méthodes pythons",
    sousCategorie : "méthodes listes"
  },
  "reverse":{
    active : true,
    description : "Autorise la méthode reverse().\nExemple:\n\tdef f():\n\t\tl = [1,2,3]\n\t\tl.reverse()",
    categorie : "méthodes pythons",
    sousCategorie : "méthodes listes"
  },
  "clear":{
    active : true,
    description : "Autorise la méthode clear().\nExemple:\n\tdef f():\n\t\tl = [1,2,3]\n\t\tl.clear()",
    categorie : "méthodes pythons",
    sousCategorie : "méthodes listes"
  },
  "copy":{
    active : true,
    description : "Autorise la méthode copy().\nExemple:\n\tdef f():\n\t\tl = [1,2,3]\n\t\tl2 = l.copy()",
    categorie : "méthodes pythons",
    sousCategorie : "méthodes listes"
  }
});


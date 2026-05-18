function gererCodePython(code) {
  let res = "";
  for (let i = 0; i < code.length; i++) {
    const carac = code[i];
    if (carac === "\\") {
      res += "\\\\";
    } 
    else if (carac === '"') {
      res += '\\"';
    } 
    else if (carac === "\n") {
      res += "\\n";
    }
    else if (carac === "\r") {
      continue;
    }
    else {
      res += carac;
    }
  }
  return res;
}

/* FONCTIONS POUR BLOQUER LES CONTRAINTES */

function contraintesSimple(motCle, messageErreur){
  /*fonction générique ou on peu bloquer le mot clé avec une simple ast.motClé*/
  return`
        if isinstance(node, ast.${motCle}):
            raise SyntaxError(f"${messageErreur}")`
}

function contrainteMethode(methodesOk){
  return ` 
        if isinstance(node, ast.Call) and isinstance(node.func, ast.Attribute):
            if node.func.attr not in [${methodesOk}]:
                raise SyntaxError(f"Attention !!! :( Appel à la méthode '{node.func.attr}'. ")`;
}

function contrainteExcept(){
  return ` 
        if isinstance(node, (ast.ExceptHandler, ast.Try)):
            raise SyntaxError(f"Attention !!! :(  Tu utilises try/except à la ligne {node.lineno}.")`
}

function contraintefor_X_in_(){
  return`
        if isinstance(node, ast.For):
            ok = False
            if isinstance(node.iter, ast.Call):
                if isinstance(node.iter.func, ast.Name):
                    if node.iter.func.id == 'range':
                        ok = True
            if not ok:
                raise SyntaxError(f"Attention !!! :( Tu ne peux pas mettre in dans une boucle for sauf pour range à la ligne {node.lineno}.")
  `
}

function contrainteif_X_in_() {
  return `
        if isinstance(node, ast.Compare) and any(isinstance(op, ast.In) for op in node.ops):
            raise SyntaxError(f"Utilisation interdite de 'in' à la ligne {node.lineno}.")`
        
}

function contrainteIfBoolean(){
  return`  
        if isinstance(node, ast.If):
            if not estBooleen(node.test):
                raise SyntaxError(f" Attention !!! :( Ton if doit prendre une condition booléenne à la ligne {node.lineno}.")`
}

function contrainteImport(){
  return `
        if isinstance(node, (ast.Import, ast.ImportFrom)):
            raise SyntaxError(f"Attention !!! :( Import interdit à la ligne {node.lineno}.")`
}

function contrainteIs(){
  return `
        if isinstance(node, ast.Compare) and any(isinstance(op, ast.Is) for op in node.ops):
            raise SyntaxError(f"Attention !!! :( Tu utilises is à la ligne {node.lineno}.")`
}

function contrainteReturn(){
  return `
        if isinstance(node, ast.FunctionDef):
            returns = 0
            for n in ast.walk(node):
                if isinstance(n, ast.Return):
                    returns += 1
            if returns > 1:
                raise SyntaxError(f"Attention !!! :( Ta fonction {node.name} contient {returns} return a la place d'un seul.")`
}

function contrainteOpen(){
  return `
        if isinstance(node, ast.Call) and isinstance(node.func, ast.Name) and node.func.id == 'open':
            raise SyntaxError(f"Attention !!! :( Utilisation de open() à la ligne {node.lineno}.")`
}

const all_methodes = [ "read", "readline", "readlines", "write", "writelines", "close", "open", "append"]
const all_methodes_dico = ["keys", "values", "items", "get", "update", "pop", "clear", "copy"]

function methodesInterdites(value_contraintes) {
  if (value_contraintes.Tout_paradigme_objet === true) {
    return null
  }
  const res = []
  for (const nom of all_methodes) {
    if (value_contraintes[nom] === true) res.push(`"${nom}"`)
  }
  if (value_contraintes.Tout_dictionnaire === true) {
    for (const nom of all_methodes_dico) res.push(`"${nom}"`)
  }
  return res.join(",")
}

function contrainteMethode(methodesInterdites){
  return ` 
        if isinstance(node, ast.Call) and isinstance(node.func, ast.Attribute):
            if node.func.attr in [${methodesInterdites}]:
                raise SyntaxError(f"Attention !!! :( Appel à la méthode '{node.func.attr}' interdit.")`;
}


function contraintes(code, value_contraintes) {
  const codeOk = gererCodePython(code);

  let checks = "";
  
  const methodesOk = methodesInterdites(value_contraintes)
  if (value_contraintes.Break === true) {
    checks += contraintesSimple("Break", "Attention !!! :( Utilisation d'un break à la ligne {node.lineno}.");
  }

  if (value_contraintes.Continue === true) {
    checks += contraintesSimple("Continue", "Attention !!! :( Utilisation d'un Continue à la ligne {node.lineno}.");
  }

  if (value_contraintes.Del === true) {
    checks += contraintesSimple("Del", "Attention !!! :( Utilisation d'un Del à la ligne {node.lineno}.");
  }

  if (value_contraintes.Dictionnaire === true) {
    checks += contraintesSimple("Dict", "Attention !!! :( Utilisation d'un dictionnaire à la ligne {node.lineno}.");
  }

  if (value_contraintes.Except === true) {
    checks += contrainteExcept();
  }

  if (value_contraintes.Global === true) {
    checks += contraintesSimple("Global", "Attention !!! :( Utilisation d'une variable globale à la ligne {node.lineno}.");
  }

  if (value_contraintes.If_Condition === true) {  
    checks += contrainteIfBoolean();
  }

  if(value_contraintes.Import === true){
    checks += contrainteImport();
  }
  
  if (value_contraintes.for_X_in_ === true) {
    checks += contraintefor_X_in_();
  }

  if (value_contraintes.if_X_in_ === true) {
    checks += contrainteif_X_in_();
  }

  if (value_contraintes.Is === true) {
    checks += contrainteIs(); 
  }

  if (value_contraintes.Fonction_Lambda === true) {
    checks += contraintesSimple("Lambda", "Attention !!! :( Utilisation de lambda à la ligne {node.lineno}.");
  }

  if (value_contraintes.Raise === true) {
    checks += contraintesSimple("Raise", "Attention !!! :( Utilisation de raise à la ligne {node.lineno}.");
  }

  if (value_contraintes.Mutliple_return === true) {
    checks += contrainteReturn();
  }

  if (value_contraintes.Yield === true) {
    checks += contraintesSimple("Yield", "Attention !!! :( Utilisation de yield à la ligne {node.lineno}.");
  }

  if (value_contraintes.Tout_paradigme_objet === true) {
    const methodesDicoAutorisees = value_contraintes.Tout_dictionnaire !== true 
      ? all_methodes_dico.map(m => `"${m}"`).join(",") 
      : ""
      
    checks += `
        if isinstance(node, ast.Call) and isinstance(node.func, ast.Attribute):
            if node.func.attr not in [${methodesDicoAutorisees}]:
                raise SyntaxError(f"Attention !!! :( Appel de méthode interdit à la ligne {node.lineno}.")`
    checks += contraintesSimple("ClassDef", "Attention !!! :( Définition de classe interdite à la ligne {node.lineno}.")
    checks += contrainteOpen()
  } else {
    if (methodesOk !== null) {
      checks += contrainteMethode(methodesOk)
    }
  }

  if (value_contraintes.Tout_dictionnaire === true) {
    checks += contraintesSimple("Dict", "Attention !!! :( Utilisation d'un dictionnaire à la ligne {node.lineno}.")
  }
  
  return `
import ast

def estBooleen(node):
    if isinstance(node, (ast.Compare, ast.Call)):
        return True
    if isinstance(node, ast.Constant):
        return isinstance(node.value, bool)
    if isinstance(node, ast.UnaryOp) and isinstance(node.op, ast.Not):
        return estBooleen(node.operand)
    if isinstance(node, ast.BoolOp):
        return all(estBooleen(v) for v in node.values)
    return False


estOk = True

def verifier_contraintes(code):
    tree = ast.parse(code)
    for node in ast.walk(tree):
${checks || "        pass"}

error = None

try:
    verifier_contraintes("${codeOk}")
    estOk = True
except SyntaxError as e:
    error = str(e)
    estOk = False
except Exception as e:
    error = str(e)
    estOk = False

(estOk, error)
`;
}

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

function methodesAutorisées(value_contraintes){
  const res = []
  if (value_contraintes.MethodesFichiers == true){
    res.push('"read"', '"readline"', '"readlines"', '"write"', '"writelines"', '"close"')
  }
  if(value_contraintes.MethodesListes == true){
    res.push('"append"', '"sort"', '"insert"', '"remove"', '"pop"', '"index"', '"count"', '"reverse"', '"clear"', '"copy"')
  }

  return res.join(",")
}


function contraintes(code, value_contraintes) {
  const codeOk = gererCodePython(code);

  let checks = "";
  const methodesOk = methodesAutorisées(value_contraintes)

  checks += `
        if isinstance(node, ast.Call) and isinstance(node.func, ast.Attribute):
            if node.func.attr not in [${methodesOk}]:
                raise SyntaxError(f"PROBLEMMMMMMMME !!!!! Appel à la méthode '{node.func.attr}' interdit !")`;

  if (value_contraintes.Break === true) {
    checks += `
        if isinstance(node, ast.Break):
            raise SyntaxError(f"PROBLEMMMMMMMME !!!!! break à la ligne {node.lineno}! Comment oses tu !?")`;
  }

  if (value_contraintes.Class === true) {
    checks += `
        if isinstance(node, ast.ClassDef):
            raise SyntaxError(f"PROBLEMMMMMMMME !!!!! class à la ligne {node.lineno}! Comment oses tu !?")`;
  }

  if (value_contraintes.Continue === true) {
    checks += `
        if isinstance(node, ast.Continue):
            raise SyntaxError(f"PROBLEMMMMMMMME !!!!! continue à la ligne {node.lineno}! Comment oses tu !?")`;
  }

  if (value_contraintes.Del === true) {
    checks += `
        if isinstance(node, ast.Del):
            raise SyntaxError(f"PROBLEMMMMMMMME !!!!! del à la ligne {node.lineno}! Comment oses tu !?")`;
  }

  if (value_contraintes.Dictionnaire === true) {
    checks += `
        if isinstance(node, ast.Dict):
            raise SyntaxError(f"PROBLEMMMMMMMME !!!!! Utilisation d'un dictionnaire à la ligne {node.lineno}! Comment oses tu !?")`;
  }

  if (value_contraintes.Except === true) {
    checks += `
        if isinstance(node, (ast.ExceptHandler, ast.Try)):
            raise SyntaxError(f"PROBLEMMMMMMMME !!!!! try/except/finally à la ligne {node.lineno}! Comment oses tu !?")`;
  }

  if (value_contraintes.For_in === true) {
    checks += `
        if isinstance(node, ast.For):
            ok = False
            if isinstance(node.iter, ast.Call):
                if isinstance(node.iter.func, ast.Name):
                    if node.iter.func.id == 'range':
                        ok = True
            if not ok:
                raise SyntaxError(f"PROBLEMMMMMMMME !!!!! Tu utilises 'in' dans ta boucle for à la ligne {node.lineno}! Comment oses tu !?")`;
  }

  if (value_contraintes.From === true) {
    checks += `
        if isinstance(node, ast.ImportFrom):
            raise SyntaxError(f"PROBLEMMMMMMMME !!!!! from à la ligne {node.lineno}! Comment oses tu !?")`;
  }

  if (value_contraintes.Global === true) {
    checks += `
        if isinstance(node, ast.Global):
            raise SyntaxError(f"PROBLEMMMMMMMME !!!!! global à la ligne {node.lineno}! Comment oses tu !?")`;
  }

  if (value_contraintes.If_Boolean === true) {
    checks += `
        if isinstance(node, ast.If):
            if not estBooleen(node.test):
                raise SyntaxError("PROBLEMMMMMMMME !!!!! Un if ne peut prendre qu'un boolean ! ressaisi toi!")`;
}
  
  if (value_contraintes.Import === true) {
    checks += `
        if isinstance(node, ast.Import):
            raise SyntaxError(f"PROBLEMMMMMMMME !!!!! import à la ligne {node.lineno}! Comment oses tu !?")`;
  }

  if (value_contraintes.In === true) {
    checks += `
        if isinstance(node, ast.Compare) and any(isinstance(op, ast.In) for op in node.ops):
            raise SyntaxError(f"PROBLEMMMMMMMME !!!!! 'in' à la ligne {node.lineno}! Comment oses tu !?")`;
  }

  if (value_contraintes.Is === true) {
    checks += `
        if isinstance(node, ast.Compare) and any(isinstance(op, ast.Is) for op in node.ops):
            raise SyntaxError(f"PROBLEMMMMMMMME !!!!! 'is' à la ligne {node.lineno}! Comment oses tu !?")`;
  }

  if (value_contraintes.Lambda === true) {
    checks += `
        if isinstance(node, ast.Lambda):
            raise SyntaxError(f"PROBLEMMMMMMMME !!!!! lambda à la ligne {node.lineno}! Comment oses tu !?")`;
  }

  if (value_contraintes.Raise === true) {
    checks += `
        if isinstance(node, ast.Raise):
            raise SyntaxError(f"PROBLEMMMMMMMME !!!!! raise à la ligne {node.lineno}! Comment oses tu !?")`;
  }

  if (value_contraintes.Return === true) {
    checks += `
        if isinstance(node, ast.FunctionDef):
            returns = 0
            for n in ast.walk(node):
                if isinstance(n, ast.Return):
                    returns += 1
            if returns > 1:
                raise SyntaxError(f"PROBLEMMMMMMMME !!!!! Ta fonction {node.name} contient {returns} return! Comment oses tu !?")`;
  }

  if (value_contraintes.Yield === true) {
    checks += `
        if isinstance(node, ast.Yield):
            raise SyntaxError(f"PROBLEMMMMMMMME !!!!! yield à la ligne {node.lineno}! Comment oses tu !?")`;
  }

    if (value_contraintes.Yield === true) {
    checks += `
        if isinstance(node, ast.Yield):
            raise SyntaxError(f"PROBLEMMMMMMMME !!!!! yield à la ligne {node.lineno}! Comment oses tu !?")`;
  }



  // CONTRAINTES DISPONIBLES
  if(value_contraintes.Constant === true){
    checks += `
        if isinstance(node, ast.Constant):
          raise SyntaxError(f"PROBLEMMMMMMMME !!!!! Constant à la ligne {node.lineno}! Comment oses tu !?")`;
  }

  if(value_contraintes.Tuple === true){
    checks += `
      if isinstance(node, ast.Tuple):
            raise SyntaxError(f"PROBLEMMMMMMMME !!!!! Tuple à la ligne {node.lineno}! Comment oses tu !?")`;
  }

  if (value_contraintes.Set === true){
    checks += `
        if isinstance(node, ast.Set):
            raise SyntaxError(f"PROBLEMMMMMMMME !!!!! Set à la ligne {node.lineno}! Comment oses tu !?")`;
  }
  if (value_contraintes.Slice === true){
    checks += `
        if isinstance(node, ast.Slice):
            raise SyntaxError(f"PROBLEMMMMMMMME !!!!! Slice à la ligne {node.lineno}! Comment oses tu !?")`;
  }

  if (value_contraintes.Pass === true){
    checks += `
        if isinstance(node, ast.Pass):
            raise SyntaxError(f"PROBLEMMMMMMMME !!!!! Slice à la ligne {node.lineno}! Comment oses tu !?")`;
  }

  if (value_contraintes.While === true){
    checks += `
        if isinstance(node, ast.While):
            raise SyntaxError(f"PROBLEMMMMMMMME !!!!! While à la ligne {node.lineno}! Comment oses tu !?")`;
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

try:
    verifier_contraintes("${codeOk}")
    estOk = True
except SyntaxError as e:
    js_print(f"ERREUR : {e}")
    estOk = False
except Exception:
    estOk = False

estOk
`;
}

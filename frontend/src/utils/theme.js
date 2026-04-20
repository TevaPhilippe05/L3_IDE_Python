import * as monaco from 'monaco-editor';

export const setupTheme = () => {

    monaco.languages.setMonarchTokensProvider('python', {
    tokenizer: {
    root: [

        // parenthèses, crochets, accolades
        [/[()\[\]{}]/, 'delimiter'],

         // définition de fonction
        [/\b(def|class)(\s+)([a-zA-Z_]\w*)/, ['keyword', '', 'function.name']],

        // autres mots-clés Python
        [/\b(def|and|or|not|True|False|None|class|if|else|elif|for|while|return|import|in|from|as|try|except|finally|with|yield|pass|break|continue|raise|lambda|global|nonlocal|assert|del)\b/, 'keyword'],

        // Une partie des fonctions de base python (print, len, range, append, str, etc.)
        [/\b(print|len|range|input|int|float|bool|str|list|dict|set|tuple|sum|min|max|abs|sorted|zip|enumerate)\b/, 'function.base'],

        // reste 
        // [/"""(?:.|\n)*?"""/, 'comment2'],
        [/"""/, { token: 'comment2', next: '@multilineComment' }],
        [/[a-zA-Z_]\w*/, 'identifier'],
        [/\d+/, 'number'],
        [/(".*?")|'.*?'/, 'string'],
        [/#.*$/, 'comment'],
    ],
    multilineComment: [
        [/"""/, { token: 'comment2', next: '@pop' }],
        [/./, 'comment2']
    ]
  }
  });


    monaco.editor.defineTheme('default', {
        base: 'vs',
        inherit: true,
        rules: [
            { token: 'comment', foreground: colorsLight.comment }, 
            { token: 'comment2', foreground: colorsLight.comment2 }, 
            { token: 'string', foreground: colorsLight.string },  
            { token: 'number', foreground: colorsLight.number },  
            { token: 'keyword', foreground: colorsLight.keyword },
            { token: 'function.name', foreground: colorsLight.functionName}, 
            { token: 'identifier', foreground: colorsLight.identifier }, 
            { token: 'function.base', foreground: colorsLight.functionBase }, 
            
            { token: 'delimiter', foreground: colorsLight.delimiter }

        ],
        colors: {
             'editor.background': colorsLight.background,
        }
    });
};

const colorsLight = {
    comment : 'dd0000',   // # commentaire
    comment2 : '00aa00',  // """ commentaire """
    string : '00aa00',    // string
    number : '000000',    // nombres
    keyword : 'ff7700',   // def, import, class, return, for, in, etc.
    functionName : '0000ff', // nom des fonctions après le def : def 'fonction'
    identifier: '000000',    // variables, fonctions etc.
    functionBase: '900090', // print, range, int, float ...
    delimiter: 'ce3a3a',    // (){} etc.
    background : '#FFFFFF'
};

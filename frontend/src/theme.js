import * as monaco from 'monaco-editor';

export const setupTheme = () => {

    monaco.languages.setMonarchTokensProvider('python', {
  tokenizer: {
    root: [
        // def
        [/\b(def|and|or|not)\b/, 'keyword.exception'],

        // autres mots-clés Python
        [/\b(class|if|else|elif|for|while|return|import|in|from|as|try|except|finally|with|yield|pass|break|continue|raise|lambda|global|nonlocal|assert|del)\b/, 'keyword'],

        // true false
        [/\b(True|False|None)\b/, 'boolean'],

        // Une partie des fonctions de base python (print, len, range, append, str, etc.)
        [/\b(print|len|range|input|int|float|str|list|append|remove|reverse|count|split|join|dict|set|tuple|sum|min|max|abs|sorted|zip|enumerate)\b/, 'function.base'],

        // reste 
        [/""".*"""/, 'comment2'],
        [/[a-zA-Z_]\w*/, 'identifier'],
        [/\d+/, 'number'],
        [/".*?"/, 'string'],
        [/#.*$/, 'comment'],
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
            { token: 'identifier', foreground: colorsLight.identifier }, 
            { token: 'keyword.exception', foreground: colorsLight.keywordException },
            { token: 'function.base', foreground: colorsLight.functionBase }, 
            { token: 'boolean', foreground: colorsLight.boolean },

        ],
        colors: {
             'editor.background': colorsLight.background,
        }
    });
};

const colorsLight = {
    comment : '11940f',
    comment2 : '11940f',
    string : '940101',
    number : '4da25b',
    keyword : '871e80',
    identifier: '000000',
    keywordException: '360dd7',
    functionBase: 'af8634',
    boolean: '360dd7',
    background : '#FFFFFF'
};

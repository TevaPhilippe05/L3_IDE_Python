import * as monaco from 'monaco-editor';


export const setupTheme = () => {

  /*  monaco.languages.register({ id: 'pythonCustom' });

    monaco.languages.setMonarchTokensProvider('pythonCustom', {
        tokenizer: {
        root: [
            [/#.*$/, 'comment'],
            [/\b(def|class)\b/, 'keywordDef'],
            [/\b(for|in|return|if|else|elif|while|import|from|as)\b/, 'keyword'],
            [/"[^"]*"/, 'string'],
            [/'[^']*'/, 'string'],
            [/\b\d+(\.\d+)?\b/, 'number'],
            [/\bdef\b/, 'keyword', '@functionDecl'],
            [/\b[A-Za-z_]\w*\b/, 'identifier']
        ],

        functionDecl: [
            [/\b[A-Za-z_]\w*\b/, 'function.name'],             // nom de la fonction
            [/\(([^\)]*)\)/, { token: 'variable.parameter', next: '@pop' }] // paramètres
            ]
        }
    });*/

    monaco.editor.defineTheme('default', {
        base: 'vs',
        inherit: true,
        rules: [
            { token: 'comment', foreground: '11940f' },  // fonctionne
            { token: 'string', foreground: 'c3622d' },  // fonctionne
            { token: 'number', foreground: 'dcb962' },  // fonctionne

            { token: 'keyword', foreground: '871e80' }, // fonctionne

            { token: 'identifier', foreground: '2596be' }, // fonctionne

            { token: 'delimiter', foreground: '000000' },

            { token: 'keyword.control', foreground: 'da2209' },
            { token: 'identifier.function', foreground: 'eb096e' },
            { token: 'variable.parameter', foreground: '65ec89' }
        ],
        colors: {}
    });
};

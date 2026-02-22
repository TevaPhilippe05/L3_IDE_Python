import Editeur from "../composant/Editeur.vue";
import Documentation from "../composant/Documentation.vue";
import Inscription from "../composant/Inscription.vue";

export const routes = [
    {path: '/', component: Editeur},
    {path: '/documentation', component: Documentation},
    {path: '/inscription', component: Inscription}
]
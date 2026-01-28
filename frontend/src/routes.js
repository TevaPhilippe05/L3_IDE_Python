import Editeur from "./Editeur.vue";
import Documentation from "./Documentation.vue";
import Inscription from "./Inscription.vue";

export const routes = [
    {path: '/', component: Editeur},
    {path: '/documentation', component: Documentation},
    {path: '/inscription', component: Inscription}
]
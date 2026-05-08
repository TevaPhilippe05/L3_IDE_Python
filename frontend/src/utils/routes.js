import Editeur from "../composant/Editeur.vue";
import Inscription from "../composant/Inscription.vue";
import GestionGroupe from "../composant/GestionGroupe.vue";
import ContraintesGestion from "../composant/GestionContraintes.vue";

export const routes = [
    {path: '/', component: Editeur},
    {path: '/inscription', component: Inscription},
    {path: '/gestion-groupe', component: GestionGroupe},
    {path: '/contraintes', component: ContraintesGestion}
]
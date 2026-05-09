import Editeur from "../composant/Editeur.vue";
import Inscription from "../composant/Inscription.vue";
import GestionGroupe from "../composant/GestionGroupe.vue";
import EnsembleContraintesGestion from "../composant/GestionEnsembleContraintes.vue";

export const routes = [
    {path: '/', component: Editeur},
    {path: '/inscription', component: Inscription},
    {path: '/gestion-groupe', component: GestionGroupe},
    {path: '/ensemble-contraintes', component: EnsembleContraintesGestion}
]
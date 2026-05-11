import Editeur from "../composant/Editeur.vue";
import Inscription from "../composant/Inscription.vue";
import GestionGroupe from "../composant/GestionGroupe.vue";
import EnsembleContraintesGestion from "../composant/GestionEnsembleContraintes.vue";
import GestionUtilisateurs from "../composant/GestionUtilisateurs.vue";

export const routes = [
    {path: '/', component: Editeur},
    {path: '/inscription', component: Inscription},
    {path: '/gestion-groupe', component: GestionGroupe},
    {path: '/ensemble-contraintes', component: EnsembleContraintesGestion},
    {path: '/gestion-utilisateurs', component: GestionUtilisateurs},
]

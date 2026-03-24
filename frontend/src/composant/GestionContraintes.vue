<template>
  <div>
    <h1>Gestion des Contraintes</h1>
    <button @click="openFrom">+ Créer un groupe</button>

    <div v-if="formOpen">
      <h2 v-if="modifierActiver">Modifier</h2>
      <h2 v-else>Créer un groupe de contraintes</h2>
      <input v-model="groupContraintesName" placeholder="Nom du groupe de contrainte" />
      
      <table>
        <thead>
          <tr>
            <th>Contraintes</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(val, name) in copieContraintes" :key="name">
            <td>{{ name }}</td>
            <td>
              <input
                type="checkbox"
                :id="'contrainte-'+name"
                v-model="copieContraintes[name]"
              />
            </td>
          </tr>
        </tbody>
      </table>

      <button @click="afficherContraintes = !afficherContraintes">+ Ajouter une contrainte</button>
      <div v-if="afficherContraintes">
        <p>Cliquez sur une contrainte pour l'ajouter :</p>
        <ul>
          <li
            v-for="nom in contraintesDisponibles"
            :key="nom"
            @click="ajouterContrainte(nom)"
            style="cursor: pointer;"
          >
            {{ nom }}
          </li>
        </ul>
        <p v-if="contraintesDisponibles.length === 0">Toutes les contraintes sont ajoutées.</p>
      </div>

      <button @click="fermerFormulaire">Fermer</button>
      <button @click="enregistrer">Sauvegarder</button>
    </div>

    <p v-if="groupes.length === 0">Aucun groupe de contraintes créé.</p>

    <div v-for="groupe in groupes" :key="groupe.id_constraint">
      <h3>{{ groupe.group_name }}</h3>
      <button @click="editer(groupe)">Modifier</button>
      <button @click="supprimer(groupe.id_constraint)">Supprimer</button>
      
      <ul>
        <li v-for="(val, name) in parseContraintes(groupe.lvl_constraint)" :key="name">
          <span v-if="val">{{ name }} : Oui</span>
          <span v-else>{{ name }} : Non</span>
        </li>
      </ul>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { getAllContraintes, addContraintes, modifyContraintes, deleteContraintes } from '../utils/getData.js'
import { contraintes_val, additionnal_contraintes } from '../utils/contraintesList.js'

const groupes = ref([])
const formOpen = ref(false)
const modifierActiver = ref(false)
const groupContraintesName = ref('')
const idGroupe = ref(null)
const afficherContraintes = ref(false)

const copieContraintes = reactive({})
for (const i in contraintes_val.value) {
  copieContraintes[i] = false
}

const contraintesDisponibles = computed(() =>
  additionnal_contraintes.filter(nom => !(nom in copieContraintes))
)

function ajouterContrainte(nom) {
  copieContraintes[nom] = false
  afficherContraintes.value = false
}

async function chargerGroupes() {
  const data = await getAllContraintes()
  groupes.value = data.data
}

function parseContraintes(lvl) {
  //On récupère le json pour le mettre au format js. Si il est vide on renvoie vide. 
  try { return JSON.parse(lvl) } catch { return {} }
}

function openFrom() {
  modifierActiver.value = false
  idGroupe.value = null
  groupContraintesName.value = ''
  afficherContraintes.value = false
  Object.keys(copieContraintes).forEach(k => delete copieContraintes[k])
  for (const i in contraintes_val.value) {
    copieContraintes[i] = false
  }
  formOpen.value = true
}

function fermerFormulaire() {
  formOpen.value = false
  afficherContraintes.value = false
}

function editer(groupe) {
  modifierActiver.value = true
  idGroupe.value = groupe.id_constraint
  groupContraintesName.value = groupe.nom_constraint
  afficherContraintes.value = false
  const parsed = parseContraintes(groupe.lvl_constraint)
  Object.keys(copieContraintes).forEach(k => delete copieContraintes[k])
  for (const i in contraintes_val.value) {
    copieContraintes[i] = false
  }
  Object.assign(copieContraintes, parsed)
  formOpen.value = true
}

async function enregistrer() {
  if (!groupContraintesName.value.trim()) return alert('Veuillez entrer un nom')
  const lvl_contraintes = JSON.stringify({ ...copieContraintes })
  let data
  if (modifierActiver.value){
    data = await modifyContraintes(idGroupe.value, groupContraintesName.value, lvl_contraintes)
  }else{
    data = await addContraintes(groupContraintesName.value, lvl_contraintes)
  }
  if (data.success){
    fermerFormulaire()
    chargerGroupes()
  }
}

async function supprimer(id_constraint) {
  const ok = confirm('Supprimer ce groupe ?');
  let data = null;
  if (ok){
    data = await deleteContraintes(id_constraint)
  }
  if (data?.success){
    chargerGroupes()
  } 
}

onMounted(chargerGroupes)
</script>
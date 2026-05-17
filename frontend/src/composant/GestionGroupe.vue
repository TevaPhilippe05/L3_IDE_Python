<template>
  <div class="gestion">
    <h1>Gestion des groupes</h1>

    <!-- Créer un groupe -->
    <div class="create-card">
      <h2>Créer un groupe</h2>
      <div class="create-form">
        <input v-model="newNom" placeholder="Nom du groupe" @keyup.enter="createGroup" />
        <input v-model="newCle" placeholder="Clé d'inscription" @keyup.enter="createGroup" />
        <button @click="createGroup" :disabled="!newNom.trim() || !newCle.trim()">Créer</button>
      </div>
      <p v-if="createError" class="error">{{ createError }}</p>
    </div>


    <div v-if="groupEnEdit" class="divModification">
      <div class="Modification">
        <h2>Modifier le groupe</h2>
        <div class="create-form">
          <input v-model="editNom" placeholder="Nom du groupe" @keyup.enter="saveEdit" />
          <input v-model="editCle" placeholder="Clé d'inscription" @keyup.enter="saveEdit" />
        </div>
        <p v-if="editError" class="error">{{ editError }}</p>
        <div class="footer">
          <button @click="saveEdit" :disabled="!editNom.trim() || !editCle.trim()" class="btn-add btn-small">Enregistrer</button>
          <button class="btn-small" @click="closeEdit">Annuler</button>
        </div>
      </div>
    </div>

    <div v-if="contraintesVues" class="divModification">
      <div class="Modification">
        <h2>Détail des contraintes</h2>
        <div class="contraintes_div">
        <div v-for="(contraintes, categorie) in contraintesDetail" :key="categorie">
          <div class="categorieHeader" @click="toggleDetailCategorie(categorie)">
            <strong>{{ categorie }}</strong>
            <span>{{ detailCategorieOuverte[categorie] !== false ? '▲' : '▼' }}</span>
          </div>
          <ul v-if="detailCategorieOuverte[categorie] !== false" class="contraintes-detail">
            <li v-for="c in contraintes" :key="c.nom" :title="c.description">
              {{ c.nom }}
            </li>
          </ul>
        </div>
        </div>
        <p v-if="Object.keys(contraintesDetail).length === 0" class="empty-item">Aucune contrainte activée.</p>
        <div class="footer">
          <button class="btn-small" @click="contraintesVues = false">Fermer</button>
        </div>
      </div>
    </div>

    <div v-if="touchMembres" class="divModification">
      <div class="Modification">
        <h2>Gérer les membres — {{ groupEnEdition?.nom }}</h2>
        <div class="contraintesColonnes">
          <div class="colonne">
            <h3>Membres</h3>
            <ul>
              <li
                v-for="m in membresActuels"
                :key="m.id_user"
                :class="selectedARetirer.includes(m.id_user) && 'selected'"
                @click="retirer(m.id_user)"
              >
                {{ m.user_nom }}
              </li>
              <li v-if="membresActuels.length === 0" class="empty-item">Aucun membre</li>
            </ul>
          </div>
          <div class="btnContraintes">
            <button @click="retirerMembres" :disabled="selectedARetirer.length === 0">Retirer</button>
            <button @click="ajouterMembres" :disabled="selectedAAjouter.length === 0">Ajouter</button>
          </div>
          <div class="colonne">
            <h3>Étudiants disponibles</h3>
            <input v-model="rechercheMembre" placeholder="Chercher un élève" class="search" />
            <ul>
              <li
                v-for="u in elevesFiltres"
                :key="u.id"
                :class="selectedAAjouter.includes(u.id) && 'selected'"
                @click="ajouter(u.id)"
              >
                {{ u.nom }}
              </li>
              <li v-if="elevesFiltres.length === 0" class="empty-item">Aucun</li>
            </ul>
          </div>
        </div>

        <div class="footer">
          <button class="btn-delete" @click="purgeGroup(groupEnEdition)">Purger</button>
          <button class="btn-small" @click="closeMembres">Fermer</button>
        </div>
      </div>
    </div>

    <!-- Liste des groupes -->
    <div class="groups-list">
      <p v-if="groups.length === 0" class="empty">Aucun groupe.</p>

      <div v-for="group in groups" :key="group.id" class="group-card">
        <div class="group-header" @click="toggleGroup(group.id)">
          <div class="group-title">
            <span class="group-nom">{{ group.nom }}</span>
            <span class="group-cle">Clé : <strong>{{ group.cle }}</strong></span>
          </div>
            <button class="btn-edit" @click.stop="ouvrirEdit(group)">Modifier</button>
            <button class="btn-delete" @click.stop="demanderSuppression(group.id)">Supprimer</button>
        </div>

        <div v-if="openGroupId === group.id" class="group-body">
          <!-- Membres -->
          <div class="section">
            <h3>Membres ({{ getMembres(group.id).length }})</h3>
            <button class="btn-small btn-add" @click="ouvrirMembres(group)">Gérer membres</button>
          </div>

          <!-- Groupe de contraintes -->
          <div class="section">
            <h3>Ensemble de contraintes</h3>
            <div class="contraintes-row">
              <select @change="assignConstraints(group.id, $event.target.value)">
                <option value="">-- Aucune contrainte --</option>
                <option
                  v-for="c in constraints"
                  :key="c.id_constraint"
                  :value="c.id_constraint"
                  :selected="c.id_constraint == group.id_constraint"
                >
                  {{ c.nom_constraint }}
                </option>
              </select>
              <button v-if="group.id_constraint" class="btn-small btn-voir" @click="voirContraintes(group)">👁</button>
            </div>
          </div>

          <!-- Ajouter un utilisateur -->
          <div class="section">
          </div>
        </div>
      </div>
    </div>
  </div>

  <Teleport to="body">
    <div v-if="groupeASupprimer" class="overlay" @click="annulerSuppression">
      <div class="popup" @click.stop>
        <div class="headerPopup">
          <p>Respect Algo</p>
          <button @click="annulerSuppression"><img src="/rss/close_icone.png" /></button>
        </div>
        <div class="contenuPopup">
          <img src="/rss/info_blue_icone.png" />
          <div class="textePopupDelete">
            <p>Êtes-vous sûr(e) de vouloir supprimer "{{ groupeASupprimer.nom }}" ?</p>
          </div>
        </div>
        <div class="footerPopup">
          <button @click="confirmerSuppression" class="buttonDefault">Supprimer définitivement</button>
          <button @click="annulerSuppression">Annuler</button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { ref, computed, onMounted } from "vue"
import { getAllContraintes } from '../utils/getData.js'
import { contraintes_val } from '../utils/contraintesList.js'

const API = import.meta.env.VITE_API_URL

const groups = ref([])
const users = ref([])
const memberships = ref([])
const constraints = ref([])

const openGroupId = ref(null)
const newNom = ref("")
const newCle = ref("")
const createError = ref("")
const selectedUserId = ref("")
const groupeASupprimer = ref(null)

const contraintesVues = ref(false)
const contraintesDetail = ref([])
const detailCategorieOuverte = ref({})

const groupEnEdit = ref(null)
const editNom = ref("")
const editCle = ref("")
const editError = ref("")

const touchMembres = ref(false)
const groupEnEdition = ref(null)
const selectedARetirer = ref([])
const selectedAAjouter = ref([])
const rechercheMembre = ref("")

const membresActuels = computed(() => {
  if (!groupEnEdition.value){
    return []
  }
  return getMembres(groupEnEdition.value.id)
})


const elevesFiltres = computed(() => {
  if (!groupEnEdition.value){
    return []
  } 
  const nonMembres = getNonMembres(groupEnEdition.value.id)
  if (!rechercheMembre.value.trim()) {
    return nonMembres
  }
  const filtre = rechercheMembre.value.trim().toLowerCase()
  return nonMembres.filter(u => u.nom.toLowerCase().includes(filtre))
})


function retirer(id) {
  const idx = selectedARetirer.value.indexOf(id)
  if (idx === -1) selectedARetirer.value.push(id)
  else selectedARetirer.value.splice(idx, 1)
}


function ajouter(id) {
  const idx = selectedAAjouter.value.indexOf(id)
  if (idx === -1) {
    selectedAAjouter.value.push(id)
  }
  else{
    selectedAAjouter.value.splice(idx, 1)
  } 
}


async function ajouterMembres() {
  for (const id of selectedAAjouter.value) {
    await fetch(`${API}/users_groups.php`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id_user: id, id_group: groupEnEdition.value.id })
    })
  }
  selectedAAjouter.value = []
  rechercheMembre.value = ""
  await loadMemberships()
}

async function retirerMembres() {
  for (const id of selectedARetirer.value) {
    await fetch(`${API}/users_groups.php`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id_user: id, id_group: groupEnEdition.value.id })
    })
  }
  selectedARetirer.value = []
  await loadMemberships()
}


async function purgeGroup(group) {
  const membres = getMembres(group.id)
  for (const m of membres) {
    await removeUser(m.id_user, group.id)
  }
  await loadMemberships()
}


function ouvrirMembres(group) {
  groupEnEdition.value = group
  selectedARetirer.value = []
  selectedAAjouter.value = []
  rechercheMembre.value = ""
  touchMembres.value = true
}

function closeMembres() {
  touchMembres.value = false
  groupEnEdition.value = null
}

function voirContraintes(group) {
  const contrainte = constraints.value.find(c => c.id_constraint == group.id_constraint)
  if (!contrainte) return
  try {
    const parsed = JSON.parse(contrainte.lvl_constraint)
    const res = {}
    for (const [k, v] of Object.entries(parsed)) {
      const isActive = typeof v === 'object' ? v.active : v
      if (!isActive) continue
      const categorie = contraintes_val.value[k]?.categorie ?? 'Autre'
      if (!res[categorie]) res[categorie] = []
      res[categorie].push({ nom: k, description: contraintes_val.value[k]?.description ?? "" })
    }
    contraintesDetail.value = res
  } catch { contraintesDetail.value = {} }
  contraintesVues.value = true
}

function toggleDetailCategorie(categorie) {
  if (detailCategorieOuverte.value[categorie] === undefined) {
    detailCategorieOuverte.value[categorie] = false
  } else {
    detailCategorieOuverte.value[categorie] = !detailCategorieOuverte.value[categorie]
  }
}

function ouvrirEdit(group) {
  groupEnEdit.value = group
  editNom.value = group.nom
  editCle.value = group.cle
  editError.value = ""
}

function closeEdit() {
  groupEnEdit.value = null
}

async function saveEdit() {
  editError.value = ""
  if (!editNom.value.trim() || !editCle.value.trim()) return

  const doublon = groups.value.some(
    g => g.nom.toLowerCase() === editNom.value.trim().toLowerCase() && g.id !== groupEnEdit.value.id
  )
  if (doublon) {
    editError.value = "Un groupe avec ce nom existe déjà !"
    return
  }

  const res = await fetch(`${API}/groups.php`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      id: groupEnEdit.value.id,
      nom: editNom.value.trim(),
      cle: editCle.value.trim(),
      id_constraint: groupEnEdit.value.id_constraint ?? null
    })
  })
  const data = await res.json()
  if (data.success) {
    closeEdit()
    await loadGroups()
  } else {
    editError.value = data.error
  }
}

onMounted(async () => {
  await Promise.all([loadGroups(), loadUsers(), loadMemberships(), loadConstraints()])
})

async function loadGroups() {
  const res = await fetch(`${API}/groups.php`)
  const data = await res.json()
  groups.value = data.data
}

async function loadUsers() {
  const res = await fetch(`${API}/users.php`)
  const data = await res.json()
  users.value = data.data
}

async function loadMemberships() {
  const res = await fetch(`${API}/users_groups.php`)
  const data = await res.json()
  memberships.value = data.data
}

async function loadConstraints() {
  const data = await getAllContraintes()
  if (data && data.success) constraints.value = data.data
}

async function assignConstraints(groupId, idConstraint) {
  const res = await fetch(`${API}/groups.php`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id: groupId, id_constraint: idConstraint })
  })
  const data = await res.json()
  if (data.success) await loadGroups()
}

function toggleGroup(id) {
  openGroupId.value = openGroupId.value === id ? null : id
  selectedUserId.value = ""
}

function getMembres(groupId) {
  return memberships.value.filter(m => m.id_group == groupId)
}

function getNonMembres(groupId) {
  const memberIds = new Set(getMembres(groupId).map(m => Number(m.id_user)))
  return users.value.filter(u => !memberIds.has(Number(u.id)) && !Number(u.enseignant))
}

async function createGroup() {
  createError.value = ""
  if (!newNom.value.trim() || !newCle.value.trim()) return

  const doublon = groups.value.some(
    g => g.nom.toLowerCase() === newNom.value.trim().toLowerCase()
  )
  if (doublon) {
    createError.value = "Un groupe avec ce nom existe déjà !"
    return
  }

  const res = await fetch(`${API}/groups.php`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ nom: newNom.value.trim(), cle: newCle.value.trim() })
  })
  const data = await res.json()
  if (data.success) {
    newNom.value = ""
    newCle.value = ""
    await loadGroups()
  } else {
    createError.value = data.error
  }
}

function demanderSuppression(id) {
  groupeASupprimer.value = groups.value.find(g => g.id === id) ?? null
}

function annulerSuppression() {
  groupeASupprimer.value = null
}

async function confirmerSuppression() {
  const id = groupeASupprimer.value.id
  groupeASupprimer.value = null
  const res = await fetch(`${API}/groups.php`, {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id })
  })
  const data = await res.json()
  if (data.success) {
    if (openGroupId.value === id) openGroupId.value = null
    await Promise.all([loadGroups(), loadMemberships()])
  }
}

async function addUser(groupId) {
  if (!selectedUserId.value) return
  const res = await fetch(`${API}/users_groups.php`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id_user: selectedUserId.value, id_group: groupId })
  })
  const data = await res.json()
  if (data.success) {
    selectedUserId.value = ""
    await loadMemberships()
  }
}

async function removeUser(userId, groupId) {
  const res = await fetch(`${API}/users_groups.php`, {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id_user: userId, id_group: groupId })
  })
  const data = await res.json()
  if (data.success) await loadMemberships()
}
</script>

<style scoped>
.gestion {
  padding: 30px;
  max-width: 800px;
  margin: 0 auto;
}

h1 { 
  margin-bottom: 24px; 
}

.create-card {
  background: #f5f5f5;
  border: 1px solid #ddd;
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 30px;
}

.create-card h2 { 
  margin: 0 0 14px; 
  font-size: 1rem; 
}

.create-form {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.create-form input {
  flex: 1;
  min-width: 150px;
  padding: 7px 10px;
  border: 1px solid #ccc;
  border-radius: 4px;
  font-size: 0.95rem;
}

.create-form button {
  padding: 7px 16px;
  border: none;
  border-radius: 4px;
  background: #333;
  color: white;
  cursor: pointer;
  font-size: 0.95rem;
}

.create-form button:disabled { 
  opacity: 0.4; 
  cursor: default; 
}

.error { 
  color: red; 
  margin-top: 8px; 
  font-size: 0.9rem; 
}

.empty { 
  color: #888; 
  font-style: italic; 
}


.divModification {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
}

.Modification {
  background: white;
  border-radius: 10px;
  padding: 30px;
  width: 700px;
  max-width: 95vw;
  height: 500px;        
  display: flex;
  flex-direction: column;
  gap: 18px;
  overflow: hidden;
}

.Modification h2 { margin: 0; }

.footer {
  display: flex;
  gap : 20px;
  justify-content: flex-end;
}

.contraintesColonnes {
  display: flex;
  gap: 12px;
  align-items: center;
}

.colonne {
  flex: 1;
  border: 1px solid #ccc;
  border-radius: 6px;
  padding: 10px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.colonne h3 {
  margin: 0;
  font-size: 0.9rem;
  color: #555;
  border-bottom: 1px solid #eee;
  padding-bottom: 6px;
}

.search {
  padding: 5px 8px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 0.85rem;
  width: 100%;
  box-sizing: border-box;
}

.colonne ul {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
  max-height: 220px;
  overflow-y: auto;
}

.colonne li {
  padding: 6px 10px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.9rem;
  user-select: none;
}

.colonne li:hover { 
  background: #f0f0f0; 
}

.colonne li.selected { 
  background: #d0e8ff; 
  font-weight: 600;
}

.btnContraintes {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.btnContraintes button {
  padding: 8px 14px;
  border: 1px solid #ccc;
  border-radius: 5px;
  background: white;
  cursor: pointer;
  font-size: 0.85rem;
  white-space: nowrap;
}

.btnContraintes button:hover:not(:disabled) { 
  background: #f0f0f0; 
}
.btnContraintes button:disabled { 
  opacity: 0.4; cursor: default; 
}

.contraintes-detail {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.contraintes-detail li {
  padding: 6px 10px;
  font-size: 0.9rem;
  border-radius: 4px;
  background: #f9f9f9;
}

.categorieHeader {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 6px 10px;
  background: #f5f5f5;
  border-radius: 4px;
  cursor: pointer;
  user-select: none;
  margin-bottom: 4px;
}

.contraintes_div{
  flex: 1;
  max-height: 400px;
  overflow-y: auto;
}

.groups-list { 
  display: flex; 
  flex-direction: column; 
  gap: 12px; 
}

.group-card {
  border: 1px solid #ddd;
  border-radius: 8px;
  overflow: hidden;
}

.group-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 18px;
  background: #fafafa;
  cursor: pointer;
  user-select: none;
}

.group-header:hover { 
  background: #f0f0f0; 
}

.group-title { 
  display: flex; 
  gap: 20px; 
  align-items: center; 
}

.group-nom { 
  font-weight: 600; 
  font-size: 1rem; 
}

.group-cle {
  font-size: 0.9rem; 
  color: #555;
}

.btn-edit {
  padding: 5px 12px;
  background: white;
  color: #333;
  border: 1px solid #aaa;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.85rem;
}

.btn-edit:hover {
  background: #f0f0f0;
}

.btn-delete {
  padding: 5px 12px;
  background: #c0392b;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.85rem;
}

.group-body {
  padding: 16px 18px;
  border-top: 1px solid #eee;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.section h3 {
  margin: 0 0 10px; 
  font-size: 0.95rem; 
  color: #333; 
}

.membres-list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.membres-list li {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 6px 10px;
  background: #f9f9f9;
  border-radius: 4px;
  font-size: 0.9rem;
}

.empty-item { 
  color: #999; 
  font-style: italic; 
}

.contraintes-row {
  display: flex;
  align-items: center;
  gap: 10px;
}

.contraintes-row select {
  flex: 1;
  padding: 7px 10px;
  border: 1px solid #ccc;
  border-radius: 4px;
  font-size: 0.9rem;
}

.add-user-row { 
  display: flex; 
  gap: 10px; 
  align-items: center; 
}

.add-user-row select {
  flex: 1;
  padding: 7px 10px;
  border: 1px solid #ccc;
  border-radius: 4px;
  font-size: 0.9rem;
}

.btn-small {
  padding: 5px 12px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.85rem;
  background: #c0392b;
  color: white;
}

.btn-add { 
  background: #27ae60; 
  color: white; 
}

.btn-add:disabled {
  opacity: 0.4; 
  cursor: default; 
}

.btn-remove { 
  background: #e74c3c; 
  color: white; 
}

.btn-voir {
  background: white; 
  border: 1px solid #ccc; 
  color: black 
}

</style>
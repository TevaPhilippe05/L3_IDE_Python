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

    <!-- Liste des groupes -->
    <div class="groups-list">
      <p v-if="groups.length === 0" class="empty">Aucun groupe.</p>

      <div v-for="group in groups" :key="group.id" class="group-card">
        <div class="group-header" @click="toggleGroup(group.id)">
          <div class="group-title">
            <span class="group-nom">{{ group.nom }}</span>
            <span class="group-cle">Clé : <strong>{{ group.cle }}</strong></span>
          </div>
          <button class="btn-delete" @click.stop="deleteGroup(group.id)">Supprimer</button>
        </div>

        <div v-if="openGroupId === group.id" class="group-body">
          <!-- Membres -->
          <div class="section">
            <h3>Membres ({{ getMembres(group.id).length }})</h3>
            <ul class="membres-list">
              <li v-for="m in getMembres(group.id)" :key="m.id_user">
                <span>{{ m.user_nom }}</span>
                <button class="btn-small btn-remove" @click="removeUser(m.id_user, group.id)">Retirer</button>
              </li>
              <li v-if="getMembres(group.id).length === 0" class="empty-item">Aucun membre</li>
            </ul>
          </div>

          <div class="section">
              <h3>Groupe de contraintes</h3>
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
            </div>

          <!-- Ajouter un utilisateur -->
          <div class="section">
            <h3>Ajouter un utilisateur</h3>
            <div class="add-user-row">
              <select v-model="selectedUserId">
                <option value="">-- Choisir --</option>
                <option v-for="u in getNonMembres(group.id)" :key="u.id" :value="u.id">
                  {{ u.nom }}
                </option>
              </select>
              <button class="btn-small btn-add" @click="addUser(group.id)" :disabled="!selectedUserId">Ajouter</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue"
import {getAllContraintes} from '../utils/getData.js'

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

async function loadConstraints(){
  const data = await getAllContraintes()
  if (data && data.success){
    constraints.value = data.data
  }
}

async function assignConstraints(groupId, idConstraint){
  const res = await fetch(`${API}/groups.php`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id: groupId, id_constraint: idConstraint })  })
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

async function deleteGroup(id) {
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

h1 { margin-bottom: 24px; }

.create-card {
  background: #f5f5f5;
  border: 1px solid #ddd;
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 30px;
}

.create-card h2 { margin: 0 0 14px; font-size: 1rem; }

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

.create-form button:disabled { opacity: 0.4; cursor: default; }

.error { color: red; margin-top: 8px; font-size: 0.9rem; }
.empty { color: #888; font-style: italic; }

.groups-list { display: flex; flex-direction: column; gap: 12px; }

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

.group-header:hover { background: #f0f0f0; }

.group-title { display: flex; gap: 20px; align-items: center; }

.group-nom { font-weight: 600; font-size: 1rem; }

.group-cle { font-size: 0.9rem; color: #555; }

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

.section h3 { margin: 0 0 10px; font-size: 0.95rem; color: #333; }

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

.empty-item { color: #999; font-style: italic; justify-content: center; }

.add-user-row { display: flex; gap: 10px; align-items: center; }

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
}

.btn-add { background: #27ae60; color: white; }
.btn-add:disabled { opacity: 0.4; cursor: default; }
.btn-remove { background: #e74c3c; color: white; }
</style>
message.txt
9 Ko
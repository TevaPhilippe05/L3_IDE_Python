<template>
  <div class="gestion-users">
    <h1>Gestion des utilisateurs</h1>

    <div v-if="loading" class="loading">Chargement...</div>
    <div v-else-if="loadError" class="error-banner">{{ loadError }}</div>

    <template v-else>
      <div class="toolbar">
        <input v-model="recherche" placeholder="Rechercher un utilisateur..." class="search" />
        <span class="count">{{ utilisateursFiltres.length }} utilisateur(s)</span>
      </div>

      <table class="users-table">
        <thead>
          <tr>
            <th>Nom</th>
            <th>Rôle</th>
            <th>Inscription</th>
            <th>Groupes</th>
            <th>Fichiers</th>
            <th>Stockage</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="u in utilisateursFiltres" :key="u.id" :class="{ 'row-self': Number(u.id) === Number(moi) }">
            <td class="td-nom">{{ u.nom }}</td>
            <td>
              <select
                :value="u.enseignant"
                @change="changerRole(u, Number($event.target.value))"
                :disabled="Number(u.id) === Number(moi)"
              >
                <option :value="0">Étudiant</option>
                <option :value="1">Enseignant</option>
                <option :value="2">Admin</option>
              </select>
            </td>
            <td>{{ formatDate(u.created_at) }}</td>
            <td>
              <span v-if="u.groupes.length === 0" class="aucun">—</span>
              <span v-else class="groupes-cell" :title="u.groupes.join(', ')">
                {{ u.groupes.length }} ({{ u.groupes.join(', ') }})
              </span>
            </td>
            <td>{{ u.nb_fichiers }}</td>
            <td>{{ formatSize(u.taille_octets) }}</td>
            <td class="td-actions">
              <button
                class="btn-purge"
                @click="demanderAction(u, 'purger')"
                :disabled="Number(u.id) === Number(moi)"
              >Purger</button>
              <button
                class="btn-delete"
                @click="demanderAction(u, 'supprimer')"
                :disabled="Number(u.id) === Number(moi)"
              >Supprimer</button>
            </td>
          </tr>
          <tr v-if="utilisateursFiltres.length === 0">
            <td colspan="7" class="aucun-result">Aucun utilisateur trouvé.</td>
          </tr>
        </tbody>
      </table>
    </template>

    <Teleport to="body">
      <div v-if="actionEnAttente" class="overlay" @click="annulerAction">
        <div class="popup" @click.stop>
          <div class="headerPopup">
            <p>Respect Algo</p>
            <button @click="annulerAction"><img src="/rss/close_icone.png" /></button>
          </div>
          <div class="contenuPopup">
            <img src="/rss/info_blue_icone.png" />
            <div class="textePopupDelete">
              <template v-if="actionEnAttente.type === 'purger'">
                <p>Êtes-vous sûr(e) de vouloir purger "{{ actionEnAttente.user.nom }}" ?</p>
                <p>Ses fichiers et ses groupes seront supprimés, mais son compte sera conservé.</p>
              </template>
              <template v-else>
                <p>Êtes-vous sûr(e) de vouloir supprimer "{{ actionEnAttente.user.nom }}" ?</p>
                <p>Ses fichiers, ses groupes et son compte seront supprimés définitivement.</p>
              </template>
            </div>
          </div>
          <div class="footerPopup">
            <button @click="confirmerAction" class="buttonDefault">
              {{ actionEnAttente.type === 'purger' ? 'Purger définitivement' : 'Supprimer définitivement' }}
            </button>
            <button @click="annulerAction">Annuler</button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from "vue"
import { currentUser } from "../utils/auth"

const API = import.meta.env.VITE_API_URL

const users      = ref([])
const loading    = ref(true)
const loadError  = ref("")
const recherche  = ref("")
const actionEnAttente = ref(null) // { type: 'purger' | 'supprimer', user }

const moi = computed(() => currentUser.value?.id ?? null)

const utilisateursFiltres = computed(() => {
  const q = recherche.value.trim().toLowerCase()
  if (!q) return users.value
  return users.value.filter(u => u.nom.toLowerCase().includes(q))
})

onMounted(loadUsers)

async function loadUsers() {
  loading.value = true
  loadError.value = ""
  try {
    const res  = await fetch(`${API}/users.php?stats=1`)
    const data = await res.json()
    if (data.success) {
      users.value = data.data
    } else {
      loadError.value = data.error ?? "Erreur lors du chargement."
    }
  } catch {
    loadError.value = "Impossible de contacter le serveur."
  } finally {
    loading.value = false
  }
}

async function changerRole(user, nouveauRole) {
  const res  = await fetch(`${API}/users.php`, {
    method:  "PUT",
    headers: { "Content-Type": "application/json" },
    body:    JSON.stringify({ id: user.id, enseignant: nouveauRole })
  })
  const data = await res.json()
  if (data.success) {
    user.enseignant = nouveauRole
  }
}

function demanderAction(user, type) {
  actionEnAttente.value = { type, user }
}

function annulerAction() {
  actionEnAttente.value = null
}

async function confirmerAction() {
  const { type, user } = actionEnAttente.value
  actionEnAttente.value = null

  const body = type === 'purger'
    ? { id: user.id, purge_only: true }
    : { id: user.id }

  try {
    const res  = await fetch(`${API}/users.php`, {
      method:  "DELETE",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify(body)
    })
    const data = await res.json()
    if (data.success) {
      if (type === 'supprimer') {
        users.value = users.value.filter(u => Number(u.id) !== Number(user.id))
      } else {
        // Purge : on recharge pour avoir les stats à jour (fichiers = 0, groupes = [])
        await loadUsers()
      }
    } else {
      loadError.value = data.error ?? "Erreur lors de l'opération."
    }
  } catch {
    loadError.value = "Erreur réseau."
  }
}

function formatDate(val) {
  if (!val) return "—"
  const d = new Date(val)
  return d.toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit", year: "numeric" })
}

function formatSize(bytes) {
  if (!bytes || bytes === 0) return "0 o"
  if (bytes < 1024) return `${bytes} o`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} Ko`
  return `${(bytes / (1024 * 1024)).toFixed(1)} Mo`
}
</script>

<style scoped>
.gestion-users {
  padding: 30px;
  max-width: 1100px;
  margin: 0 auto;
}

h1 {
  margin-bottom: 24px;
}

.loading {
  color: #888;
  font-style: italic;
}

.error-banner {
  color: red;
  background: #fff0f0;
  border: 1px solid #fcc;
  border-radius: 6px;
  padding: 12px 16px;
}

.toolbar {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 16px;
}

.search {
  padding: 7px 10px;
  border: 1px solid #ccc;
  border-radius: 4px;
  font-size: 0.9rem;
  width: 260px;
}

.count {
  color: #888;
  font-size: 0.85rem;
}

.users-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.9rem;
}

.users-table th {
  text-align: left;
  padding: 10px 12px;
  background: #f5f5f5;
  border-bottom: 2px solid #ddd;
  white-space: nowrap;
}

.users-table td {
  padding: 9px 12px;
  border-bottom: 1px solid #eee;
  vertical-align: middle;
}

.users-table tr:hover td {
  background: #fafafa;
}

.row-self td {
  background: #f0f7ff;
}

.td-nom {
  font-weight: 600;
}

.aucun {
  color: #aaa;
}

.groupes-cell {
  max-width: 200px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  display: block;
  cursor: default;
}

select {
  padding: 4px 8px;
  border: 1px solid #ccc;
  border-radius: 4px;
  font-size: 0.85rem;
}

select:disabled {
  opacity: 0.5;
  cursor: default;
}

.td-actions {
  display: flex;
  gap: 6px;
  align-items: center;
}

.btn-purge {
  padding: 4px 10px;
  background: white;
  color: #333;
  border: 1px solid #aaa;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.8rem;
}

.btn-purge:hover:not(:disabled) {
  background: #f0f0f0;
}

.btn-delete {
  padding: 4px 10px;
  background: #c0392b;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.8rem;
}

.btn-purge:disabled,
.btn-delete:disabled {
  opacity: 0.35;
  cursor: default;
}

.aucun-result {
  text-align: center;
  color: #888;
  font-style: italic;
  padding: 24px;
}

</style>

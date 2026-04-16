<template>
  <div class="inscription">
    <h1>Gérer mes groupes</h1>

    <!-- Mes groupes -->
    <section class="section-card">
      <h2>Mes groupes</h2>
      <p v-if="mesGroupes.length === 0" class="empty">Vous n'êtes inscrit dans aucun groupe.</p>
      <div v-for="g in mesGroupes" :key="g.id_group" class="group-row">
        <div class="group-info">
          <span class="group-name">{{ g.group_nom }}</span>
          <span v-if="activeGroupId === g.id_group" class="badge-actif">Actif</span>
        </div>
        <div class="group-actions">
          <button class="btn-leave" @click="demanderDesinscription(g)">Se désinscrire</button>
        </div>
      </div>
    </section>

    <!-- Rejoindre un groupe -->
    <section class="section-card">
      <h2>Rejoindre un groupe</h2>
      <input v-model="recherche" placeholder="Rechercher un groupe..." class="search-input" />
      <p v-if="groupesDisponibles.length === 0" class="empty">Aucun groupe disponible.</p>
      <div v-for="g in groupesDisponibles" :key="g.id" class="group-row">
        <span class="group-name">{{ g.nom }}</span>
        <div class="group-actions">
          <template v-if="joinGroupId === g.id">
            <input
              v-model="cleInput"
              placeholder="Entrer la clé..."
              class="cle-input"
              @keyup.enter="confirmJoin(g)"
            />
            <button class="btn-confirm" @click="confirmJoin(g)">Confirmer</button>
            <button class="btn-cancel" @click="cancelJoin">Annuler</button>
            <span v-if="joinError" class="error">{{ joinError }}</span>
          </template>
          <button v-else class="btn-join" @click="openJoin(g)">Rejoindre</button>
        </div>
      </div>
    </section>

    <!-- Popup confirmation désinscription -->
    <Teleport to="body">
      <div v-if="groupeAQuitter" class="overlay" @click="annulerDesinscription">
        <div class="popup" @click.stop>
          <div class="headerPopup">
            <p>Respect Algo</p>
            <button @click="annulerDesinscription"><img src="/rss/close_icone.png" /></button>
          </div>
          <div class="contenuPopup">
            <img src="/rss/info_blue_icone.png" />
            <div class="textePopupDelete">
              <p>Êtes-vous sûr(e) de vouloir vous désinscrire de "{{ groupeAQuitter.group_nom }}" ?</p>
            </div>
          </div>
          <div class="footerPopup">
            <button @click="confirmerDesinscription" class="buttonDefault">Se désinscrire</button>
            <button @click="annulerDesinscription">Annuler</button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from "vue"
import { currentUser, activeGroupId, setActiveGroup } from "../utils/auth"
import { getAllGroups, getUserGroups, joinGroup, leaveGroup } from "../utils/getData"
import { chargerMesGroupes } from "../utils/groupsStore"

const tousLesGroupes = ref([])
const mesGroupes = ref([])

const recherche = ref("")
const joinGroupId = ref(null)
const cleInput = ref("")
const joinError = ref("")
const groupeAQuitter = ref(null)

const mesGroupeIds = computed(() => new Set(mesGroupes.value.map(g => g.id_group)))

const groupesDisponibles = computed(() => {
  const joined = mesGroupeIds.value
  const filtre = recherche.value.trim().toLowerCase()
  return tousLesGroupes.value
    .filter(g => !joined.has(g.id))
    .filter(g => !filtre || g.nom.toLowerCase().includes(filtre))
})

onMounted(async () => {
  await chargerDonnees()
})

async function chargerDonnees() {
  const [resAll, resMes] = await Promise.all([
    getAllGroups(),
    getUserGroups(currentUser.value.id)
  ])
  tousLesGroupes.value = resAll.data
  mesGroupes.value = resMes.data
}

function openJoin(group) {
  joinGroupId.value = group.id
  cleInput.value = ""
  joinError.value = ""
}

function cancelJoin() {
  joinGroupId.value = null
  cleInput.value = ""
  joinError.value = ""
}

async function confirmJoin(group) {
  joinError.value = ""
  if (cleInput.value.trim() !== group.cle) {
    joinError.value = "Clé incorrecte."
    return
  }
  const res = await joinGroup(currentUser.value.id, group.id)
  if (res.success) {
    cancelJoin()
    await chargerDonnees()
    await chargerMesGroupes()
    // Si c'est le premier groupe, on le sélectionne automatiquement
    if (mesGroupes.value.length === 1) {
      setActiveGroup(group.id)
    }
  }
}

function demanderDesinscription(g) {
  groupeAQuitter.value = g
}

function annulerDesinscription() {
  groupeAQuitter.value = null
}

async function confirmerDesinscription() {
  const g = groupeAQuitter.value
  groupeAQuitter.value = null
  const res = await leaveGroup(currentUser.value.id, g.id_group)
  if (res.success) {
    // Si on quitte le groupe actif, on remet à null (ou on bascule sur un autre)
    if (activeGroupId.value === g.id_group) {
      const autreGroupe = mesGroupes.value.find(m => m.id_group !== g.id_group)
      setActiveGroup(autreGroupe ? autreGroupe.id_group : null)
    }
    await chargerDonnees()
    await chargerMesGroupes()
  }
}
</script>

<style scoped>
.inscription {
  padding: 30px;
  max-width: 700px;
  margin: 0 auto;
}

h1 {
  margin-bottom: 24px;
}

.section-card {
  background: #f5f5f5;
  border: 1px solid #ddd;
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 24px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.section-card h2 {
  margin: 0 0 4px;
  font-size: 1rem;
}

.search-input {
  padding: 7px 10px;
  border: 1px solid #ccc;
  border-radius: 4px;
  font-size: 0.9rem;
  width: 100%;
  box-sizing: border-box;
}

.group-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 12px;
  background: white;
  border: 1px solid #e0e0e0;
  border-radius: 6px;
  gap: 12px;
  flex-wrap: wrap;
}

.group-info {
  display: flex;
  align-items: center;
  gap: 10px;
}

.group-name {
  font-weight: 600;
  font-size: 0.95rem;
}

.badge-actif {
  font-size: 0.75rem;
  background: #27ae60;
  color: white;
  padding: 2px 8px;
  border-radius: 10px;
  font-weight: 600;
}

.group-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.cle-input {
  padding: 5px 8px;
  border: 1px solid #ccc;
  border-radius: 4px;
  font-size: 0.85rem;
  width: 140px;
}

button {
  padding: 5px 12px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.85rem;
}

.btn-leave {
  background: #c0392b;
  color: white;
}

.btn-join {
  background: #27ae60;
  color: white;
}

.btn-confirm {
  background: #333;
  color: white;
}

.btn-cancel {
  background: #aaa;
  color: white;
}

.empty {
  color: #888;
  font-style: italic;
  font-size: 0.9rem;
}

.error {
  color: #c0392b;
  font-size: 0.85rem;
}
</style>

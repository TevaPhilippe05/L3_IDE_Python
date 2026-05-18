<template>
  <div class="gestion">
    <h1>Gestion des ensembles de contraintes</h1>

    <button class="btnCreateContraintes" @click="openCreate">+ Créer un ensemble de contraintes</button>

    <!-- Formulaire pour créer/modifier un groupe de contraintes -->
    <div v-if="touchContraintes" class="divModification">
      <div class="Modification">
        <h2>{{ modifierActivate ? "Modifier" : "Créer un ensemble de contraintes" }}</h2>
        
        <input v-model="groupContraintesName" placeholder="Nom de l'ensemble de contraintes" class="input-nom" />

        <div class="contraintesColonnes">
          <div class="colonne">
            <h3>Autorisé</h3>
            <input v-model="recherche" placeholder="Chercher une contrainte" class="search" />
                <div v-for="(sousCategories, categorie) in contrainteByCategorie(contraintesInactivesFiltres)" :key="categorie">              <div class="categorieHeader" @click="toggleCategorie('inactif', categorie)">
                {{ categorie }}
                <div class="categorieHeaderRight" @click.stop>
                  <button @click="selectionnerCategorie('inactif', Object.values(sousCategories).flat())">
                    {{ Object.values(sousCategories).flat().every(nom => selectedInactifsConstraintes.includes(nom)) ? '☑' : '□' }}
                  </button>
                </div>
                <span>{{ categorieOuverte.inactif[categorie] !== false ? '▲' : '▼' }}</span>
              </div>
              <div v-if="categorieOuverte.inactif[categorie] !== false">
                <div v-for="(noms, sousCat) in sousCategories" :key="sousCat">
                  <div v-if="sousCat !== '_'" class="sousCategorieHeader" @click="toggleCategorie('inactif', sousCat)">
                    {{ sousCat }}
                    <div class="categorieHeaderRight" @click.stop>
                      <button @click="selectionnerCategorie('inactif', noms)">
                        {{ noms.every(nom => selectedInactifsConstraintes.includes(nom)) ? '☑' : '□' }}
                      </button>
                    </div>
                    <span>{{ categorieOuverte.inactif[sousCat] !== false ? '▲' : '▼' }}</span>
                  </div>
                  <ul v-if="sousCat === '_' || categorieOuverte.inactif[sousCat] !== false">
                    <li v-for="name in noms" :key="name"
                      :class="{ selected: selectedInactifsConstraintes.includes(name) }"
                      :title="copieContraintes[name]?.description"
                      @click="InactiveContraintes(name)">
                      {{ name }}
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>

        <div class="btnContraintes">
          <button @click="autoriser" :disabled="selectedActifsConstraintes.length === 0">Autoriser</button>
          <button @click="interdir" :disabled="selectedInactifsConstraintes.length === 0">Interdir</button>
        </div>

          <div class="colonne">
            <h3>Interdit</h3>
            <input v-model="rechercheInterdit" placeholder="Chercher une contrainte" class="search" />
            <div v-for="(sousCategories, categorie) in contrainteByCategorie(contraintesActivesFiltrees)" :key="categorie">               <div class="categorieHeader" @click="toggleCategorie('actif', categorie)">
                {{ categorie }}
                <div class="categorieHeaderRight" @click.stop>
                  <button @click="selectionnerCategorie('actif', Object.values(sousCategories).flat())">
                    {{ Object.values(sousCategories).flat().every(nom => selectedActifsConstraintes.includes(nom)) ? '☑' : '□' }}
                  </button>
                </div>
                <span>{{ categorieOuverte.actif[categorie] !== false ? '▲' : '▼' }}</span>
              </div>
              <div v-if="categorieOuverte.actif[categorie] !== false">
                <div v-for="(noms, sousCat) in sousCategories" :key="sousCat">
                  <div v-if="sousCat !== '_'" class="sousCategorieHeader" @click="toggleCategorie('actif', sousCat)">
                    {{ sousCat }}
                    <div class="categorieHeaderRight" @click.stop>
                      <button @click="selectionnerCategorie('actif', noms)">
                        {{ noms.every(nom => selectedActifsConstraintes.includes(nom)) ? '☑' : '□' }}
                      </button>
                    </div>
                    <span>{{ categorieOuverte.actif[sousCat] !== false ? '▲' : '▼' }}</span>
                  </div>
                  <ul v-if="sousCat === '_' || categorieOuverte.actif[sousCat] !== false">
                    <li v-for="name in noms" :key="name"
                      :class="{ selected: selectedActifsConstraintes.includes(name) }"
                      :title="copieContraintes[name]?.description"
                      @click="ActiveContraintes(name)">
                      {{ name }}
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>

  <div class="btnContraintes">
    <button @click="autoriser" :disabled="selectedActifsConstraintes.length === 0">Autoriser</button>
    <button @click="interdir" :disabled="selectedInactifsConstraintes.length === 0">Interdire</button>
  </div>

  <div class="colonne">
    <h3>Autorisé</h3>
    <input v-model="recherche" placeholder="Chercher une contrainte" class="search" />
    <div v-for="(sousCategories, categorie) in contrainteByCategorie(contraintesInactives)" :key="categorie">
      <div class="categorieHeader" @click="toggleCategorie('inactif', categorie)">
        {{ categorie }}
        <div class="categorieHeaderRight" @click.stop>
          <button @click="selectionnerCategorie('inactif', Object.values(sousCategories).flat())">
            {{ Object.values(sousCategories).flat().every(nom => selectedInactifsConstraintes.includes(nom)) ? '☑' : '□' }}
          </button>
        </div>
        <span>{{ categorieOuverte.inactif[categorie] !== false ? '▲' : '▼' }}</span>
      </div>
      <div v-if="categorieOuverte.inactif[categorie] !== false">
        <div v-for="(noms, sousCat) in sousCategories" :key="sousCat">
          <div v-if="sousCat !== '_'" class="sousCategorieHeader" @click="toggleCategorie('inactif', sousCat)">
            {{ sousCat }}
            <div class="categorieHeaderRight" @click.stop>
              <button @click="selectionnerCategorie('inactif', noms)">
                {{ noms.every(nom => selectedInactifsConstraintes.includes(nom)) ? '☑' : '□' }}
              </button>
            </div>
            <span>{{ categorieOuverte.inactif[sousCat] !== false ? '▲' : '▼' }}</span>
          </div>
          <ul v-if="sousCat === '_' || categorieOuverte.inactif[sousCat] !== false">
            <li v-for="name in noms" :key="name"
              :class="{ selected: selectedInactifsConstraintes.includes(name) }"
              :title="copieContraintes[name]?.description"
              @click="InactiveContraintes(name)">
              {{ name }}
            </li>
          </ul>
        </div>
      </div>
    </div>
  </div>
</div>
        <div class="closeFormConstraintes">
          <button class="btnAnnule" @click="closeForm">Annuler</button>
          <button class="btnSave" @click="saveForm">Sauvegarder</button>
        </div>
      </div>
    </div>

    <!-- Affichage des groupes de contraintes -->

    <div v-for="groupe in groupes" 
      :key="groupe.id_constraint" 
      class="groupeDiv">

      <div 
        class="groupeHeader" 
        @click="afficheGroupe(groupe.id_constraint)">

        <span class="groupeNom">{{ groupe.nom_constraint }}</span>

        <!-- Permet de pouvoir cliquer sur les boutons sans activer le toggle de la div parente -->
        <div 
          class="groupeActions" 
          @click.stop>

          <button class="btnModifier" @click="modifier(groupe)">Modifier</button>
          <button class="btnSupprimer" @click="demanderSuppression(groupe)">Supprimer</button>
          <button class ="btnDupliquer" @click = "dupliquer(groupe)">Dupliquer</button>
        </div>
      </div>

      <div v-if="ouvertConstraint === groupe.id_constraint" class="groupeBody">
      <div v-for="(noms, categorie) in contraintesActivesGroupeParCategorie(groupe)" :key="categorie">
        <p class="categorieLabel">{{ categorie }}</p>
        <ul>
          <li v-for="nom in noms" :key="nom">{{ nom }}</li>
        </ul>
      </div>
      </div>
    </div>

  </div>

  <Teleport to="body">
    <div v-if="contraintegASupprimer" class="overlay" @click="annulerSuppression">
      <div class="popup" @click.stop>
        <div class="headerPopup">
          <p>Respect Algo</p>
          <button @click="annulerSuppression"><img src="/rss/close_icone.png" /></button>
        </div>
        <div class="contenuPopup">
          <img src="/rss/info_blue_icone.png" />
          <div class="textePopupDelete">
            <p>Êtes-vous sûr(e) de vouloir supprimer "{{ contraintegASupprimer.nom_constraint }}" ?</p>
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
import { ref, reactive, computed, onMounted } from 'vue'
import { getAllContraintes, addContraintes, modifyContraintes, deleteContraintes } from '../utils/getData.js'
import { contraintes_val } from '../utils/contraintesList.js'

const groupes = ref([]) //Liste de l'ensemble des groupes de contraintes qui existent dans la base de donnée
const touchContraintes = ref(false) //Constante stockant l'état (ouvert/éteint) du formulaire de modification/creation
const modifierActivate = ref(false) //Constant stockant si on modifie ou creer une ensemble de contraintes (true = modifier, false = creation)
const groupContraintesName = ref('') //Nom saisit de l'ensemble de contraintes
const idGroupe = ref(null) //id de l'ensemble de contrainte que l'on manipule
const ouvertConstraint = ref(null) //id de l'ensemble dont le détail est affiché (toggle)
const contraintegASupprimer = ref(null) //enemble à supprimé
const recherche = ref('') // texte saisi dans la barre de recherche de la colonne inactifs
const selectedActifsConstraintes = ref([]) // liste des contraintes sélectionnées dans la colonne "Interdit"
const selectedInactifsConstraintes = ref([]) // liste des contraintes sélectionnées dans la colonne "Autorisé"
const copieContraintes = ref({}) // copie locale de contraintes_val modifiée
const categorieOuverte = reactive({actif:{}, inactif:{}}) // état ouvert/fermé de chaque catégorie dans les deux colonnes


function initCopie() {
  copieContraintes.value = Object.keys(contraintes_val.value).reduce((tab, key) =>{
    tab[key] = {
      active: contraintes_val.value[key].active,
      description: contraintes_val.value[key].description,
      categorie: contraintes_val.value[key].categorie,
      sousCategorie: contraintes_val.value[key].sousCategorie ?? null
    }
    return tab
  }, {})
}

const contraintesActives = computed(() => {
  const res = {}
  for (const [k, v] of Object.entries(copieContraintes.value)) {
    if (v.active){
      res[k] = v
    } 
  }
  return res
})


const contraintesInactives = computed(() => {
  const res = {}
  for (const [k, v] of Object.entries(copieContraintes.value)) {
    if (!v.active){
      res[k] = v
    } 
  }
  return res
})


const contraintesInactivesFiltres = computed(() => {
  if (!recherche.value.trim()){
    return contraintesInactives.value
  }
  const filtre = recherche.value.trim().toLowerCase()
  const res = {}
  for (const [k, v] of Object.entries(contraintesInactives.value)) {
    if (k.toLowerCase().includes(filtre)){
      res[k] = v
    }
  }
  return res
})

const rechercheInterdit = ref('')

const contraintesActivesFiltrees = computed(() => {
  if (!rechercheInterdit.value.trim()) return contraintesActives.value
  const filtre = rechercheInterdit.value.trim().toLowerCase()
  const res = {}
  for (const [k, v] of Object.entries(contraintesActives.value)) {
    if (k.toLowerCase().includes(filtre)) res[k] = v
  }
  return res
})

function ActiveContraintes(name) {
  const index = selectedActifsConstraintes.value.indexOf(name)
  if (index === -1){
   selectedActifsConstraintes.value.push(name)
  }
  else{
    selectedActifsConstraintes.value.splice(index, 1)
  } 
}


function InactiveContraintes(name) {
  const index = selectedInactifsConstraintes.value.indexOf(name)
  if (index === -1) {
    selectedInactifsConstraintes.value.push(name)
  }
  else{
    selectedInactifsConstraintes.value.splice(index, 1)
  }
}

function contrainteByCategorie(contraintes) {
  const res = {}
  for (const [nom, val] of Object.entries(contraintes)) {
    const categorie = val.categorie
    if (!res[categorie]) res[categorie] = {}
    
    if (val.sousCategorie) {
      if (!res[categorie][val.sousCategorie]) res[categorie][val.sousCategorie] = []
      res[categorie][val.sousCategorie].push(nom)
    } else {
      if (!res[categorie]["_"]) res[categorie]["_"] = []
      res[categorie]["_"].push(nom)
    }
  }
  return res
}

function toggleCategorie(col, categorie){
  if(categorieOuverte[col][categorie] === undefined){
    categorieOuverte[col][categorie]= false
  }
  else{
    categorieOuverte[col][categorie] = !categorieOuverte[col][categorie]
  }
}

function selectionnerCategorie(col, noms){
  const liste = col ==='inactif' ? selectedInactifsConstraintes : selectedActifsConstraintes
  const toutSelectionne = noms.every(nom => liste.value.includes(nom))
  if (toutSelectionne) {
    liste.value = liste.value.filter(nom => !noms.includes(nom))
  } else {
    for (const nom of noms) {
      if (!liste.value.includes(nom)) {
        liste.value.push(nom)
      }
    }
  }
}

function interdir() {
  let select = selectedInactifsConstraintes.value;

  for (let i = 0; i < select.length; i++) {
    let nomContrainte = select[i];
    if (nomContrainte in copieContraintes.value){
      copieContraintes.value[nomContrainte].active = true;
    }
  }

  selectedInactifsConstraintes.value = []
  recherche.value = ''
}


function autoriser() {
  let select = selectedActifsConstraintes.value;

  for (let i = 0; i < select.length; i++) {
    let nomContrainte = select[i];
    if (nomContrainte in copieContraintes.value){
      copieContraintes.value[nomContrainte].active = false;
    }
  }
  selectedActifsConstraintes.value = []
}


function contraintesActivesGroupe(groupe) {
  try {
    const parsed = JSON.parse(groupe.lvl_constraint)
    return Object.entries(parsed)
      .filter(([, v]) => {return typeof v === 'boolean' ? v : v.active
      }).map(([k]) => k)
  } catch { return [] }
}

function afficheGroupe(id) {
  ouvertConstraint.value = ouvertConstraint.value === id ? null : id
}


async function chargerGroupes() {
  const data = await getAllContraintes()
  groupes.value = data.data
}


function parseContraintes(lvl) {
  try { 
    return JSON.parse(lvl) 
  }catch{
     return {} 
  }
}


function openCreate() {
  modifierActivate.value = false
  idGroupe.value = null
  groupContraintesName.value = ''
  selectedActifsConstraintes.value = []
  selectedInactifsConstraintes.value = []
  recherche.value = ''
  rechercheInterdit.value = ''
  initCopie()
  touchContraintes.value = true
}


function closeForm() {
  touchContraintes.value = false
  selectedActifsConstraintes.value = []
  selectedInactifsConstraintes.value = []
  recherche.value = ''
  rechercheInterdit.value = ''
}


function modifier(contraintes) {
  modifierActivate.value = true
  idGroupe.value = contraintes.id_constraint
  groupContraintesName.value = contraintes.nom_constraint
  selectedActifsConstraintes.value = []
  selectedInactifsConstraintes.value = []
  recherche.value = ''
  initCopie()
  const parsed = parseContraintes(contraintes.lvl_constraint)

  for (const key in parsed){
    if(copieContraintes.value[key]){
      const isActive = typeof parsed[key] === 'boolean' ? parsed[key] : parsed[key].active
      copieContraintes.value[key].active = isActive
    }
  }
  touchContraintes.value = true
}


async function saveForm() {
  if (!groupContraintesName.value.trim()){
    return alert('Veuillez entrer un nom')
  } 

  const doublon = groupes.value.some(
    g => g.nom_constraint.toLowerCase() === groupContraintesName.value.trim().toLowerCase()
    && g.id_constraint !== idGroupe.value
  )
  if (doublon) {
    return alert('Un ensemble avec ce nom existe déjà !')
  }

  const lvl_contraintes = JSON.stringify({ ...copieContraintes.value })
  let data
  if (modifierActivate.value) {
    data = await modifyContraintes(idGroupe.value, groupContraintesName.value, lvl_contraintes)
  } else {
    data = await addContraintes(groupContraintesName.value, lvl_contraintes)
  }
  if (data.success) {
    closeForm()
    chargerGroupes()
  }
}

function demanderSuppression(groupe) {
  contraintegASupprimer.value = groupe
}

function annulerSuppression() {
  contraintegASupprimer.value = null
}


async function dupliquer(ensemble) {
  let copieName = ensemble.nom_constraint + "copie"
  
  while (groupes.value.some(g => g.nom_constraint.toLowerCase() === copieName.toLowerCase())) {
    copieName = copieName + "copie"
  }
  
  const data = await addContraintes(copieName, ensemble.lvl_constraint)
  if (data.success) {
    chargerGroupes()
  }
}

async function confirmerSuppression() {
  const id = contraintegASupprimer.value.id_constraint
  contraintegASupprimer.value = null
  const data = await deleteContraintes(id)
  if (data?.success) {
    chargerGroupes()
  }
}

function contraintesActivesGroupeParCategorie(groupe) {
  try {
    const parsed = JSON.parse(groupe.lvl_constraint)
    console.log("parsed:", parsed)
    const res = {}
    for (const [k, v] of Object.entries(parsed)) {
      const isActive = typeof v === 'boolean' ? v : v.active
      console.log(k, isActive, contraintes_val.value[k]?.categorie) 
      if (!isActive) continue
      const categorie = contraintes_val.value[k]?.categorie
      if (!res[categorie]) res[categorie] = []
      res[categorie].push(k)
    }
    for (const cat in res) res[cat].sort()
    return res
  } catch { return {} }
}


onMounted(chargerGroupes)
</script>

<style scoped>
.gestion {
  padding: 30px;
  max-width: 900px;
  margin: 0 auto;
}

h1 { margin-bottom: 20px; }

.btnCreateContraintes {
  padding: 8px 18px;
  background: #333;
  color: white;
  border: none;
  border-radius: 5px;
  cursor: pointer;
  margin-bottom: 24px;
  font-size: 0.95rem;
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
  width: 900px;
  max-width: 95vw;
  height: 720px;        
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.Modification h2 { margin: 0; }

.input-nom {
  padding: 8px 12px;
  border: 1px solid #ccc;
  border-radius: 5px;
  font-size: 1rem;
  width: 100%;
  box-sizing: border-box;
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
  height: 500px;        
  overflow-y: auto;    
}
.colonne h3 {
  margin: 0;
  font-size: 1rem;
  color: #555;
  border-bottom: 1px solid #eee;
  padding-bottom: 6px;
}

.search {
  padding: 7px 10px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 0.95rem;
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
  padding: 8px 12px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 1rem;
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
  padding: 10px 16px;
  border: 1px solid #ccc;
  border-radius: 5px;
  background: white;
  cursor: pointer;
  font-size: 0.95rem;
  white-space: nowrap;
}

.btnContraintes button:hover:not(:disabled) { background: #f0f0f0; }
.btnContraintes button:disabled { opacity: 0.4; cursor: default; }

.closeFormConstraintes {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

.btnAnnule {
  padding: 8px 18px;
  border: 1px solid #ccc;
  border-radius: 5px;
  background: white;
  cursor: pointer;
}

.btnSave {
  padding: 8px 18px;
  background: #27ae60;
  color: white;
  border: none;
  border-radius: 5px;
  cursor: pointer;
}

.groupeDiv {
  border: 1px solid #ddd;
  border-radius: 8px;
  margin-bottom: 12px;
  overflow: hidden;
}

.groupeHeader {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 18px;
  background: #fafafa;
  cursor: pointer;
  user-select: none;
}

.groupeHeader:hover { background: #f0f0f0; }
.groupeNom { font-weight: 600; font-size: 1rem; }

.groupeActions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.btnModifier {
  padding: 5px 12px;
  background: #2980b9;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.85rem;
}

.btnDupliquer{
  padding: 5px 12px;
  background: #29b960ff;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.85rem;
}

.btnSupprimer {
  padding: 5px 12px;
  background: #c0392b;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.85rem;
}

.chevron { font-size: 0.8rem; color: #888; }

.groupeBody {
  padding: 14px 18px;
  border-top: 1px solid #eee;
}

.groupeBody ul {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.categorieHeader {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 6px 10px;
  background: #f5f5f5;
  border-radius: 4px;
  cursor: pointer;
  font-weight: 600;
  font-size: 0.9rem;
  color: #444;
  user-select: none;
}

.categorieHeaderRight {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-left: auto;
  min-width: 50px;
  justify-content: flex-end;
}

.categorieLabel {
  font-weight: 600;
  font-size: 1rem;
  margin: 6px 0 2px;
}

.sousCategorieHeader {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 4px 10px 4px 20px;
  background: #ececec;
  border-radius: 4px;
  cursor: pointer;
  font-weight: 600;
  font-size: 0.85rem;
  color: #555;
  user-select: none;
  margin-top: 4px;
}

</style>
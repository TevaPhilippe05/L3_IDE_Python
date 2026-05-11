<template>
    <div class="login_wrapper">
        <div v-if="useCAS" class="login_card">
            <p>Redirection vers le CAS...</p>
            <p v-if="erreur" class="erreur">{{ erreur }}</p>
        </div>
        <div v-else class="login_card">
            <h2>Connexion</h2>

            <!-- Mode local uniquement : formulaire nom -->
            <input
                v-model="nom"
                type="text"
                placeholder="Votre nom"
                @keyup.enter="seConnecter"
            />
            <p v-if="erreur" class="erreur">{{ erreur }}</p>
            <button @click="seConnecter">Se connecter</button>
        </div>
    </div>
</template>

<script setup>
import { ref, onMounted } from "vue"
import { useRouter } from "vue-router"
import { login } from "../utils/auth"
import { refreshRacine } from "../utils/treeUtils"
import { resetEditor, resetModelDefault } from "../utils/editorUtils"
import { majElementCopy } from "../utils/folderUtils"

const API      = import.meta.env.VITE_API_URL
const AUTH_URL = import.meta.env.VITE_AUTH_URL
const useCAS   = import.meta.env.VITE_USE_CAS === "true"
// exposé au template pour conditionner l'affichage

const router = useRouter()
const nom    = ref("")
const erreur = ref("")

// En mode CAS : redirection automatique dès l'affichage du composant
onMounted(async () => {
    if (!useCAS) return
    try {
        const res  = await fetch(`${AUTH_URL}/cas.php`)
        const data = await res.json()
        if (data.success) {
            window.location.href = data.data.url
        } else {
            erreur.value = "Impossible de contacter le serveur CAS."
        }
    } catch {
        erreur.value = "Erreur réseau."
    }
})

// Mode local : ancien formulaire
async function seConnecter() {
    erreur.value = ""
    if (!nom.value.trim()) {
        erreur.value = "Veuillez entrer votre nom."
        return
    }
    const res = await fetch(`${API}/users.php?nom=${encodeURIComponent(nom.value.trim())}`)
    const dataRes = await res.json()
    if (dataRes.success && dataRes.data) {
        login(dataRes.data)
        await resetEditor()
        await resetModelDefault()
        majElementCopy()
        await refreshRacine()
        router.push(dataRes.data.enseignant === 2 ? "/gestion-utilisateurs" : "/")
    } else {
        erreur.value = dataRes.error || "Erreur de connexion au serveur."
    }
}
</script>

<style scoped>
.login_wrapper {
    display: flex;
    justify-content: center;
    align-items: center;
    height: 100vh;
}

.login_card {
    display: flex;
    flex-direction: column;
    gap: 14px;
    padding: 40px;
    border: 1px solid #ccc;
    border-radius: 8px;
    min-width: 300px;
}

h2 { margin: 0; }

input {
    padding: 8px;
    font-size: 1rem;
    border: 1px solid #ccc;
    border-radius: 4px;
}

button {
    padding: 8px;
    font-size: 1rem;
    cursor: pointer;
}

.erreur {
    color: red;
    margin: 0;
    font-size: 0.9rem;
}
</style>

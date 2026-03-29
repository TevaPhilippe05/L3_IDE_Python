<template>
    <div class="login_wrapper">
        <div class="login_card">
            <h2>Connexion</h2>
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
import { ref } from "vue"
import { useRouter } from "vue-router"
import { login } from "../utils/auth"
import { refreshRacine } from "../utils/treeUtils"
import { resetEditor, resetModelDefault } from "../utils/editorUtils"
import { majElementCopy } from "../utils/folderUtils"

const API = import.meta.env.VITE_API_URL
const router = useRouter()
const nom = ref("")
const erreur = ref("")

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
        router.push('/')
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
import { ref, computed } from "vue"

const stored = localStorage.getItem("currentUser")
export const currentUser = ref(stored ? JSON.parse(stored) : null)

export const isLoggedIn = computed(() => currentUser.value !== null)
export const isEnseignant = computed(() => currentUser.value?.enseignant === 1)
const SUPERUSERS = ["cagnonle", "palancac", "ramelje", "ferraris", "fauconch", "laminiec", "struffic", "philipte"]
export const isSuperuser = computed(() => SUPERUSERS.includes(currentUser.value?.nom))

export function toggleRole() {
    if (!currentUser.value) return
    currentUser.value.enseignant = currentUser.value.enseignant === 1 ? 0 : 1
    localStorage.setItem("currentUser", JSON.stringify(currentUser.value))
}

export function login(user) {
    currentUser.value = user
    localStorage.setItem("currentUser", JSON.stringify(user))
}

export function logout() {
    currentUser.value = null
    localStorage.removeItem("currentUser")
    if (import.meta.env.VITE_USE_CAS === "true") {
        window.location.href = "https://cas-usmb.grenet.fr/logout"
    }
}

import { ref, computed } from "vue"

const stored = localStorage.getItem("currentUser")
export const currentUser = ref(stored ? JSON.parse(stored) : null)

export const isLoggedIn  = computed(() => currentUser.value !== null)
export const isEnseignant = computed(() => (currentUser.value?.enseignant ?? 0) >= 1)
export const isAdmin     = computed(() => (currentUser.value?.role ?? currentUser.value?.enseignant) === 2)
export const isSuperuser = isAdmin

const storedActiveGroup = localStorage.getItem("activeGroupId")
export const activeGroupId = ref(storedActiveGroup ? parseInt(storedActiveGroup) : null)

export function setActiveGroup(id) {
    activeGroupId.value = id
    if (id === null) {
        localStorage.removeItem("activeGroupId")
    } else {
        localStorage.setItem("activeGroupId", String(id))
    }
}

export function toggleRole() {
    if (!currentUser.value) return
    currentUser.value.enseignant = (currentUser.value.enseignant ?? 0) >= 1 ? 0 : 1
    localStorage.setItem("currentUser", JSON.stringify(currentUser.value))
}

export function login(user) {
    // On stocke le rôle d'origine (role) séparément pour qu'il survive au toggleRole
    const stored = { ...user, role: user.enseignant }
    currentUser.value = stored
    localStorage.setItem("currentUser", JSON.stringify(stored))
}

export function logout() {
    currentUser.value = null
    localStorage.removeItem("currentUser")
    setActiveGroup(null)
    if (import.meta.env.VITE_USE_CAS === "true") {
        window.location.href = "https://cas-usmb.grenet.fr/logout"
    }
}

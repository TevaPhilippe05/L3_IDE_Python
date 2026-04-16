import { ref } from "vue"
import { currentUser, isEnseignant, activeGroupId, setActiveGroup } from "./auth"
import { getUserGroups } from "./getData"

export const mesGroupes = ref([])

export async function chargerMesGroupes() {
  if (!currentUser.value || isEnseignant.value) {
    mesGroupes.value = []
    return
  }
  try {
    const data = await getUserGroups(currentUser.value.id)
    mesGroupes.value = data.data
    // Si le groupe actif n'existe plus (ex: désinscription), on bascule
    const ids = new Set(data.data.map(g => g.id_group))
    if (activeGroupId.value !== null && !ids.has(activeGroupId.value)) {
      setActiveGroup(data.data[0]?.id_group ?? null)
    }
  } catch {
    mesGroupes.value = []
  }
}

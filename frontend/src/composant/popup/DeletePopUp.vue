<template>

<Teleport to="body">


    <div v-if="popupDeleteIsOpen" class="overlay" @click="closePopupDeleteElement"> <!-- Fond noir -->
      <div class="popup" @click.stop> <!-- popup -->

        <div class="headerPopup">
            <p>Respect Algo</p>
            <button @click="closePopupDeleteElement">
                <img src="/rss/close_icone.png" />
            </button>
        </div>

        <div class="contenuPopup">
            <img src="/rss/info_blue_icone.png"/>
            <div class="textePopupDelete">
                <p>Êtes-vous sûr(e) de vouloir supprimer '{{ potentialDeleteElement.nom }}' ?</p>
                <p v-if="typePotentialDeleteElement === typeFolder && totalElements>=1">
                    Ce dossier contient {{ totalElements }} {{  isElementPluriel }}.
                </p>
            </div>
        </div>
        
        <div class="footerPopup">
        <button @click="deleteElement" class="buttonDefault">Supprimer définitivement</button>
        <button @click="closePopupDeleteElement">Annuler</button>
        </div>

      </div>
    </div>


</Teleport>

</template>

<script setup>
import { onMounted,onBeforeUnmount, computed } from "vue";
import { deleteElement, potentialDeleteElement, typePotentialDeleteElement, typeFolder } from '../../utils/folderUtils'
import { popupDeleteIsOpen, closePopupDeleteElement } from "../../utils/popupUtils";

const totalElements = computed(() => {
  if (!potentialDeleteElement.value) return 0
  return nbElementFolder(potentialDeleteElement.value)
})

const isElementPluriel = computed(() => {
  if (!potentialDeleteElement.value || totalElements.value === 0) return ""
  return totalElements.value > 1 ? "éléments" : "élément"
})

const nbElementFolder = (folders) => {

     if (!folders) return 0

    let i = folders.files.length
    for(const folder of folders.folders){
        i++
        i = i + nbElementFolder(folder)
    }
    return i
}

//  surveille les touches claviers
function keyboardShortcut(e) {

  //pour supprimer le fichier
  if ( e.key === "Enter" && popupDeleteIsOpen.value) {
    e.preventDefault()
    deleteElement()
  }

  if(e.key === "Escape" && potentialDeleteElement.value){
    e.preventDefault()
    closePopupDeleteElement()  // ferme la popup sans supprimer le fichier
  }

}


onMounted(() => {
    window.addEventListener("keydown", keyboardShortcut)
});

onBeforeUnmount(() => {
    window.removeEventListener("keydown", keyboardShortcut)
});


</script>

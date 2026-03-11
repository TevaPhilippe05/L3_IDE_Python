<template>

<Teleport to="body">


    <div v-if="popUpUnsavedChangesFileIsOpen" class="overlay" @click="closePopupUnsavedChangesFile(false)"> <!-- Fond noir -->
      <div class="popup" @click.stop> <!-- popup -->

        <div class="headerPopup">
            <p>Respect Algo</p>
            <button @click="closePopupUnsavedChangesFile(false)">
                <img src="/rss/close_icone.png" />
            </button>
        </div>

        <div class="contenuPopup">
            <img src="/rss/info_blue_icone.png"/>
            <div class="textePopupDelete">
                <p>Le fichier '{{ potentionFileSave.nom }}' contient des modifications non enregistrées ?</p>
                <p>Voulez-vous sauvegarder avant de quitter ?</p>
            </div>
        </div>

        <div class="footerPopup">
        <button @click="saveFileAndClosePopup" class="buttonDefault">Enregistrer</button>
        <button @click="closePopupUnsavedChangesFile(true)">fermer sans enregistrer</button>
         <button @click="closePopupUnsavedChangesFile(false)">annuler</button>
        </div>

      </div>
    </div>


</Teleport>

</template>

<script setup>
import { onMounted,onBeforeUnmount } from "vue";
import { popUpUnsavedChangesFileIsOpen, closePopupUnsavedChangesFile, potentionFileSave } from '../../utils/folderUtils'
import { saveFile } from "../../utils/editorUtils";

const saveFileAndClosePopup = async () => {
    await saveFile(potentionFileSave.value.id)
    closePopupUnsavedChangesFile(true)
}


//  surveille les touches claviers
function keyboardShortcut(e) {

  //pour supprimer le fichier
  if ( e.key === "Enter" && popUpUnsavedChangesFileIsOpen.value) {
    e.preventDefault()
    saveFileAndClosePopup()
  }
  
  if(e.key === "Escape" && popUpUnsavedChangesFileIsOpen.value){
    e.preventDefault()
    closePopupUnsavedChangesFile(false) // ferme la popup sans fermer le fichier
  }
}


onMounted(() => {
    window.addEventListener("keydown", keyboardShortcut)
});

onBeforeUnmount(() => {
    window.removeEventListener("keydown", keyboardShortcut)
});


</script>
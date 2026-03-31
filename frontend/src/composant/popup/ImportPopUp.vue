<template>

<Teleport to="body">


    <div v-if="popupImportIsOpen" class="overlay" @click="closePopupImportFile"> <!-- Fond noir -->
      <div class="popup" @click.stop> <!-- popup -->

        <div class="headerPopup">
            <p>Respect Algo</p>
            <button @click="closePopupImportFile">
                <img src="/rss/close_icone.png" />
            </button>
        </div>

        <div class="contenuPopup">
           
            <div class="textePopupDelete">
                <p>Choisissez un fichier à importer :</p>
                <input 
                    type="file" 
                    ref="fileInput"  
                    @change="handleFile"
                />
                
            </div>
        </div>
        
        <div class="footerPopup">
        <button @click="importFile"> Importer </button>
        <button @click="closePopupImportFile">Annuler</button>
        </div>

      </div>
    </div>


</Teleport>

</template>

<script setup>
import { ref, onMounted,onBeforeUnmount } from "vue";
import { closePopupImportFile, popupImportIsOpen } from "../../utils/popupUtils";
import { addFileUpload } from "../../utils/getData";
import { refreshRacine } from "../../utils/treeUtils";

const selectedFile = ref(null) // fichier choisi par l'utilisateur

// récupère le fichier choisi par l'utilisateur
const handleFile = (event) => {
  selectedFile.value = event.target.files[0];
};

// importe un fichier dans le serveur et ferme la popup
const importFile = async () => {
    if (!selectedFile.value) {
        return;
    }
    await addFileUpload(selectedFile.value)
    await refreshRacine()
    closePopupImportFile()
}

//  surveille les touches claviers
function keyboardShortcut(e) {

  //pour supprimer le fichier
  if ( e.key === "Enter" && popupImportIsOpen.value) {
    e.preventDefault()
    deleteElement()
  }

//   if(e.key === "Escape" && potentialDeleteElement.value){
//     e.preventDefault()
//     closePopupDeleteElement()  // ferme la popup sans supprimer le fichier
//   }

}


onMounted(() => {
    window.addEventListener("keydown", keyboardShortcut)
});

onBeforeUnmount(() => {
    window.removeEventListener("keydown", keyboardShortcut)
});


</script>

<template>

<Teleport to="body">


    <div v-if="popupSaveAsIsOpen" class="overlay" @click="closePopupSaveAsFile"> <!-- Fond noir -->
      <div class="popup" @click.stop> <!-- popup -->

        <div class="headerPopup">
            <p>Respect Algo</p>
            <button @click="closePopupSaveAsFile">
                <img src="/rss/close_icone.png" />
            </button>
        </div>

        <div class="contenuPopupDiv">

          <div v-if="saveAsBecauseModified">
            <p>Votre fichier contient des modifications non enregistrées.</p>
            <p>Voulez-vous l'enregistrer sous ?</p>
          </div>

          <div class="contenuPopup">

            <p>Entrez le nom de votre fichier :</p>
            <input
                v-model="fileName"
                ref="inputSaveAs"
                type="text"
                name="inputSaveAs"
                required
                minlength="1"
            />

          </div>
        </div>
        
        <div class="footerPopup">
        <button @click="saveAsAux()" class="buttonDefault">Enregistrer sous</button>
        <button @click="closePopupSaveAsFile">Annuler</button>
        </div>

      </div>
    </div>


</Teleport>

</template>

<script setup>
import { onMounted,onBeforeUnmount, ref, watch, nextTick } from "vue";
import { saveAsFile } from '../../utils/folderUtils'
import {saveAsBecauseModified,  popupSaveAsIsOpen, closePopupSaveAsFile } from "../../utils/popupUtils";

const inputSaveAs = ref(null)
const fileName = ref("")

watch(popupSaveAsIsOpen, async (newVal) => {
  if (newVal) {
    await nextTick()
    inputSaveAs.value?.focus()
  } else {
    fileName.value=""
  }
})

// Lance l'enregistrement du fichier
const saveAsAux = () => {
  if(fileName.value!= null && fileName.value!=""){
    saveAsFile(fileName.value)
  }
}


//  surveille les touches claviers
function keyboardShortcut(e) {

  //pour enregistrer sous le fichier
  if ( e.key === "Enter" && popupSaveAsIsOpen.value) {
    e.preventDefault()
    saveAsAux()
  }

   if(e.key === "Escape" && popupSaveAsIsOpen.value){
    e.preventDefault()
    closePopupSaveAsFile()  // ferme la popup sans enregistrer sous
  }

}


onMounted(() => {
    window.addEventListener("keydown", keyboardShortcut)
});

onBeforeUnmount(() => {
    window.removeEventListener("keydown", keyboardShortcut)
    fileName.value = ""
});


</script>

<style>

.contenuPopupDiv{
  display: flex;
  flex-direction: column;
  margin : 10px;
  margin-bottom: 0;
}

</style>
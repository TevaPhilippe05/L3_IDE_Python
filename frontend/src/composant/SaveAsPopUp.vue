<template>

<Teleport to="body">


    <div v-if="popUpSaveAsIsOpen" class="overlay" @click="closePopupSaveAsFile"> <!-- Fond noir -->
      <div class="popup" @click.stop> <!-- popup -->

        <div class="headerPopup">
            <p>Respect Algo</p>
            <button @click="closePopupSaveAsFile">
                <img src="/rss/close_icone.png" />
            </button>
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
        
        <div class="footerPopup">
        <button @click="saveAsFile(fileName)" class="buttonDelete">Enregistrer sous</button>
        <button @click="closePopupSaveAsFile">Annuler</button>
        </div>

      </div>
    </div>


</Teleport>

</template>

<script setup>
import { onMounted,onBeforeUnmount, ref, watch, nextTick } from "vue";
import { popUpSaveAsIsOpen, closePopupSaveAsFile, saveAsFile } from '../utils/folderUtils'

const inputSaveAs = ref(null)
const fileName = ref("")

watch(popUpSaveAsIsOpen, async (newVal) => {
  if (newVal) {
    await nextTick()
    inputSaveAs.value?.focus()
  } else {
    fileName.value=""
  }
})


//  surveille les touches claviers
function keyboardShortcut(e) {

  //pour supprimer le fichier
  if ( e.key === "Enter" && popUpSaveAsIsOpen.value) {
    e.preventDefault()
    saveAsFile(fileName.value)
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

.overlay {
  position: fixed;
  inset: 0;
  background: rgba(147, 147, 147, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
}

.popup {
  background: white;
  padding: 20px;
  border-radius: 8px;
  padding:0;
  min-width: 300px;
  border: 1px solid rgb(93, 93, 93);
}

.popup p {
  margin: 0;
  line-height: 1;
}

.headerPopup {
    display: flex;
    align-items: center;
    justify-content: space-between;
    background-color: rgb(227, 226, 226);
    border-radius: 8px 8px 0 0;
    padding : 4px 10px;
    height: 28px;
}

.headerPopup p {
    font-size: 12px;
}

.headerPopup button {
  width: 15px;
  height: 15px;
  cursor: pointer;
  background: none;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
}

.buttonDelete {
    border: 1px solid #0d8dbd;
    border-radius: 1px;
}

.contenuPopup {
    display: flex;
    flex-direction: row;
    align-items: center;
    gap: 7px;
    margin : 10px;
}

.contenuPopup {
    font-size: 20 px;
}

.footerPopup {
    background-color: rgb(227, 226, 226);
    padding : 5px;
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap : 5px;
    border-radius: 0 0 8px 8px;
}

</style>
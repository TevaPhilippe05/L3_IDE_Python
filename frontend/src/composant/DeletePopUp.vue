<template>

<Teleport to="body">


    <div v-if="isOpen" class="overlay" @click="closePopupDeleteElement"> <!-- Fond noir -->
      <div class="popup" @click.stop> <!-- popup -->

        <div class="headerPopup">
            <p>Respect Algo</p>
            <button @click="closePopupDeleteElement">
                <img src="/rss/close_icone.png" />
            </button>
        </div>

        <div class="contenuPopup">
            <img src="/rss/info_blue_icone.png"/>
            <p>Êtes-vous sûr(e) de vouloir supprimer '{{ potentialDeleteElement.nom }}' ?</p>
        </div>
        
        <div class="footerPopup">
        <button @click="deleteElement" class="buttonDelete">Supprimer définitivement</button>
        <button @click="closePopupDeleteElement">Annuler</button>
        </div>

      </div>
    </div>


</Teleport>

</template>

<script setup>
import { onMounted,onBeforeUnmount } from "vue";
import { isOpen, deleteElement, closePopupDeleteElement, potentialDeleteElement } from '../utils/folderUtils'

//  surveille les touches claviers
function keyboardShortcut(e) {

  //pour supprimer le fichier
  if ( e.key === "Enter" && isOpen.value) {
    e.preventDefault()
    deleteElement()
  }
}


onMounted(() => {
    window.addEventListener("keydown", keyboardShortcut)
});

onBeforeUnmount(() => {
    window.removeEventListener("keydown", keyboardShortcut)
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

.contenuPopup img {
    height: 50px;
    width: 50px;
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
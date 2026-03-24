import {ref} from "vue";

export const contraintes_val = ref({
  "Dictionnaire": false,
  "In": false,
  "For": false,
  "Break": false,
  "Class": false,
  "Continue": false,
  "Del": false,
  "Except": false,
  "From": false,
  "Global": false,
  "Import": false,
  "Is": false,
  "Lambda": false,
  "Raise": false,
  "Yield": false,
  "Return": false
});


export const additionnal_contraintes = [
  "Constant",
  "Tuple",
  "Set",
  "Slice",
  "Pass",
  "While"
]
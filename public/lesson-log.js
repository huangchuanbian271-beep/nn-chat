'use strict';

const formElement = document.forms['lesson-form'];
const inputElements = formElement.querySelectorAll('input[type="text"]');

inputElements.forEach((inputElement) => {
  inputElement.addEventListener('keydown', (event) => {
    if (isPressedSubmitKey(event)) {
      event.preventDefault();
      formElement.requestSubmit();
    }
  });
});

function isPressedSubmitKey(event) {
  if (event.key !== 'Enter') {
    return false;
  }
  if (event.ctrlKey) {
    return true;
  }
  if (event.metaKey) {
    return true;
  }
  return false;
}
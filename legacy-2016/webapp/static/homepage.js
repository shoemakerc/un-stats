/*
    homepage.js
    Ian Kapelke, Chris Shoemaker, Joyce Domogalla

    javascript file for homepage.html
 */

//search function available on every page
function onSubmitButton1() {
  var countryNameElement = document.getElementById('name1');
  var url = 'search/' + countryNameElement.value;
  window.location.href = "../" + url;
}

//search function available on every page, homepage has extra search field
function onSubmitButton2() {
  var countryNameElement = document.getElementById('name2');
  var url = 'search/' + countryNameElement.value;
  window.location.href = "../" + url;
}

<<<<<<< HEAD
//Allows user to press "Enter" to begin search instead of pressing "Submit"
=======
//catches enter key user input and calls search function
>>>>>>> 9c0f7bfaefd65c6dfac0733f588202aea20d1f21
function onKeyPress1(keyEvent) {
  if (keyEvent.keyCode == 13) {
    onSubmitButton1();
  }
}

<<<<<<< HEAD
//Allows user to press "Enter" to begin search instead of pressing "Submit"
=======
//catches enter key user input for second search field
>>>>>>> 9c0f7bfaefd65c6dfac0733f588202aea20d1f21
function onKeyPress2(keyEvent) {
  if (keyEvent.keyCode == 13) {
    onSubmitButton2();
  }
}

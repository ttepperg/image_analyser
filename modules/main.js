// Author:
//  Dr. Thor Tepper García
//
// Created:
//   29 JAN 2024
//
// About:
//   An attempt to create an app that recursively traverses a directory tree,
// identifies (image) files with name matching a specific pattern, displays a
// list, and allows user to selectively load one at a time.
//
// References:  See each function

// To check if the File Handling API is supported
// Recommended by:
// https://developer.chrome.com/docs/capabilities/web-apis/file-handling
if ('launchQueue' in window && 'files' in LaunchParams.prototype) {
  // The File Handling API is supported.
} else {
  alert('File Handling API is NOT supported by your browser. Check https:\//developer.mozilla.org/en-US/docs/Web/API/File_System_API for suported browsers')
}

// GLOBAL variables

var fileSubStringArr = ['']; // test whether file name contains substrings

var fileIMGExt = 'png'; // test whether a particular file 'type' is found
var fileIMGContainsArr = ['']; // test whethe filename contains input substring

// IMPORTANT: the following variable contains file data: names and handles
const fileObjectObj = new Object();

// stores random image indices already displayed to avoid repetition
const randomIMGIndex = new Array()

// stores image indices already displayed to avoid repetition
var sequentialIMGIndex = new Array()

// DEFINE VALID FILE TYPES
// Adapted from:
// https://developer.mozilla.org/en-US/docs/Web/API/File_System_API

// image files
const filePickerOptsIMG = {
  types: [
    {
      description: "Images",
      accept: {
        "image/*": [".png", ".gif", ".jpeg", ".jpg"],
      },
    },
  ],
  excludeAcceptAllOption: true,
  multiple: false,
}; // filePickerOptsIMG

// CSV files
const filePickerOptsCSV = {
  types: [
    {
      description: "Text",
      accept: {
        "text/*": [".csv"],
      },
    },
  ],
  excludeAcceptAllOption: true,
  multiple: false,
}; // filePickerOptsCSV


function checkStackSize(){
  // estimate the browser's stack size
  // Adapted from:
  // https://stackoverflow.com/questions/7826992/browser-javascript-stack-size-limit
  var i = 0;
  function inc() {
    i++;
    inc();
  }

  try {
    inc();
  }
  catch(e) {
    // The StackOverflow sandbox adds one frame that is not being counted by this code
    // Incrementing once manually
    i++;
    alert(`Maximum stack size is ${i} in your current browser`);
  };
}; // function checkStackSize()
// checkStackSize();


function updateListMenu(imageName){
  // Update dropdown menu if not already there:
  // Adapted from
  // https://stackoverflow.com/questions/9790845/check-if-an-option-exist-in-select-element-without-jquery
  // MOVE THIS TO A SEPARATE FUNCTION
  let menuSelect = document.querySelector('select#image-list');
  const optionLabels = Array.from(menuSelect.options).map((opt) => opt.value);
  const hasOption = optionLabels.includes(imageName);
  if(!hasOption){
    let option = document.createElement('option');
    option.value = imageName;
    option.textContent = imageName;
    menuSelect.appendChild(option);
  } else {
    alert(`Image ${imageName} already loaded!`)
  }
}; // function updateListMenu()


// Refresh / reload DOM
// create a button
var button = document.createElement('button');
var parentDiv = document.querySelector('div.content');
button.textContent = 'RESET';
button.id = 'reset';
// attach event listener
button.addEventListener('click', (e) => location.reload());
// attach button to parent
parentDiv.appendChild(button);


// READ IN A FILE SEARCH STRING
function handleEnterEvent(e){
  // retrieve the input value upon pressing 'Enter';
  let keystroke = e.key;
  let element = e.currentTarget;
  let value = element.value;
  // if (keystroke == 'Enter') {
    console.log(e.currentTarget);
    console.log(value);
  //   alert(`You entered ${value}`);
    // fileIMGExt = value; // update relevant variable
    value = value.replace(' ', ''); // replace blank spaces
    console.log(value);
    fileIMGContainsArr = value.split(',');  // update relevant variable

  // }
}; // function handleEnterEvent()

let searchLabel = document.createElement('label');
searchLabel.id = 'filen-substring';
searchLabel.textContent = 'Image name contains:'
let searchField = document.createElement('input');
searchField.type = 'search';
searchField.for = 'filen-substring';
searchField.placeholder = `*.${fileIMGExt}`;
// Note: use 'keyup' rather than 'keypress' to get the value *after* it has been entered:
searchField.addEventListener('keyup', (e) => handleEnterEvent(e));
// attach to parent
var parentDiv = document.querySelector('div.content');
parentDiv.appendChild(searchLabel);
parentDiv.appendChild(searchField);

// READ A CSV FILE

// The following asynchronous functions presents a file picker and once a file is chosen, uses the getFile() method to retrieve the contents.
// Adapted from:
// https://developer.mozilla.org/en-US/docs/Web/API/File_System_API

async function loadCSVListFromFS() {
  var fileData = null;
  try {
    // Open file picker and destructure the result the first handle
    const [fileHandle] = await window.showOpenFilePicker(filePickerOptsCSV);
    // get file contents
    fileData = await fileHandle.getFile();
    // console.log(fileData);

  } catch(e){
    console.log(e);
  }
  return fileData;
}; // function getTheFile()

function parseCSVList(fileData){
  // parse a csv file stream
  // REQUIRES: D3 (see index.html)

  // asynchronous open file:
  const openFile = async () =>  {
    try {

      // const fileHandle = fileObjectObj[fileName];
      // console.log(fileName)
      var fileName = fileData.name;
      var fileReader = new FileReader();
      fileReader.readAsText(fileData);
      fileReader.onloadend = function() {
        const fileStream = fileReader.result;
        // console.log(fileStream)
        // do parsing here
        const parsedCSV = d3.csvParse(fileStream, d3.autoType);
        // console.log(parsedCSV);

        // save to list
        fileSubStringArr = parsedCSV.map(a => a[Object.getOwnPropertyNames(a)]);
        console.log(fileSubStringArr);
      };

    }  catch(e) {
        console.log(e);
    }; // try

  }; // openFile()
  const file = openFile(); // actually call the function

}; // function parseCSVList()

async function handleFilePicker(e){
  const fileData = await loadCSVListFromFS(e);
  // console.log('2', fileData);
  parseCSVList(fileData);

}; // function handleFilePicker()

// create a button
var button = document.createElement('button');
button.textContent = 'Load Search List';
button.id = 'file';
// attach event listener
button.addEventListener('click', (e) => handleFilePicker(e) )

// attach button to parent
var parentDiv = document.querySelector('div.content');
parentDiv.appendChild(button);


// READ A DIRECTORY RECUSIVELY AND CONSOLE FULL FILE LIST (ALL TYPES)

// FIND OUT how to select certain types only

// The following have been adapted from:
// https://stackoverflow.com/questions/64283711/how-to-recursively-read-local-files-and-directories-in-web-browser-using-file-sy

async function listAllFilesAndDirs(dirHandle) {
    // recursive function
    // input: directory handle
    // returns: all files and directories recursively

    // may not be needed upon completion:
    const files = [];

    for await (let [name, handle] of dirHandle) {
        const {kind} = handle;
        if (handle.kind === 'directory') {

          // PUSH TO 'FILES' COMMENTED OUT BECAUSE NOT NEEDED AND DANGER OF STACK OVERFLOW
          // NOTE: this is ES6 object literal property value shorthand, i.e.
          // shorthand for {'name': name, 'handle': handle, 'kind': kind}
          // files.push({name, handle, kind});
          // files.push(...await listAllFilesAndDirs(handle)); // recursion

          await listAllFilesAndDirs(handle); // recursion

        } else {

            // check if file name containes specific substrings
            if (fileIMGContainsArr.every((fileSubString) =>  name.includes(String(fileSubString))) & name.includes(fileIMGExt) &
               fileSubStringArr.some((fileSubString) =>  name.includes(String(fileSubString)))
            )
            {
              // console.log('Found ', name);
              fileObjectObj[name] = handle;
            }

            // PUSH TO 'FILES' COMMENTED OUT BECAUSE NOT NEEDED AND DANGER OF STACK OVERFLOW
            // NOTE: this is ES6 object literal property value shorthand, i.e.
            // shorthand for {'name': name, 'handle': handle, 'kind': kind}
            // files.push({name, handle, kind});

        }; // if handle

    }; // for await

    return files;

}; // function listAllFilesAndDirs()

async function dirPickerHandler(e) {
    // on click, asks user to select a folder to recursively list its content

    try {

        const directoryHandle = await window.showDirectoryPicker()

        // display blinking message:
        let blink = document.querySelector('span#blink-text');
        blink.setAttribute('style', 'visibility: visible');

        // may not be needed upon completion:
        const files = await listAllFilesAndDirs(directoryHandle);

        // reset attribute
        blink.setAttribute('style', 'visibility: hidden');

        // update feedback on DOM
        let span = document.querySelector('span#number');
        let totalIMGCCount = Object.entries(fileObjectObj).length
        span.textContent = `${totalIMGCCount}`;

        console.log(`Total image count: ${totalIMGCCount}`);
        // console.log(fileObjectObj);

        // Populate dropdown menu
        // MOVE THIS TO A SEPARATE FUNCTION
        let menuSelect = document.querySelector('select#image-list');
        // clear before adding
        menuSelect.replaceChildren();
        // add an empty option:
        let option = document.createElement('option');
        option.value = ''; // 0 string, to check against when handling a select
        // note: null would be preferred but it gets converted into 'null',
        // making it weird to test against (I think this is a bug)
        option.textContent = 'Select an image to display';
        menuSelect.appendChild(option);
        // now loop through file list and add to menu
        let fileObjectValuesArr = Object.entries(fileObjectObj);
        fileObjectValuesArr.forEach( ([name, handle], index) => {
          let option = document.createElement('option');
          option.value = name;
          option.textContent = `${index+1}. ${name}`;
          menuSelect.appendChild(option);
        }); // fileObjectValuesArr.forEach

    } catch(e) {
        console.log(e);
    }

}; // function dirPickerHandler()

function createImageElement(){
  // create an image element if not existent
  // improve: pass parent element
  // returns img element
  var img = null;
  let imgExists = document.querySelector('img#single');
  if (!imgExists) { // create only if not existent
    img = new Image(700); // width[, height] of Image() constructor
    img.id = 'single';
  } else {
    img = imgExists;
  }
  return img;
}; // function createImageElement()

function createDivElement(){
  // create a div element if not existent
  // improve: pass parent element
  // returns div element
  var div = null;
  let divExists = document.querySelector('div#name');
  if (!divExists) { // create only if not existent
    var div = document.createElement('div');
    div.id = 'name';
  } else {
    var div = divExists;
  }
  return div;
}; // function createImageElement()

function loadIMGFromBufferSelect(fileName) {
    // display an image from buffer selected by user via a dropdown menu

    // create img and parent div (if not existent)
    var img = createImageElement();
    var div = createDivElement();

    // asynchronous open file:
    const openFile = async () =>  {
      try {

        const fileHandle = fileObjectObj[fileName];

        // retrieve index of matching image file
        let fileObjectKeysArray = Object.keys(fileObjectObj);
        let index = fileObjectKeysArray.findIndex(el => el === fileName);

        var file2 = await fileHandle.getFile();
        var name = file2.name;
        var fr = new FileReader();
        fr.readAsDataURL(file2);
        fr.onloadend = function() {
          img.src = fr.result;
          img.name = fileName;
          div.textContent = `Image ${index+1}: ${fileName}`;
        };

        // MODIFY the following to use specific parent element
        let parentDiv = document.querySelector('div.image')
        parentDiv.appendChild(img);
        parentDiv.appendChild(div);

      }  catch(e) {
          console.log(e);
      }; // try

    }; // openFile()
    const file = openFile(); // actually call the function
}; // function loadIMGFromBufferSelect()

function handleSelect(e){
    // handles the user's selection from the dropdown menu
    let fileName = e.currentTarget.value;
    // console.log(fileName);
    if(fileName.length > 0){
      // console.log(`Selected file: ${fileName}`);
      loadIMGFromBufferSelect(fileName);
    };
}; // function handleSelect()

// attach event listener to select element
let menuSelect = document.querySelector('select#image-list');
menuSelect.addEventListener('change', (e) => handleSelect(e));

// create a button
var button = document.createElement('button');
button.textContent = 'Scan Folder Tree';
button.id = 'dir';
// attach event listener
button.addEventListener('click', (e) => dirPickerHandler(e) )
// attach button to parent
var parentDiv = document.querySelector('div.content');
parentDiv.appendChild(button);


// DISPLAY AN IMAGE FROM 'BUFFER' IN SEQUENTIAL ORDER
// WAS RANDOM BEFORE
// Adapted from:
// https://stackoverflow.com/questions/64960309/how-to-use-browser-file-system-api-to-create-an-img

function getRandomInt(min, max) {
  // Adapted from:
  // https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Math/random
  const minCeiled = Math.ceil(min);
  const maxFloored = Math.floor(max);
  return Math.floor(Math.random() * (maxFloored - minCeiled) + minCeiled); // The maximum is exclusive and the minimum is inclusive
}; // function getRandomInt()

// NOT USED:
function loadIMGFromBufferRandom(e) {
    // display a random image from buffer

    // create img and parent div (if not existent)
    var img = createImageElement();
    var div = createDivElement();

    // asynchronous open file:
    const openFile = async () =>  {
      try {

        // Instead of using a file picker, load one file from buffer at random
        let fileObjectValuesArr = Object.entries(fileObjectObj);
        let num_elems = fileObjectValuesArr.length;
        // draw a random number, avoid repetition
        var index = getRandomInt(0,num_elems-1);
        let selectedFileObj = fileObjectValuesArr.slice(index,index+1).pop()
        const fileName = selectedFileObj[0];
        const fileHandle = selectedFileObj[1];
        console.log(fileName)

        var file2 = await fileHandle.getFile();
        var name = file2.name;
        var fr = new FileReader();
        fr.readAsDataURL(file2);
        fr.onloadend = function() {
          img.src = fr.result;
          img.name = fileName;
          div.textContent = fileName;
        };

        // MODIFY the following to use specific parent element
        let parentDiv = document.querySelector('div.image')
        parentDiv.appendChild(img);
        parentDiv.appendChild(div);

        // reset select value
        let menuSelect = document.querySelector('select#image-list');
        menuSelect.value = '';

      }  catch(e) {
          console.log(e);
      }; // try

    }; // openFile()
    const file = openFile(); // actually call the function
    return img;
}; // function loadIMGFromBufferRandom()


function loadIMGFromBufferSequential(e) {
    // display a image from buffer in sequential order

    // create img and parent div (if not existent)
    var img = createImageElement();
    var div = createDivElement();

    // asynchronous open file:
    const openFile = async () =>  {
      try {

        // Instead of using a file picker, load one file from buffer at random
        let fileObjectValuesArr = Object.entries(fileObjectObj);
        let num_elems = fileObjectValuesArr.length;

        let index = 0;
        if(sequentialIMGIndex.length > 0){
          // read last index and update by one
          index = sequentialIMGIndex.pop();
          index = index + 1;
        }
        // add to global object
        sequentialIMGIndex.push(index);

        if (num_elems == 0) {
          alert('No images have been added to list!')
          return; // to avoid error in console
        }
        else if (index >= num_elems) {
          alert('All images from list haven been displayed! Starting at first')
          index = 0;
          sequentialIMGIndex = [index];
        };

        console.log(index);

        let selectedFileObj = fileObjectValuesArr.slice(index,index+1).pop()
        const fileName = selectedFileObj[0];
        const fileHandle = selectedFileObj[1];
        console.log(fileName)

        var file2 = await fileHandle.getFile();
        var name = file2.name;
        var fr = new FileReader();
        fr.readAsDataURL(file2);
        fr.onloadend = function() {
          img.src = fr.result;
          img.name = fileName;
          div.textContent = `Image ${index+1}: ${fileName}`;
        };

        // MODIFY the following to use specific parent element
        let parentDiv = document.querySelector('div.image')
        parentDiv.appendChild(img);
        parentDiv.appendChild(div);

        // reset select value
        let menuSelect = document.querySelector('select#image-list');
        menuSelect.value = '';

      }  catch(e) {
          console.log(e);
      }; // try

    }; // openFile()
    const file = openFile(); // actually call the function
    return img;
}; // function loadIMGFromBufferSequential()

// create a button
var button = document.createElement('button');
var parentDiv = document.querySelector('div.content');
button.textContent = 'Display IMG From List';
button.id = 'img';
// attach event listener
// button.addEventListener('click', (e) => loadIMGFromBufferRandom(e) )
button.addEventListener('click', (e) => loadIMGFromBufferSequential(e) )
// attach button to parent
parentDiv.appendChild(button);


// DISPLAY AN IMAGE FROM FILE
// Adapted from:
// https://stackoverflow.com/questions/64960309/how-to-use-browser-file-system-api-to-create-an-img
function loadIMGFromFS(e) {
    // display an image selected by user via a file picker

    // create img and parent div (if not existent)
    var img = createImageElement();
    var div = createDivElement();

    const openFile = async () =>  {
      try {
        const [fh] = await window.showOpenFilePicker(filePickerOptsIMG);
        var file2 = await fh.getFile();
        var fileName = file2.name;
        var fr = new FileReader();
        fr.readAsDataURL(file2);
        fr.onloadend = function() {
          img.src = fr.result;
          img.name = fileName;
          div.textContent = fileName;
        };

        // add to buffer
        fileObjectObj[fileName] = fh;

        console.log(fileObjectObj);

        // Update dropdown menu if not already there:
        updateListMenu(fileName);

        // update feedback on DOM
        let span = document.querySelector('span#number');
        let totalIMGCCount = Object.entries(fileObjectObj).length
        span.textContent = `${totalIMGCCount}`;

        // MODIFY the following to use specific parent element
        let parentDiv = document.querySelector('div.image')
        parentDiv.appendChild(img);
        parentDiv.appendChild(div);

      }  catch(e) {
          console.log(e);
      }; // try
    }; // openFile()
    const file = openFile(); // actually call the function
}; // function loadIMGFromFS()

// create a button
var button = document.createElement('button');
var parentDiv = document.querySelector('div.content');
button.textContent = 'Load IMG From File';
button.id = 'img';
// attach event listener
button.addEventListener('click', (e) => loadIMGFromFS(e) )
// attach button to parent
parentDiv.appendChild(button);


// SAVE A FILE
// Adapted from:
// https://web.dev/patterns/files/save-a-file#js
const saveFile = async (blob, suggestedName) => {
  // save an image file to disk
  try {
    // Show the file save dialog.
    const handle = await showSaveFilePicker({
      suggestedName,
    });
    // Write the blob to the file.
    const writable = await handle.createWritable();
    await writable.write(blob);
    await writable.close();
    return;
  } catch (err) {
    // Fail silently if the user has simply canceled the dialog.
    if (err.name !== 'AbortError') {
      console.error(err.name, err.message);
      return;
    }
  }
}; // function saveFile()

// create a button
var button = document.createElement('button');
var parentDiv = document.querySelector('div.content');
button.textContent = 'Save current IMG to File';
button.id = 'save';
// attach event listener
button.addEventListener('click', async () => {
  let img = document.querySelector('img#single');
  let suggestedName = img.name;
  const blob = await fetch(img.src).then((response) => response.blob());
  await saveFile(blob, suggestedName);
});
// attach button to parent
parentDiv.appendChild(button);

document.addEventListener('DOMContentLoaded', () => {

    // Initialize Swiper
    const swiper = new Swiper('.swiper-container', {
        loop: true,
        navigation: {
            nextEl: '.swiper-button-next',
            prevEl: '.swiper-button-prev',
        },
    });

    // Control elements
    const fontFamilySelect = document.getElementById('font-family');
    const fontSizeInput = document.getElementById('font-size');
    const fontColorInput = document.getElementById('font-color');
    const addTextBtn = document.getElementById('add-text-btn');

    let selectedTextElement = null;
    let isDragging = false;
    let offsetX, offsetY;

    function updateControls(element) {
        if (element) {
            fontFamilySelect.value = element.style.fontFamily || "'Poppins', sans-serif";
            fontSizeInput.value = parseInt(element.style.fontSize) || 24;
            fontColorInput.value = rgbToHex(element.style.color) || '#ffffff';
        }
    }

    function selectElement(element) {
        if (selectedTextElement) {
            selectedTextElement.classList.remove('selected');
        }
        selectedTextElement = element;
        if (selectedTextElement) {
            selectedTextElement.classList.add('selected');
            updateControls(selectedTextElement);
        }
    }
    
    // Make text boxes draggable and selectable
    function makeDraggable(element) {
        element.addEventListener('mousedown', (e) => {
            // Prevent dragging when trying to edit text
            if (e.target.isContentEditable) {
                isDragging = true;
                selectElement(element);

                offsetX = e.clientX - element.getBoundingClientRect().left;
                offsetY = e.clientY - element.getBoundingClientRect().top;
                
                element.style.cursor = 'grabbing';
            }
        });
    }

    document.addEventListener('mousemove', (e) => {
        if (isDragging && selectedTextElement) {
            e.preventDefault(); // Prevent text selection while dragging
            
            const parent = selectedTextElement.parentElement.getBoundingClientRect();
            
            let newX = e.clientX - parent.left - offsetX;
            let newY = e.clientY - parent.top - offsetY;

            // Boundary checks to keep the element inside its slide
            if (newX < 0) newX = 0;
            if (newY < 0) newY = 0;
            if (newX + selectedTextElement.offsetWidth > parent.width) newX = parent.width - selectedTextElement.offsetWidth;
            if (newY + selectedTextElement.offsetHeight > parent.height) newY = parent.height - selectedTextElement.offsetHeight;

            selectedTextElement.style.left = `${newX}px`;
            selectedTextElement.style.top = `${newY}px`;
        }
    });

    document.addEventListener('mouseup', () => {
        if (isDragging) {
            isDragging = false;
            if (selectedTextElement) {
                selectedTextElement.style.cursor = 'move';
            }
        }
    });

    // Add click listener to all existing and new text boxes
    document.querySelectorAll('.text-box').forEach(el => {
        makeDraggable(el);
        el.addEventListener('click', (e) => {
            e.stopPropagation(); // Prevent slide from de-selecting
            selectElement(el);
        });
    });

    // Deselect when clicking outside
    document.querySelector('.swiper-container').addEventListener('click', (e) => {
        if (!e.target.classList.contains('text-box')) {
            if(selectedTextElement) {
                selectedTextElement.classList.remove('selected');
                selectedTextElement = null;
            }
        }
    });


    // Event Listeners for controls
    fontFamilySelect.addEventListener('change', () => {
        if (selectedTextElement) selectedTextElement.style.fontFamily = fontFamilySelect.value;
    });

    fontSizeInput.addEventListener('input', () => {
        if (selectedTextElement) selectedTextElement.style.fontSize = `${fontSizeInput.value}px`;
    });

    fontColorInput.addEventListener('input', () => {
        if (selectedTextElement) selectedTextElement.style.color = fontColorInput.value;
    });

    // Add new text box functionality
    addTextBtn.addEventListener('click', () => {
        const activeSlide = document.querySelector('.swiper-slide-active');
        if (activeSlide) {
            const newTextBox = document.createElement('div');
            newTextBox.classList.add('text-box');
            newTextBox.setAttribute('contenteditable', 'true');
            newTextBox.textContent = 'New Text';
            newTextBox.style.top = '50%'; // Initial position
            newTextBox.style.left = '50%';
            newTextBox.style.transform = 'translate(-50%, -50%)';
            newTextBox.style.color = fontColorInput.value;
            newTextBox.style.fontSize = `${fontSizeInput.value}px`;
            newTextBox.style.fontFamily = fontFamilySelect.value;


            activeSlide.appendChild(newTextBox);
            makeDraggable(newTextBox);
            newTextBox.addEventListener('click', (e) => {
                e.stopPropagation();
                selectElement(newTextBox)
            });
            selectElement(newTextBox); // Select the new text box immediately
        }
    });
    
    // Helper function to convert RGB to HEX for the color picker
    function rgbToHex(rgb) {
        if (!rgb || rgb.indexOf('rgb') === -1) return rgb;
        let [r, g, b] = rgb.match(/\d+/g).map(Number);
        return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1).toUpperCase();
    }
});
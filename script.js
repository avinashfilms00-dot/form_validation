document.addEventListener('DOMContentLoaded', function() {
    // Initialize form elements
    const form = document.getElementById('contactForm');
    const name = document.getElementById('name');
    const email = document.getElementById('email');
    const message = document.getElementById('message');
    const successMessage = document.getElementById('successMessage');
    const messagesList = document.getElementById('messagesList');
    const clearMessagesBtn = document.getElementById('clearMessages');
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');

    // Initial load of messages
    if (document.querySelector('.tab-btn[data-tab="messages"]').classList.contains('active')) {
        loadMessages();
    }

    // Show error outline
    function showError(input, message) {
        const formControl = input.parentElement;
        formControl.className = 'form-control error';
        const small = formControl.querySelector('.error-text');
        small.innerText = message;
        small.style.visibility = 'visible';
    }

    // Show success outline
    function showSuccess(input) {
        const formControl = input.parentElement;
        formControl.className = 'form-control success';
        const small = formControl.querySelector('.error-text');
        small.style.visibility = 'hidden';
    }

    // Check email is valid
    function checkEmail(input) {
        const re = /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
        if (re.test(input.value.trim())) {
            showSuccess(input);
            return true;
        } else {
            showError(input, 'Please enter a valid email');
            return false;
        }
    }

    // Check required fields
    function checkRequired(inputArr) {
        let isValid = true;
        inputArr.forEach(function(input) {
            if (input.value.trim() === '') {
                showError(input, `${getFieldName(input)} is required`);
                isValid = false;
            } else {
                showSuccess(input);
            }
        });
        return isValid;
    }

    // Check input length
    function checkLength(input, min, max) {
        if (input.value.length < min) {
            showError(input, `${getFieldName(input)} must be at least ${min} characters`);
            return false;
        } else if (input.value.length > max) {
            showError(input, `${getFieldName(input)} must be less than ${max} characters`);
            return false;
        } else {
            showSuccess(input);
            return true;
        }
    }

    // Get fieldname
    function getFieldName(input) {
        return input.id.charAt(0).toUpperCase() + input.id.slice(1);
    }

    // Load stored messages
    function loadMessages() {
        const messages = JSON.parse(localStorage.getItem('contactMessages')) || [];
        messagesList.innerHTML = '';
        
        if (messages.length === 0) {
            messagesList.innerHTML = '<p class="no-messages">No messages stored yet.</p>';
            return;
        }

        messages.forEach(msg => {
            const messageCard = document.createElement('div');
            messageCard.className = 'message-card';
            messageCard.innerHTML = `
                <h3>${msg.name}</h3>
                <p><strong>Email:</strong> ${msg.email}</p>
                <p>${msg.message}</p>
                <div class="date">${new Date(msg.date).toLocaleString()}</div>
            `;
            messagesList.appendChild(messageCard);
        });
    }

    // Store message
    function storeMessage(messageData) {
        const messages = JSON.parse(localStorage.getItem('contactMessages')) || [];
        messages.unshift(messageData);
        localStorage.setItem('contactMessages', JSON.stringify(messages));
        loadMessages();
    }

    // Tab switching
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            tabBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            const tabToShow = btn.dataset.tab;
            tabContents.forEach(content => {
                content.style.display = content.id === tabToShow + 'Tab' ? 'block' : 'none';
            });

            if (tabToShow === 'messages') {
                loadMessages();
            }
        });
    });

    // Clear messages
    clearMessagesBtn.addEventListener('click', () => {
        if (confirm('Are you sure you want to delete all messages?')) {
            localStorage.removeItem('contactMessages');
            loadMessages();
        }
    });

    // Event listeners
    form.addEventListener('submit', function(e) {
        e.preventDefault();

        // Reset success message
        successMessage.classList.remove('show');

        // Validate form
        const isRequired = checkRequired([name, email, message]);
        const isNameValid = checkLength(name, 3, 30);
        const isEmailValid = checkEmail(email);
        const isMessageValid = checkLength(message, 10, 500);

        if (isRequired && isNameValid && isEmailValid && isMessageValid) {
            // Store the message
            const messageData = {
                name: name.value.trim(),
                email: email.value.trim(),
                message: message.value.trim(),
                date: new Date().toISOString()
            };
            storeMessage(messageData);

            // Show success message with animation
            successMessage.classList.add('show');
            
            // Reset form
            form.reset();

            // Reset success states
            [name, email, message].forEach(input => {
                input.parentElement.className = 'form-control';
            });

            // Remove success message after 5 seconds
            setTimeout(() => {
                successMessage.classList.remove('show');
            }, 5000);
        }
    });

    // Real-time validation
    [name, email, message].forEach(input => {
        input.addEventListener('blur', function() {
            if (input.value.trim() !== '') {
                if (input === email) {
                    checkEmail(input);
                } else {
                    checkLength(input, input === name ? 3 : 10, input === name ? 30 : 500);
                }
            }
        });
    });
});
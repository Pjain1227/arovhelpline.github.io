// Wait for the DOM to be fully loaded before executing
document.addEventListener('DOMContentLoaded', function() {
    const calendar = document.getElementById('calendar');
    const timesDiv = document.getElementById('times');
    const emailForm = document.getElementById('email-form');
    const confirmationDiv = document.getElementById('confirmation');
    const selectedAppointmentSpan = document.getElementById('selected-appointment');
    const sessionDatetimeSpan = document.getElementById('session-datetime');
    const userEmailInput = document.getElementById('user-email');
    const userEmailDisplay = document.getElementById('user-email-display');
    const confirmBtn = document.getElementById('confirm-btn');
    const zoomLink = document.getElementById('zoom-link');
    const newAppointmentBtn = document.getElementById('new-appointment');

    // Check if we're on the appointment page
    if (!calendar) {
        console.log('Not on appointment page');
        return; // Exit if not on appointment page
    }

    // Load booked appointments from localStorage or initialize empty object
    let booked = JSON.parse(localStorage.getItem('appointmentBookings')) || {};
    const timeSlots = ["08:00 AM", "12:00 PM", "08:00 PM"];

    // Store the currently selected date and time
    let selectedDate = null;
    let selectedTime = null;
    let selectedDisplayDate = null;

    // Initialize the calendar
    renderCalendar();

    // Set up event listeners
    if (confirmBtn) {
        confirmBtn.addEventListener('click', confirmAppointment);
    }
    if (newAppointmentBtn) {
        newAppointmentBtn.addEventListener('click', resetAppointmentFlow);
    }

    function renderCalendar() {
        console.log('Rendering calendar...');
        calendar.innerHTML = '<h3>Select a Date</h3>';
        timesDiv.innerHTML = '';
        if (emailForm) emailForm.style.display = 'none';
        if (confirmationDiv) confirmationDiv.style.display = 'none';
        
        const today = new Date();
        
        // Create calendar for the next 14 days
        for (let i = 0; i < 14; i++) {
            const date = new Date();
            date.setDate(today.getDate() + i);
            const yyyy = date.getFullYear();
            const mm = String(date.getMonth() + 1).padStart(2, '0');
            const dd = String(date.getDate()).padStart(2, '0');
            const dateStr = `${yyyy}-${mm}-${dd}`;
            
            // Format for display
            const displayDate = formatDisplayDate(date);
            
            const btn = document.createElement('button');
            btn.className = "btn";
            btn.textContent = displayDate;
            
            // Check if date is fully booked
            if (isDateFullyBooked(dateStr)) {
                btn.classList.add('fully-booked');
                btn.textContent = displayDate + " (Fully Booked)";
                btn.disabled = true;
            }
            
            // Disable past dates
            if (i === 0) {
                btn.textContent = "Today - " + displayDate;
            } else if (i === 1) {
                btn.textContent = "Tomorrow - " + displayDate;
            }
            
            btn.addEventListener('click', () => showTimes(dateStr, displayDate));
            calendar.appendChild(btn);
        }
    }

    function formatDisplayDate(date) {
        const options = { weekday: 'short', month: 'short', day: 'numeric' };
        return date.toLocaleDateString('en-US', options);
    }

    function isDateFullyBooked(dateStr) {
        // Check if all time slots are booked for this date
        return timeSlots.every(time => booked[dateStr]?.includes(time));
    }

    function showTimes(date, displayDate) {
        selectedDate = date;
        selectedDisplayDate = displayDate;
        
        timesDiv.innerHTML = `<h3>Available Times for ${displayDate}</h3>`;
        timeSlots.forEach(time => {
            const timeBtn = document.createElement('button');
            timeBtn.className = "btn";
            timeBtn.textContent = time;
            
            if (booked[date]?.includes(time)) {
                timeBtn.disabled = true;
                timeBtn.textContent = time + " (Booked)";
                timeBtn.classList.add('disabled');
            } else {
                timeBtn.addEventListener('click', () => showEmailForm(time, displayDate));
            }
            
            timesDiv.appendChild(timeBtn);
        });
    }

    function showEmailForm(time, displayDate) {
        selectedTime = time;
        
        // Show the email form
        selectedAppointmentSpan.textContent = `${displayDate} at ${time}`;
        emailForm.style.display = 'block';
        
        // Scroll to the form
        emailForm.scrollIntoView({ behavior: 'smooth' });
    }

    function confirmAppointment() {
        const email = userEmailInput.value.trim();
        
        // Basic email validation
        if (!email || !isValidEmail(email)) {
            alert('Please enter a valid email address to confirm your appointment.');
            return;
        }
        
        // Mark the time as booked
        if (!booked[selectedDate]) {
            booked[selectedDate] = [];
        }
        booked[selectedDate].push(selectedTime);
        
        // Save to localStorage
        localStorage.setItem('appointmentBookings', JSON.stringify(booked));
        
        // Show confirmation with Zoom link
        sessionDatetimeSpan.textContent = `${selectedDisplayDate} at ${selectedTime}`;
        userEmailDisplay.textContent = email;
        emailForm.style.display = 'none';
        confirmationDiv.style.display = 'block';
        
        // Scroll to confirmation
        confirmationDiv.scrollIntoView({ behavior: 'smooth' });
        
        console.log(`Appointment booked: ${selectedDate} at ${selectedTime} for ${email}`);
        
        // Clear the email field for next time
        userEmailInput.value = '';
    }

    function resetAppointmentFlow() {
        // Reset everything and go back to the beginning
        selectedDate = null;
        selectedTime = null;
        selectedDisplayDate = null;
        renderCalendar();
    }

    function isValidEmail(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    }
});
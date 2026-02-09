// DOM Elements
const bookingForm = document.getElementById('bookingForm');
const checkinInput = document.getElementById('checkin');
const checkoutInput = document.getElementById('checkout');
const checkinDay = document.getElementById('checkin-day');
const checkinDate = document.getElementById('checkin-date');
const checkoutDay = document.getElementById('checkout-day');
const checkoutDate = document.getElementById('checkout-date');
const nightsCount = document.getElementById('nights-count');
const roomOptions = document.querySelectorAll('.room-option');
const roomTypeInput = document.getElementById('roomType');
const adultsCount = document.getElementById('adults-count');
const childrenCount = document.getElementById('children-count');
const adultsDecrease = document.querySelector('[data-target="adults"][data-action="decrease"]');
const adultsIncrease = document.querySelector('[data-target="adults"][data-action="increase"]');
const childrenDecrease = document.querySelector('[data-target="children"][data-action="decrease"]');
const childrenIncrease = document.querySelector('[data-target="children"][data-action="increase"]');
const requestOptions = document.querySelectorAll('.request-option');
const customRequest = document.getElementById('customRequest');
const charCount = document.getElementById('char-count');
const summaryToggle = document.getElementById('summaryToggle');
const summaryContent = document.getElementById('summaryContent');
const clearBtn = document.getElementById('clearBtn');
const successModal = document.getElementById('successModal');
const newBookingBtn = document.getElementById('newBookingBtn');
const printBtn = document.getElementById('printBtn');
const termsCheckbox = document.getElementById('terms');

// Summary elements
const roomRate = document.getElementById('room-rate');
const nights = document.getElementById('nights');
const roomTotal = document.getElementById('room-total');
const serviceFee = document.getElementById('service-fee');
const totalAmount = document.getElementById('total-amount');
const btnTotal = document.getElementById('btn-total');

// Modal elements
const bookingRef = document.getElementById('bookingRef');
const confirmCheckin = document.getElementById('confirmCheckin');
const confirmCheckout = document.getElementById('confirmCheckout');
const confirmRoom = document.getElementById('confirmRoom');
const confirmGuests = document.getElementById('confirmGuests');
const confirmTotal = document.getElementById('confirmTotal');

// Error elements
const checkinError = document.getElementById('checkin-error');
const checkoutError = document.getElementById('checkout-error');
const roomtypeError = document.getElementById('roomtype-error');
const termsError = document.getElementById('terms-error');

// Room prices
const roomPrices = {
    'deluxe': 999,
    'premium': 1499,
    'executive': 1999,
    'presidential': 2599
};

// Room names
const roomNames = {
    'deluxe': 'Deluxe Room',
    'premium': 'Premium Suite',
    'executive': 'Executive Suite',
    'presidential': 'Presidential Suite'
};

// State variables
let selectedRoom = '';
let selectedRequests = new Set();
let bookingData = {};

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    // Set minimum date to today
    const today = new Date().toISOString().split('T')[0];
    checkinInput.min = today;
    
    // Set checkout min to tomorrow
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    checkoutInput.min = tomorrow.toISOString().split('T')[0];
    
    // Set default dates (tomorrow and day after tomorrow)
    const defaultCheckin = new Date();
    defaultCheckin.setDate(defaultCheckin.getDate() + 1);
    const defaultCheckout = new Date(defaultCheckin);
    defaultCheckout.setDate(defaultCheckout.getDate() + 3);
    
    checkinInput.value = defaultCheckin.toISOString().split('T')[0];
    checkoutInput.value = defaultCheckout.toISOString().split('T')[0];
    
    updateDateDisplays();
    calculateNights();
    
    // Select first room by default
    selectRoom(roomOptions[0]);
    
    // Initialize counters
    updateCounterDisplay();
    
    // Initialize summary
    updatePriceSummary();
    
    // Set up event listeners
    setupEventListeners();
});

// Set up all event listeners
function setupEventListeners() {
    // Date inputs
    checkinInput.addEventListener('change', handleDateChange);
    checkoutInput.addEventListener('change', handleDateChange);
    
    // Room selection
    roomOptions.forEach(option => {
        option.addEventListener('click', () => selectRoom(option));
    });
    
    // Guest counters
    adultsDecrease.addEventListener('click', () => adjustCounter('adults', -1));
    adultsIncrease.addEventListener('click', () => adjustCounter('adults', 1));
    childrenDecrease.addEventListener('click', () => adjustCounter('children', -1));
    childrenIncrease.addEventListener('click', () => adjustCounter('children', 1));
    
    // Special requests
    requestOptions.forEach(option => {
        option.addEventListener('click', () => toggleRequest(option));
    });
    
    // Custom request textarea
    customRequest.addEventListener('input', updateCharCount);
    
    // Summary toggle
    summaryToggle.addEventListener('click', toggleSummary);
    
    // Form submission
    bookingForm.addEventListener('submit', handleFormSubmit);
    
    // Clear button
    clearBtn.addEventListener('click', clearForm);
    
    // Modal buttons
    newBookingBtn.addEventListener('click', resetForm);
    printBtn.addEventListener('click', printBookingDetails);
}

// Handle date changes
function handleDateChange(e) {
    const input = e.target;
    const otherInput = input.id === 'checkin' ? checkoutInput : checkinInput;
    
    if (input.id === 'checkin') {
        // Update checkout min date to be at least one day after checkin
        const minCheckout = new Date(input.value);
        minCheckout.setDate(minCheckout.getDate() + 1);
        checkoutInput.min = minCheckout.toISOString().split('T')[0];
        
        // If checkout is before new checkin, adjust it
        if (new Date(checkoutInput.value) <= new Date(input.value)) {
            minCheckout.setDate(minCheckout.getDate() + 1);
            checkoutInput.value = minCheckout.toISOString().split('T')[0];
        }
    }
    
    // Validate dates
    validateDates();
    
    // Update displays and calculations
    updateDateDisplays();
    calculateNights();
    updatePriceSummary();
}

// Validate date inputs
function validateDates() {
    const checkinDate = new Date(checkinInput.value);
    const checkoutDate = new Date(checkoutInput.value);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // Clear previous errors
    checkinError.textContent = '';
    checkoutError.textContent = '';
    checkinInput.parentElement.parentElement.classList.remove('error');
    checkoutInput.parentElement.parentElement.classList.remove('error');
    
    let isValid = true;
    
    // Check if checkin is in the past
    if (checkinDate < today) {
        checkinError.textContent = 'Check-in date cannot be in the past';
        checkinInput.parentElement.parentElement.classList.add('error');
        isValid = false;
    }
    
    // Check if checkout is after checkin
    if (checkoutDate <= checkinDate) {
        checkoutError.textContent = 'Check-out date must be after check-in date';
        checkoutInput.parentElement.parentElement.classList.add('error');
        isValid = false;
    }
    
    // Check if stay is too long (30 days max)
    const nightDiff = Math.ceil((checkoutDate - checkinDate) / (1000 * 60 * 60 * 24));
    if (nightDiff > 30) {
        checkoutError.textContent = 'Maximum stay is 30 nights';
        checkoutInput.parentElement.parentElement.classList.add('error');
        isValid = false;
    }
    
    return isValid;
}

// Update date displays
function updateDateDisplays() {
    if (checkinInput.value) {
        const checkinDateObj = new Date(checkinInput.value);
        checkinDay.textContent = getDayName(checkinDateObj);
        checkinDate.textContent = formatDate(checkinDateObj);
    }
    
    if (checkoutInput.value) {
        const checkoutDateObj = new Date(checkoutInput.value);
        checkoutDay.textContent = getDayName(checkoutDateObj);
        checkoutDate.textContent = formatDate(checkoutDateObj);
    }
}

// Calculate number of nights
function calculateNights() {
    if (!checkinInput.value || !checkoutInput.value) {
        nightsCount.textContent = '0';
        return 0;
    }
    
    const checkin = new Date(checkinInput.value);
    const checkout = new Date(checkoutInput.value);
    const timeDiff = checkout.getTime() - checkin.getTime();
    const nights = Math.ceil(timeDiff / (1000 * 3600 * 24));
    
    nightsCount.textContent = nights > 0 ? nights : '0';
    return nights > 0 ? nights : 0;
}

// Select room
function selectRoom(roomElement) {
    // Remove active class from all rooms
    roomOptions.forEach(option => {
        option.classList.remove('selected');
        option.querySelector('.radio-btn').classList.remove('selected');
    });
    
    // Add active class to selected room
    roomElement.classList.add('selected');
    roomElement.querySelector('.radio-btn').classList.add('selected');
    
    // Update selected room
    selectedRoom = roomElement.dataset.room;
    roomTypeInput.value = selectedRoom;
    
    // Clear error
    roomtypeError.textContent = '';
    roomElement.classList.remove('error');
    
    // Update price summary
    updatePriceSummary();
}

// Adjust guest counter
function adjustCounter(type, change) {
    let currentCount = parseInt(document.getElementById(`${type}-count`).textContent);
    let newCount = currentCount + change;
    
    // Set limits
    if (type === 'adults') {
        if (newCount < 1) newCount = 1;
        if (newCount > 4) newCount = 4;
    } else if (type === 'children') {
        if (newCount < 0) newCount = 0;
        if (newCount > 2) newCount = 2;
        
        // Check total guests (max 4)
        const adults = parseInt(adultsCount.textContent);
        if (adults + newCount > 4) {
            newCount = 4 - adults;
        }
    }
    
    // Update display
    document.getElementById(`${type}-count`).textContent = newCount;
    updateCounterDisplay();
}

// Update counter display with validation
function updateCounterDisplay() {
    const adults = parseInt(adultsCount.textContent);
    const children = parseInt(childrenCount.textContent);
    const total = adults + children;
    
    // Disable/enable buttons based on limits
    adultsDecrease.disabled = adults <= 1;
    adultsIncrease.disabled = total >= 4 || adults >= 4;
    childrenDecrease.disabled = children <= 0;
    childrenIncrease.disabled = total >= 4 || children >= 2;
    
    // Update price summary
    updatePriceSummary();
}

// Toggle special request
function toggleRequest(option) {
    const request = option.dataset.request;
    
    if (selectedRequests.has(request)) {
        selectedRequests.delete(request);
        option.classList.remove('selected');
    } else {
        selectedRequests.add(request);
        option.classList.add('selected');
    }
}

// Update character count for custom request
function updateCharCount() {
    const length = customRequest.value.length;
    charCount.textContent = length;
    
    // Limit to 200 characters
    if (length > 200) {
        customRequest.value = customRequest.value.substring(0, 200);
        charCount.textContent = 200;
        charCount.style.color = '#dc2626';
    } else if (length > 180) {
        charCount.style.color = '#ea580c';
    } else {
        charCount.style.color = '#6b7280';
    }
}

// Toggle price summary visibility
function toggleSummary() {
    const isExpanded = summaryContent.style.maxHeight && summaryContent.style.maxHeight !== '0px';
    
    if (isExpanded) {
        summaryContent.style.maxHeight = '0px';
        summaryContent.style.opacity = '0';
        summaryToggle.querySelector('i').classList.remove('fa-chevron-up');
        summaryToggle.querySelector('i').classList.add('fa-chevron-down');
    } else {
        summaryContent.style.maxHeight = summaryContent.scrollHeight + 'px';
        summaryContent.style.opacity = '1';
        summaryToggle.querySelector('i').classList.remove('fa-chevron-down');
        summaryToggle.querySelector('i').classList.add('fa-chevron-up');
    }
}

// Update price summary
function updatePriceSummary() {
    const nights = calculateNights();
    const roomPrice = selectedRoom ? roomPrices[selectedRoom] : 0;
    const roomTotalAmount = roomPrice * nights;
    const serviceFeeAmount = roomTotalAmount * 0.1; // 10% service fee
    const total = roomTotalAmount + serviceFeeAmount;
    
    // Update summary display
    roomRate.textContent = formatCurrency(roomPrice);
    roomTotal.textContent = formatCurrency(roomTotalAmount);
    serviceFee.textContent = formatCurrency(serviceFeeAmount);
    this.nights.textContent = nights;
    totalAmount.textContent = formatCurrency(total);
    btnTotal.textContent = formatCurrency(total);
}

// Handle form submission
function handleFormSubmit(e) {
    e.preventDefault();
    
    // Validate form
    if (!validateForm()) {
        return;
    }
    
    // Collect booking data
    bookingData = {
        checkin: checkinInput.value,
        checkout: checkoutInput.value,
        roomType: selectedRoom,
        roomName: roomNames[selectedRoom],
        adults: parseInt(adultsCount.textContent),
        children: parseInt(childrenCount.textContent),
        specialRequests: Array.from(selectedRequests),
        customRequest: customRequest.value,
        nights: calculateNights(),
        roomPrice: roomPrices[selectedRoom],
        total: calculateTotal()
    };
    
    // Generate booking reference
    const bookingReference = 'EL-' + Math.random().toString(36).substring(2, 9).toUpperCase();
    bookingData.bookingRef = bookingReference;
    
    // Update modal with booking details
    updateModalDetails();
    
    // Show success modal
    successModal.style.display = 'flex';
    
    // Reset form validation
    resetValidation();
}

// Validate entire form
function validateForm() {
    let isValid = true;
    
    // Clear all errors
    resetValidation();
    
    // Validate dates
    if (!validateDates()) {
        isValid = false;
    }
    
    // Validate room selection
    if (!selectedRoom) {
        roomtypeError.textContent = 'Please select a room type';
        roomOptions[0].parentElement.classList.add('error');
        isValid = false;
    }
    
    // Validate terms agreement
    if (!termsCheckbox.checked) {
        termsError.textContent = 'You must agree to the terms and conditions';
        isValid = false;
    }
    
    return isValid;
}

// Reset validation errors
function resetValidation() {
    checkinError.textContent = '';
    checkoutError.textContent = '';
    roomtypeError.textContent = '';
    termsError.textContent = '';
    
    checkinInput.parentElement.parentElement.classList.remove('error');
    checkoutInput.parentElement.parentElement.classList.remove('error');
    roomOptions[0].parentElement.classList.remove('error');
}

// Calculate total amount
function calculateTotal() {
    const nights = calculateNights();
    const roomPrice = selectedRoom ? roomPrices[selectedRoom] : 0;
    const roomTotalAmount = roomPrice * nights;
    const serviceFeeAmount = roomTotalAmount * 0.1;
    return roomTotalAmount + serviceFeeAmount;
}

// Update modal with booking details
function updateModalDetails() {
    bookingRef.textContent = bookingData.bookingRef;
    confirmCheckin.textContent = formatDate(new Date(bookingData.checkin));
    confirmCheckout.textContent = formatDate(new Date(bookingData.checkout));
    confirmRoom.textContent = bookingData.roomName;
    confirmGuests.textContent = `${bookingData.adults} Adult${bookingData.adults > 1 ? 's' : ''}${bookingData.children > 0 ? `, ${bookingData.children} Child${bookingData.children > 1 ? 'ren' : ''}` : ''}`;
    confirmTotal.textContent = formatCurrency(bookingData.total);
}

// Clear form
function clearForm() {
    if (confirm('Are you sure you want to clear all form data?')) {
        resetForm();
    }
}

// Reset form to initial state
function resetForm() {
    // Reset dates to defaults
    const defaultCheckin = new Date();
    defaultCheckin.setDate(defaultCheckin.getDate() + 1);
    const defaultCheckout = new Date(defaultCheckin);
    defaultCheckout.setDate(defaultCheckout.getDate() + 3);
    
    checkinInput.value = defaultCheckin.toISOString().split('T')[0];
    checkoutInput.value = defaultCheckout.toISOString().split('T')[0];
    
    // Reset room selection
    selectRoom(roomOptions[0]);
    
    // Reset guest counters
    adultsCount.textContent = '2';
    childrenCount.textContent = '0';
    updateCounterDisplay();
    
    // Reset special requests
    selectedRequests.clear();
    requestOptions.forEach(option => option.classList.remove('selected'));
    
    // Reset custom request
    customRequest.value = '';
    updateCharCount();
    
    // Reset terms checkbox
    termsCheckbox.checked = false;
    
    // Reset validation
    resetValidation();
    
    // Update displays
    updateDateDisplays();
    calculateNights();
    updatePriceSummary();
    
    // Close modal if open
    successModal.style.display = 'none';
}

// Print booking details
function printBookingDetails() {
    const printWindow = window.open('', '_blank');
    const printContent = `
        <html>
        <head>
            <title>Booking Confirmation - Elite Suites</title>
            <style>
                body { font-family: Arial, sans-serif; padding: 20px; }
                .header { text-align: center; margin-bottom: 30px; }
                .logo { font-size: 24px; font-weight: bold; color: #8b5a2b; }
                .title { font-size: 20px; margin: 10px 0; }
                .details { border: 1px solid #ddd; padding: 20px; border-radius: 5px; }
                .detail-row { display: flex; justify-content: space-between; margin: 10px 0; }
                .detail-label { font-weight: bold; }
                .total { font-size: 18px; font-weight: bold; border-top: 2px solid #000; padding-top: 10px; margin-top: 20px; }
                .note { margin-top: 20px; font-style: italic; color: #666; }
            </style>
        </head>
        <body>
            <div class="header">
                <div class="logo">Elite Suites</div>
                <div class="title">Booking Confirmation</div>
                <div>Reference: ${bookingData.bookingRef}</div>
            </div>
            <div class="details">
                <div class="detail-row">
                    <span class="detail-label">Check-in:</span>
                    <span>${formatDate(new Date(bookingData.checkin))}</span>
                </div>
                <div class="detail-row">
                    <span class="detail-label">Check-out:</span>
                    <span>${formatDate(new Date(bookingData.checkout))}</span>
                </div>
                <div class="detail-row">
                    <span class="detail-label">Room Type:</span>
                    <span>${bookingData.roomName}</span>
                </div>
                <div class="detail-row">
                    <span class="detail-label">Guests:</span>
                    <span>${bookingData.adults} Adult${bookingData.adults > 1 ? 's' : ''}${bookingData.children > 0 ? `, ${bookingData.children} Child${bookingData.children > 1 ? 'ren' : ''}` : ''}</span>
                </div>
                <div class="detail-row">
                    <span class="detail-label">Nights:</span>
                    <span>${bookingData.nights}</span>
                </div>
                <div class="detail-row">
                    <span class="detail-label">Room Rate:</span>
                    <span>${formatCurrency(bookingData.roomPrice)} per night</span>
                </div>
                <div class="detail-row total">
                    <span class="detail-label">Total Amount:</span>
                    <span>${formatCurrency(bookingData.total)}</span>
                </div>
            </div>
            <div class="note">
                <p>Thank you for choosing Elite Suites. A confirmation email has been sent with these details.</p>
                <p>For any changes, please contact: 1-888-ELITE-HELP</p>
            </div>
        </body>
        </html>
    `;
    
    printWindow.document.write(printContent);
    printWindow.document.close();
    printWindow.print();
}

// Helper functions
function getDayName(date) {
    return date.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase();
}

function formatDate(date) {
    return date.toLocaleDateString('en-US', { 
        day: 'numeric', 
        month: 'short', 
        year: 'numeric' 
    });
}

function formatCurrency(amount) {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
    }).format(amount).replace('₹', '₹ ');
}
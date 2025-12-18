// Wizard State
let currentStep = 0;
const totalSteps = 5; // 0 to 5 (0 is intro, 5 is final form step, then success)

// DOM Elements
const steps = document.querySelectorAll('.step');
const progressFill = document.getElementById('progress-fill');
const failureSelect = document.getElementById('failure-point-select');
const failureOtherInput = document.getElementById('failure-point-other');

// Navigation
function showStep(stepIndex) {
    steps.forEach((step, index) => {
        step.classList.remove('active');
        if ( step.dataset.step == stepIndex || (stepIndex === 'success' && step.dataset.step === 'success') ) {
            step.classList.add('active');
        }
    });

    // Update Progress
    if (stepIndex === 'success') {
        progressFill.style.width = '100%';
    } else {
        const percentage = (stepIndex / totalSteps) * 100;
        progressFill.style.width = `${percentage}%`;
    }

    currentStep = stepIndex;
}

function nextStep() {
    if (!validateStep(currentStep)) return;
    
    if (currentStep < totalSteps) {
        showStep(currentStep + 1);
    }
}

function prevStep() {
    if (currentStep > 0) {
        showStep(currentStep - 1);
    }
}

function restart() {
    // Clear form
    document.getElementById('role-select').value = "";
    document.getElementById('process-description').value = "";
    document.getElementById('failure-point-select').value = "";
    document.getElementById('failure-point-other').value = "";
    document.getElementById('workaround').value = "";
    document.getElementById('urgency-range').value = 3;
    const radios = document.querySelectorAll('input[name="pay"]');
    radios.forEach(r => r.checked = false);
    
    showStep(0);
}

// Validation
function validateStep(step) {
    if (step === 0) return true; // Intro

    if (step === 1) {
        const role = document.getElementById('role-select').value;
        if (!role) {
            alert('Please select a role.');
            return false;
        }
    }
    if (step === 2) {
        const desc = document.getElementById('process-description').value.trim();
        if (!desc) {
            alert('Please describe the process.');
            return false;
        }
    }
    if (step === 3) {
        const failure = document.getElementById('failure-point-select').value;
        if (!failure) {
            alert('Please select where it breaks.');
            return false;
        }
        if (failure === 'other') {
            const other = document.getElementById('failure-point-other').value.trim();
            if(!other) {
                alert('Please specify the failure point.');
                return false;
            }
        }
    }
    // Step 4 (Workaround) is optional
    if (step === 5) {
        const pay = document.querySelector('input[name="pay"]:checked');
        // Pay is technically optional but good to have. Let's make it mandatory for better signal.
        if (!pay) {
            alert('Please tell us if you would pay for a solution.');
            return false;
        }
    }
    return true;
}

// "Other" toggle for Failure Point
failureSelect.addEventListener('change', (e) => {
    if (e.target.value === 'other') {
        failureOtherInput.classList.remove('hidden');
    } else {
        failureOtherInput.classList.add('hidden');
    }
});

// Data persistence
function submitForm() {
    if (!validateStep(5)) return;

    const data = {
        id: Date.now().toString(),
        timestamp: new Date().toISOString(),
        role: document.getElementById('role-select').value,
        description: document.getElementById('process-description').value.trim(),
        failurePoint: document.getElementById('failure-point-select').value,
        failurePointOther: document.getElementById('failure-point-other').value.trim(),
        workaround: document.getElementById('workaround').value.trim(),
        urgency: document.getElementById('urgency-range').value,
        willingnessToPay: document.querySelector('input[name="pay"]:checked').value
    };

    saveToLocalStorage(data);
    showStep('success');
}

function saveToLocalStorage(record) {
    const STORAGE_KEY = 'process_mate_responses';
    let responses = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    responses.push(record);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(responses));
}

// Export Function (global scope for footer link)
window.exportData = function(e) {
    if(e) e.preventDefault();
    const STORAGE_KEY = 'process_mate_responses';
    const rawData = localStorage.getItem(STORAGE_KEY);
    
    if (!rawData || JSON.parse(rawData).length === 0) {
        alert('No data to export yet.');
        return;
    }

    const blob = new Blob([rawData], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `process_mate_data_${new Date().toISOString().slice(0,10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

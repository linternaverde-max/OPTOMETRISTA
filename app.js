// Initial data structure
let patients = JSON.parse(localStorage.getItem('optoPatients')) || [];

// DOM Elements
const navBtns = document.querySelectorAll('.nav-btn');
const views = document.querySelectorAll('.view-section');
const patientForm = document.getElementById('patientForm');
const patientsList = document.getElementById('patientsList');
const searchInput = document.getElementById('searchPatient');
const toast = document.getElementById('toast');
const kardexContent = document.getElementById('kardexContent');
const backToDashboardBtn = document.getElementById('backToDashboard');
const formTitle = document.getElementById('formTitle');
const cancelFormBtn = document.getElementById('cancelForm');

// Navigation Logic
navBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        const targetView = btn.getAttribute('data-target');
        navigateTo(targetView);
    });
});

function navigateTo(viewId) {
    // Update active nav button
    navBtns.forEach(btn => {
        if (btn.getAttribute('data-target') === viewId) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });

    // Show target view, hide others
    views.forEach(view => {
        if (view.id === viewId) {
            view.classList.add('active');
        } else {
            view.classList.remove('active');
        }
    });

    if (viewId === 'dashboard') {
        renderPatients();
    } else if (viewId === 'add-patient') {
        resetForm();
    }
}

backToDashboardBtn.addEventListener('click', () => {
    navigateTo('dashboard');
});

cancelFormBtn.addEventListener('click', () => {
    navigateTo('dashboard');
});

// Render Patients List
function renderPatients(filter = '') {
    patientsList.innerHTML = '';
    
    const filteredPatients = patients.filter(p => 
        p.fullName.toLowerCase().includes(filter.toLowerCase()) ||
        p.phone.includes(filter)
    );

    if (filteredPatients.length === 0) {
        patientsList.innerHTML = '<p style="color: var(--text-muted); grid-column: 1/-1; text-align: center; padding: 40px;">No se encontraron pacientes.</p>';
        return;
    }

    filteredPatients.forEach(patient => {
        const latestRecord = patient.records[patient.records.length - 1];
        
        const card = document.createElement('div');
        card.className = 'patient-card';
        card.innerHTML = `
            <div class="patient-name">${patient.fullName}</div>
            <div class="patient-detail"><i class="fa-solid fa-phone"></i> ${patient.phone}</div>
            ${patient.email ? `<div class="patient-detail"><i class="fa-solid fa-envelope"></i> ${patient.email}</div>` : ''}
            <div class="patient-meta">
                <span>Última visita: ${formatDate(latestRecord.consultDate)}</span>
                <span class="badge">${patient.records.length} consultas</span>
            </div>
        `;
        
        card.addEventListener('click', () => openKardex(patient.id));
        patientsList.appendChild(card);
    });
}

// Search Functionality
searchInput.addEventListener('input', (e) => {
    renderPatients(e.target.value);
});

// Open Kardex View
function openKardex(patientId) {
    const patient = patients.find(p => p.id === patientId);
    if (!patient) return;

    let recordsHTML = '';
    
    // Sort records newest first
    const sortedRecords = [...patient.records].sort((a, b) => new Date(b.consultDate) - new Date(a.consultDate));

    sortedRecords.forEach(record => {
        recordsHTML += `
            <div class="record-card">
                <div class="record-date">
                    <span><i class="fa-solid fa-calendar-day"></i> Consulta del ${formatDate(record.consultDate)}</span>
                    <span style="color: var(--text-muted); font-weight: normal;">Costo: $${record.cost}</span>
                </div>
                
                <div class="grid-2col" style="margin-bottom: 20px;">
                    <!-- OD -->
                    <div class="data-group">
                        <h4>Ojo Derecho (OD)</h4>
                        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px; background: #fff; padding: 12px; border-radius: 6px; border: 1px solid #eee;">
                            <div><small style="color: #888;">Esfera:</small> ${record.od.esfera || '-'}</div>
                            <div><small style="color: #888;">Cilindro:</small> ${record.od.cilindro || '-'}</div>
                            <div><small style="color: #888;">Eje:</small> ${record.od.eje || '-'}</div>
                            <div><small style="color: #888;">Adición:</small> ${record.od.adicion || '-'}</div>
                            <div><small style="color: #888;">AV:</small> ${record.od.av || '-'}</div>
                            <div><small style="color: #888;">DP:</small> ${record.od.dp || '-'}</div>
                        </div>
                    </div>
                    <!-- OI -->
                    <div class="data-group">
                        <h4>Ojo Izquierdo (OI)</h4>
                        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px; background: #fff; padding: 12px; border-radius: 6px; border: 1px solid #eee;">
                            <div><small style="color: #888;">Esfera:</small> ${record.oi.esfera || '-'}</div>
                            <div><small style="color: #888;">Cilindro:</small> ${record.oi.cilindro || '-'}</div>
                            <div><small style="color: #888;">Eje:</small> ${record.oi.eje || '-'}</div>
                            <div><small style="color: #888;">Adición:</small> ${record.oi.adicion || '-'}</div>
                            <div><small style="color: #888;">AV:</small> ${record.oi.av || '-'}</div>
                            <div><small style="color: #888;">DP:</small> ${record.oi.dp || '-'}</div>
                        </div>
                    </div>
                </div>

                <div class="grid-2col">
                    <div class="data-group">
                        <h4>Diagnóstico / Notas</h4>
                        <p>${record.diagnosis || 'Sin notas.'}</p>
                        ${record.studies ? `<h4>Estudios Solicitados</h4><p>${record.studies}</p>` : ''}
                    </div>
                    <div class="data-group">
                        <h4>Próxima Cita</h4>
                        <p>${record.nextApptDate ? formatDate(record.nextApptDate) + ' - ' + record.nextApptReason : 'No programada'}</p>
                    </div>
                </div>
            </div>
        `;
    });

    kardexContent.innerHTML = `
        <div class="kardex-header-card">
            <h2>${patient.fullName}</h2>
            <p><i class="fa-solid fa-cake-candles"></i> ${patient.age} años | <i class="fa-solid fa-phone"></i> ${patient.phone} ${patient.email ? `| <i class="fa-solid fa-envelope"></i> ${patient.email}` : ''}</p>
            <div class="kardex-actions">
                <button class="btn-icon" title="Añadir nueva consulta a este paciente" onclick="addConsultation('${patient.id}')">
                    <i class="fa-solid fa-plus"></i>
                </button>
                <button class="btn-icon" title="Editar datos personales" onclick="editPatient('${patient.id}')">
                    <i class="fa-solid fa-pen"></i>
                </button>
            </div>
        </div>
        <div class="kardex-body">
            <h3>Historial Clínico</h3>
            <div class="record-history">
                ${recordsHTML}
            </div>
        </div>
    `;

    navigateTo('kardex-view');
}

// Form Submission
patientForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const patientId = document.getElementById('patientId').value;
    
    const personalData = {
        fullName: document.getElementById('fullName').value,
        age: document.getElementById('age').value,
        phone: document.getElementById('phone').value,
        email: document.getElementById('email').value,
    };

    const recordData = {
        id: generateId(),
        consultDate: document.getElementById('consultDate').value,
        od: {
            esfera: document.getElementById('odEsfera').value,
            cilindro: document.getElementById('odCilindro').value,
            eje: document.getElementById('odEje').value,
            adicion: document.getElementById('odAdicion').value,
            av: document.getElementById('odAV').value,
            dp: document.getElementById('odDP').value,
        },
        oi: {
            esfera: document.getElementById('oiEsfera').value,
            cilindro: document.getElementById('oiCilindro').value,
            eje: document.getElementById('oiEje').value,
            adicion: document.getElementById('oiAdicion').value,
            av: document.getElementById('oiAV').value,
            dp: document.getElementById('oiDP').value,
        },
        studies: document.getElementById('studies').value,
        diagnosis: document.getElementById('diagnosis').value,
        cost: document.getElementById('cost').value,
        nextApptDate: document.getElementById('nextApptDate').value,
        nextApptReason: document.getElementById('nextApptReason').value
    };

    if (patientId) {
        // Editing existing or adding new consultation
        const patientIndex = patients.findIndex(p => p.id === patientId);
        if (patientIndex > -1) {
            // Update personal data
            patients[patientIndex] = { ...patients[patientIndex], ...personalData };
            
            // Check if we are just updating the latest record or adding a new one
            // For simplicity, if we are editing from Kardex (add consultation), we push.
            // In this implementation, the form always adds a new record if filled.
            patients[patientIndex].records.push(recordData);
        }
    } else {
        // New patient
        const newPatient = {
            id: generateId(),
            ...personalData,
            records: [recordData]
        };
        patients.push(newPatient);
    }

    saveData();
    showToast('Registro guardado exitosamente');
    navigateTo('dashboard');
});

// Setup Form for New Consultation on Existing Patient
window.addConsultation = function(patientId) {
    const patient = patients.find(p => p.id === patientId);
    if (!patient) return;

    resetForm();
    formTitle.textContent = 'Nueva Consulta - ' + patient.fullName;
    document.getElementById('patientId').value = patient.id;
    
    // Pre-fill personal data and make readonly
    document.getElementById('fullName').value = patient.fullName;
    document.getElementById('age').value = patient.age;
    document.getElementById('phone').value = patient.phone;
    document.getElementById('email').value = patient.email;
    
    document.getElementById('fullName').readOnly = true;
    document.getElementById('age').readOnly = true;
    
    // Pre-fill today's date
    document.getElementById('consultDate').valueAsDate = new Date();

    // Optionally pre-fill previous refraction data
    const lastRecord = patient.records[patient.records.length - 1];
    if (lastRecord) {
        document.getElementById('odEsfera').value = lastRecord.od.esfera;
        document.getElementById('odCilindro').value = lastRecord.od.cilindro;
        // ... fill rest ...
    }

    navigateTo('add-patient');
};

window.editPatient = function(patientId) {
    // Basic implementation for editing personal info
    showToast('Función de edición de datos personales en desarrollo.');
};

function resetForm() {
    patientForm.reset();
    document.getElementById('patientId').value = '';
    formTitle.textContent = 'Nuevo Registro Clínico';
    
    document.getElementById('fullName').readOnly = false;
    document.getElementById('age').readOnly = false;
    
    document.getElementById('consultDate').valueAsDate = new Date();
}

// Utilities
function generateId() {
    return '_' + Math.random().toString(36).substr(2, 9);
}

function saveData() {
    localStorage.setItem('optoPatients', JSON.stringify(patients));
}

function showToast(message) {
    toast.textContent = message;
    toast.classList.add('show');
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

function formatDate(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    // Add timezone offset so the date matches what was selected
    date.setMinutes(date.getMinutes() + date.getTimezoneOffset());
    return date.toLocaleDateString('es-ES', { year: 'numeric', month: 'short', day: 'numeric' });
}

// Initial render
document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('consultDate').valueAsDate = new Date();
    renderPatients();
});

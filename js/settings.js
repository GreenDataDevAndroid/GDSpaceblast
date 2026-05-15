const slider = document.getElementById('speedSlider');
const speedValue = document.getElementById('speedValue');

// Beim Laden: Vorherigen Wert aus dem Browser-Speicher holen
const savedSpeed = localStorage.getItem('gameSpeed') || 5;
slider.value = savedSpeed;
speedValue.innerText = savedSpeed;

// Wenn der User den Slider bewegt
slider.oninput = function() {
    const value = this.value;
    speedValue.innerText = value; // Anzeige aktualisieren
    localStorage.setItem('gameSpeed', value); // Im Browser speichern
};
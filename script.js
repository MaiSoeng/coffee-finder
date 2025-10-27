document.addEventListener('DOMContentLoaded', () => {
    const zipCodeInput = document.getElementById('zipCodeInput');
    const searchButton = document.getElementById('searchButton');
    const statusMessage = document.getElementById('statusMessage');
    const coffeeShopList = document.getElementById('coffeeShopList');

    // Replace with your actual API key
    const API_KEY = 'AIzaSyCCkQFjc-teJ9PeuDET9qdBXF2muc_JxI0';

    searchButton.addEventListener('click', async () => {
        const zipCode = zipCodeInput.value.trim();
        if (!zipCode) {
            displayStatus('Please enter a ZIP code.', 'error');
            return;
        }

        displayStatus('Loading...', 'loading');
        coffeeShopList.innerHTML = ''; // Clear previous results

        try {
            // 1. Geocoding API: ZIP code to Lat/Lng
            const geocodeResponse = await fetch(`https://maps.googleapis.com/maps/api/geocode/json?address=${zipCode}&key=${API_KEY}`);
            const geocodeData = await geocodeResponse.json();

            if (geocodeData.status !== 'OK' || geocodeData.results.length === 0) {
                throw new Error('Could not find location for the given ZIP code.');
            }

            const { lat, lng } = geocodeData.results[0].geometry.location;

            // 2. Places Text Search API: Find coffee shops
            const placesResponse = await fetch(`https://maps.googleapis.com/maps/api/place/textsearch/json?query=coffee+shops&location=${lat},${lng}&radius=50000&key=${API_KEY}`);
            const placesData = await placesResponse.json();

            if (placesData.status !== 'OK' || placesData.results.length === 0) {
                displayStatus('No coffee shops found in this area.', 'error');
                return;
            }

            displayStatus(''); // Clear loading message

            placesData.results.forEach(place => {
                const listItem = document.createElement('li');
                listItem.innerHTML = `
                    <strong>${place.name}</strong>
                    <span>Rating: ${place.rating || 'N/A'}</span><br>
                    <span>Address: ${place.formatted_address || 'N/A'}</span>
                `;
                coffeeShopList.appendChild(listItem);
            });

        } catch (error) {
            displayStatus(`Error: ${error.message}`, 'error');
            console.error(error);
        }
    });

    function displayStatus(message, type = '') {
        statusMessage.textContent = message;
        statusMessage.className = `status-message ${type}`; // Apply classes for styling
    }
});
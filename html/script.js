// Global variables
let map;
let userMarker;
let responderMarkers = [];
let fastestRoutePath;
let safestRoutePath;
let currentRoute = 'fastest';
let alertActive = false;

// Alert data - will be populated from server
let alertData = {
    userName: 'John Doe',
    userPhone: '+1-555-123-4567',
    alertTime: new Date().toISOString(),
    location: {
        lat: 37.7749,
        lng: -122.4194,
        address: '123 Emergency Street, San Francisco, CA'
    }
};

// Responder locations - will be populated from server
let responders = [
    { name: 'Responder A', lat: 37.7849, lng: -122.4094 },
    { name: 'Responder B', lat: 37.7649, lng: -122.4294 },
    { name: 'Responder C', lat: 37.7749, lng: -122.4394 }
];

// Route paths (simplified for demo)
const fastestRoute = [
    { lat: 37.7849, lng: -122.4094 },
    { lat: 37.7825, lng: -122.4150 },
    { lat: 37.7800, lng: -122.4175 },
    { lat: 37.7775, lng: -122.4185 },
    { lat: 37.7749, lng: -122.4194 }
];

const safestRoute = [
    { lat: 37.7849, lng: -122.4094 },
    { lat: 37.7830, lng: -122.4120 },
    { lat: 37.7810, lng: -122.4140 },
    { lat: 37.7790, lng: -122.4160 },
    { lat: 37.7770, lng: -122.4180 },
    { lat: 37.7749, lng: -122.4194 }
];

// Initialize Google Map - This function is called by Google Maps API callback
function initMap() {
    // Check if Google Maps is loaded
    if (typeof google === 'undefined' || !google.maps) {
        console.error('Google Maps API not loaded. Please check your API key.');
        // Show user-friendly error
        const mapElement = document.getElementById('map');
        if (mapElement) {
            mapElement.innerHTML = '<div style="display: flex; align-items: center; justify-content: center; height: 100%; color: #666; font-size: 16px;"><div style="text-align: center;"><p style="margin-bottom: 10px;">⚠️ Google Maps failed to load</p><p style="font-size: 14px;">Please check your API key in the console</p></div></div>';
        }
        return;
    }

    // Check if map element exists
    const mapElement = document.getElementById('map');
    if (!mapElement) {
        console.log('Map element not found, will initialize when map page is accessed');
        return;
    }

    // Don't reinitialize if map already exists
    if (map) {
        return;
    }

    // Use server data if available
    const location = alertData?.location || { lat: 37.7749, lng: -122.4194 };

    // Create map centered on user location
    map = new google.maps.Map(mapElement, {
        center: location,
        zoom: 14,
        styles: [
            {
                featureType: 'poi',
                stylers: [{ visibility: 'off' }]
            },
            {
                featureType: 'transit',
                stylers: [{ visibility: 'simplified' }]
            }
        ],
        mapTypeControl: false,
        streetViewControl: false,
        fullscreenControl: false
    });

    // Add user marker if alert is active
    if (alertData && alertData.location) {
        userMarker = new google.maps.Marker({
            position: alertData.location,
            map: map,
            title: 'User in Danger',
            icon: {
                path: google.maps.SymbolPath.CIRCLE,
                scale: 12,
                fillColor: '#D32F2F',
                fillOpacity: 1,
                strokeColor: 'white',
                strokeWeight: 3
            },
            animation: google.maps.Animation.BOUNCE
        });
    }

    // Add responder markers
    if (responders && responders.length > 0) {
        responders.forEach((responder, index) => {
            const marker = new google.maps.Marker({
                position: { lat: responder.lat, lng: responder.lng },
                map: map,
                title: responder.name,
                icon: {
                    path: google.maps.SymbolPath.CIRCLE,
                    scale: 10,
                    fillColor: '#0A1F44',
                    fillOpacity: 1,
                    strokeColor: 'white',
                    strokeWeight: 2
                }
            });
            responderMarkers.push(marker);
        });
    }

    // Draw routes
    drawRoutes();
}

// Draw route paths
function drawRoutes() {
    if (!map || typeof google === 'undefined' || !google.maps) {
        return;
    }

    // Fastest route (blue)
    fastestRoutePath = new google.maps.Polyline({
        path: fastestRoute,
        geodesic: true,
        strokeColor: '#0A1F44',
        strokeOpacity: 1.0,
        strokeWeight: 5,
        map: currentRoute === 'fastest' ? map : null
    });

    // Safest route (green)
    safestRoutePath = new google.maps.Polyline({
        path: safestRoute,
        geodesic: true,
        strokeColor: '#48bb78',
        strokeOpacity: 1.0,
        strokeWeight: 5,
        map: currentRoute === 'safest' ? map : null
    });
}

// Page Navigation
function switchPage(pageName) {
    // Hide all pages
    document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active');
    });

    // Remove active class from all nav links
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
    });

    // Show selected page
    const pageMap = {
        'dashboard': 'dashboardPage',
        'map': 'mapPage',
        'analysis': 'analysisPage'
    };

    document.getElementById(pageMap[pageName]).classList.add('active');

    // Add active class to clicked nav link
    if (event && event.target) {
        event.target.classList.add('active');
    }

    // Initialize map if switching to map page
    if (pageName === 'map') {
        setTimeout(() => {
            const mapElement = document.getElementById('map');
            if (mapElement) {
                if (!map && typeof google !== 'undefined' && google.maps) {
                    initMap();
                } else if (map) {
                    google.maps.event.trigger(map, 'resize');
                    const location = alertData?.location || { lat: 37.7749, lng: -122.4194 };
                    map.setCenter(location);
                }
            }
        }, 100);
    }
}

// Alert Functions
function simulateAlert() {
    alertActive = true;
    
    // Update alert info with current time
    const now = new Date();
    alertData.alertTime = now.toISOString().replace('T', ' ').substring(0, 19) + ' UTC';
    
    // Update UI
    document.getElementById('alertHeader').classList.remove('hidden');
    document.getElementById('alertCard').classList.remove('hidden');
    document.getElementById('quickStats').classList.remove('hidden');
    document.getElementById('noAlertCard').classList.add('hidden');
    
    // Update alert info
    document.getElementById('userName').textContent = alertData.userName;
    document.getElementById('userPhone').textContent = alertData.userPhone;
    document.getElementById('alertTime').textContent = alertData.alertTime;
    document.getElementById('userLocation').textContent = alertData.location.address;
}

function dismissAlert() {
    alertActive = false;
    
    // Hide alert and show no alert message
    document.getElementById('alertHeader').classList.add('hidden');
    document.getElementById('alertCard').classList.add('hidden');
    document.getElementById('quickStats').classList.add('hidden');
    document.getElementById('noAlertCard').classList.remove('hidden');
}

function viewMap() {
    switchPage('map');
    // Update nav link manually since we're not clicking it
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
    });
    const mapNavLink = document.querySelectorAll('.nav-link')[1];
    if (mapNavLink) {
        mapNavLink.classList.add('active');
    }
}

function viewRouteAnalysis() {
    switchPage('analysis');
    // Update nav link manually
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
    });
    const analysisNavLink = document.querySelectorAll('.nav-link')[2];
    if (analysisNavLink) {
        analysisNavLink.classList.add('active');
    }
}

// Route Selection
function selectRoute(routeType) {
    currentRoute = routeType;
    
    // Update button states
    const buttons = document.querySelectorAll('.route-btn');
    buttons.forEach(btn => btn.classList.remove('active'));
    
    if (routeType === 'fastest') {
        buttons[0].classList.add('active');
        if (fastestRoutePath) fastestRoutePath.setMap(map);
        if (safestRoutePath) safestRoutePath.setMap(null);
    } else {
        buttons[1].classList.add('active');
        if (safestRoutePath) safestRoutePath.setMap(map);
        if (fastestRoutePath) fastestRoutePath.setMap(null);
    }
}

function selectRouteAnalysis(routeType) {
    currentRoute = routeType;
    
    // Show selection feedback
    alert(`${routeType.toUpperCase()} ROUTE selected. Ready to send to responder.`);
}

function sendAlertToResponder() {
    // Show SMS preview
    const smsPreview = document.getElementById('smsPreview');
    if (smsPreview) {
        smsPreview.classList.remove('hidden');
    }
    
    // Simulate sending
    setTimeout(() => {
        alert('✅ Alert sent successfully to responder!');
    }, 1000);
}

function showSmsPreview() {
    const smsPreview = document.getElementById('smsPreview');
    if (smsPreview) {
        smsPreview.classList.remove('hidden');
        smsPreview.scrollIntoView({ behavior: 'smooth' });
    }
}

// Handle window resize for map
window.addEventListener('resize', () => {
    if (map && typeof google !== 'undefined' && google.maps) {
        google.maps.event.trigger(map, 'resize');
    }
});

// Initialize on load
window.addEventListener('load', () => {
    console.log('GuardianSystem Emergency Response Dashboard Loaded');
    console.log('Note: Replace YOUR_API_KEY in index.html with your actual Google Maps API key');
    
    // If Google Maps is already loaded and we're on the map page, initialize
    // But only if initMap hasn't been called yet by the callback
    if (typeof google !== 'undefined' && google.maps && !map) {
        const mapPage = document.getElementById('mapPage');
        if (mapPage && mapPage.classList.contains('active')) {
            setTimeout(() => {
                initMap();
            }, 500);
        }
    }
    
    // If Google Maps loads after page load, initialize when ready
    if (typeof google === 'undefined') {
        // Wait for Google Maps to load
        const checkGoogleMaps = setInterval(() => {
            if (typeof google !== 'undefined' && google.maps) {
                clearInterval(checkGoogleMaps);
                const mapPage = document.getElementById('mapPage');
                if (mapPage && mapPage.classList.contains('active') && !map) {
                    initMap();
                }
            }
        }, 100);
        
        // Stop checking after 10 seconds
        setTimeout(() => clearInterval(checkGoogleMaps), 10000);
    }
});


import { initializeApp } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js";

import {
    getFirestore,
    collection,
    addDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js";

const firebaseConfig = {
    apiKey: "AIzaSyDSmbnZnZnl2f-DLvzOdtZyExc3AjgbMPY",
    authDomain: "om-cctv.firebaseapp.com",
    projectId: "om-cctv",
    storageBucket: "om-cctv.firebasestorage.app",
    messagingSenderId: "87289992948",
    appId: "1:87289992948:web:ecccc48edf40d9ad4d70a1",
    measurementId: "G-YRPGKWRWVZ"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

let customerLocation = "";

window.getLocation = function () {
    const status = document.getElementById("locationStatus");

    if (!navigator.geolocation) {
        status.textContent = "❌ Browser location support nahi karta.";
        return;
    }

    status.textContent = "📍 Location li ja rahi hai...";

    navigator.geolocation.getCurrentPosition(
        function (position) {
            const lat = position.coords.latitude;
            const lng = position.coords.longitude;

            customerLocation =
                "https://www.google.com/maps?q=" + lat + "," + lng;

            status.textContent = "✅ Current location ready hai.";
        },
        function () {
            customerLocation = "";
            status.textContent = "❌ Location permission allow karein.";
        },
        {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 0
        }
    );
};

window.sendEnquiry = async function () {
    const name = document.getElementById("name").value.trim();
    const mobile = document.getElementById("mobile").value.trim();
    const quantity = document.getElementById("quantity").value;
    const cameraType = document.getElementById("type").value;
    const message = document.getElementById("message").value.trim();
    const address = document.getElementById("address").value.trim();

    if (!name || !mobile || !cameraType) {
        alert("Naam, mobile number aur camera type zaroor bharein.");
        return;
    }

    if (!/^[6-9][0-9]{9}$/.test(mobile)) {
        alert("Sahi 10 digit mobile number enter karein.");
        return;
    }

    const enquiryButton = document.querySelector(
        'button[onclick="sendEnquiry()"]'
    );

    if (enquiryButton) enquiryButton.disabled = true;

    const customerData = {
        name: name,
        mobile: mobile,
        quantity: quantity || "Not selected",
        cameraType: cameraType,
        message: message || "Price aur details chahiye.",
        address: address || "Address nahi diya",
        location: customerLocation || "",
        paymentStatus: "Unpaid",
        createdAt: serverTimestamp()
    };

    try {
        // Customer request Firebase Firestore mein save hogi
        await addDoc(collection(db, "customerRequests"), customerData);

        alert("✅ Request save ho gayi! Ab WhatsApp khul raha hai.");

        let text =
            "Namaste 🙏 OM CCTV,\n\n" +
            "Mujhe CCTV ke baare mein enquiry karni hai.\n\n" +
            "👤 Name: " + name + "\n" +
            "📞 Mobile: " + mobile + "\n" +
            "📹 Quantity: " + customerData.quantity + "\n" +
            "📷 Type: " + cameraType + "\n" +
            "📍 Address: " + customerData.address + "\n";

        if (customerLocation) {
            text += "🗺️ Location: " + customerLocation + "\n";
        }

        text +=
            "📝 Requirement: " + customerData.message;

        const whatsappUrl =
            "https://wa.me/917060727266?text=" +
            encodeURIComponent(text);

        window.open(whatsappUrl, "_blank");

    } catch (error) {
        console.error("Firestore Error:", error);
        alert("❌ Request save nahi hui: " + error.message);
    } finally {
        if (enquiryButton) enquiryButton.disabled = false;
    }
};


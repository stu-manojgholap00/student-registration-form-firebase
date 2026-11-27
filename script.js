import { initializeApp } from
"https://www.gstatic.com/firebasejs/12.6.0/firebase-app.js";

import {
    getAuth,
    RecaptchaVerifier,
    signInWithPhoneNumber
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";

import {
    getFirestore,
    doc,
    setDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js";


// =================================
// 1. FIREBASE CONFIGURATION
// PASTE YOUR FIREBASE CODE HERE
// =================================

const firebaseConfig = {
  apiKey: "AIzaSyBM1xstJjq-k3fnBxNi5m8tXbk-9kzYOYk",
  authDomain: "student-form-b48dd.firebaseapp.com",
  projectId: "student-form-b48dd",
  storageBucket: "student-form-b48dd.firebasestorage.app",
  messagingSenderId: "787886354945",
  appId: "1:787886354945:web:87505282211fa82b25c600",
  measurementId: "G-J9TR8V2MLR"
};


// =================================
// 2. INITIALIZE FIREBASE
// =================================

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

auth.languageCode = "en";

let confirmationResult = null;
let recaptchaVerifier = null;
let verifiedPhone = null;


// =================================
// 3. HTML ELEMENTS
// =================================

const phone = document.getElementById("phone");
const otp = document.getElementById("otp");

const sendOtpBtn = document.getElementById("sendOtpBtn");
const verifyOtpBtn = document.getElementById("verifyOtpBtn");

const phoneSection = document.getElementById("phoneSection");
const otpSection = document.getElementById("otpSection");
const studentSection = document.getElementById("studentSection");

const phoneMessage = document.getElementById("phoneMessage");
const formMessage = document.getElementById("formMessage");
const studentForm = document.getElementById("studentForm");


// =================================
// 4. SEND OTP
// =================================

sendOtpBtn.addEventListener("click", async () => {

    const mobile = phone.value.trim();

    if (!/^[6-9]\d{9}$/.test(mobile)) {
        phoneMessage.textContent =
            "Please enter a valid 10-digit Indian mobile number.";
        return;
    }

    sendOtpBtn.disabled = true;
    phoneMessage.textContent = "Preparing verification...";

    try {

        recaptchaVerifier = new RecaptchaVerifier(
            auth,
            "recaptcha-container",
            {
                size: "normal"
            }
        );

        await recaptchaVerifier.render();

        const fullPhoneNumber = "+91" + mobile;

        confirmationResult = await signInWithPhoneNumber(
            auth,
            fullPhoneNumber,
            recaptchaVerifier
        );

        otpSection.classList.remove("hidden");

        phoneMessage.textContent =
            "OTP sent successfully. Please check your SMS.";

        sendOtpBtn.textContent = "OTP Sent";

    } catch (error) {

        console.error(error);

        phoneMessage.textContent =
            "Error: " + error.message;

        if (recaptchaVerifier) {
            recaptchaVerifier.clear();
            recaptchaVerifier = null;
        }

        sendOtpBtn.disabled = false;
    }

});


// =================================
// 5. VERIFY OTP
// =================================

verifyOtpBtn.addEventListener("click", async () => {

    const code = otp.value.trim();

    if (!/^\d{6}$/.test(code)) {
        phoneMessage.textContent =
            "Enter a valid 6-digit OTP.";
        return;
    }

    verifyOtpBtn.disabled = true;

    try {

        const result = await confirmationResult.confirm(code);

        verifiedPhone = result.user.phoneNumber;

        phoneSection.classList.add("hidden");
        studentSection.classList.remove("hidden");

        phoneMessage.textContent = "Mobile verified!";

    } catch (error) {

        console.error(error);

        phoneMessage.textContent =
            "Incorrect OTP or verification failed. Please try again.";

        verifyOtpBtn.disabled = false;
    }

});


// =================================
// 6. SAVE STUDENT INFORMATION
// =================================

studentForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    if (!auth.currentUser || !verifiedPhone) {
        formMessage.textContent =
            "Please verify your mobile number first.";
        return;
    }

    const submitBtn = document.getElementById("submitBtn");

    submitBtn.disabled = true;
    formMessage.textContent = "Saving your information...";

    const studentData = {

        uid: auth.currentUser.uid,

        phone: verifiedPhone,

        fullName: document.getElementById("fullName").value.trim(),

        fatherName: document.getElementById("fatherName").value.trim(),

        email: document.getElementById("email").value.trim(),

        college: document.getElementById("college").value.trim(),

        course: document.getElementById("course").value.trim(),

        academicYear: document.getElementById("academicYear").value,

        semester: document.getElementById("semester").value,

        rollNumber: document.getElementById("rollNumber").value.trim(),

        gender: document.getElementById("gender").value,

        address: document.getElementById("address").value.trim(),

        createdAt: serverTimestamp()
    };

    try {

        await setDoc(
            doc(db, "students", auth.currentUser.uid),
            studentData
        );

        formMessage.textContent =
            "Registration successful! Your information has been saved.";

        studentForm.reset();

    } catch (error) {

        console.error(error);

        formMessage.textContent =
            "Unable to save information: " + error.message;

        submitBtn.disabled = false;
    }

});
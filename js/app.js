
/*-------------------- Retrieve Treasure Hunts --------------------*/
/* global Instascan*/
async function getHunts() {

    try {
        const response = await fetch("https://codecyprus.org/th/api/list");
        const data = await response.json();

        let huntList = document.getElementById("hunt-list");

        huntList.innerHTML = "";

        // Add available treasure hunts to the dropdown
        for (let i = 0; i < data.treasureHunts.length; i++) {

            let option = document.createElement("option");

            option.textContent = data.treasureHunts[i].name;
            option.value = data.treasureHunts[i].uuid;

            huntList.appendChild(option);
        }

    } catch (error) {

        console.error("Error:", error);

        document.getElementById("start-message").textContent =
            "Unable to retrieve treasure hunts.";
    }
}

/*-------------------- Game Session --------------------*/

let sessionID = "";
let locationTimer;

getHunts();


/*-------------------- Start Game --------------------*/

async function startGame() {

    // Retrieve player name and selected treasure hunt
    let playerName = document.getElementById("player-name").value;
    let huntUUID = document.getElementById("hunt-list").value;

    // Validate player name
    if (playerName.trim() === "") {

        alert("Please enter your name");
        return;
    }

    // Validate selected treasure hunt
    if (huntUUID === "") {

        alert("Please select a treasure hunt");
        return;
    }

    // Make the API URL
    let url = "https://codecyprus.org/th/api/start"
        + "?player=" + encodeURIComponent(playerName)
        + "&app=TreasureHunt"
        + "&treasure-hunt-id=" + encodeURIComponent(huntUUID);

    try {
        const response = await fetch(url);
        const data = await response.json();

        console.log(data);

        // Check whether the game started successfully
        if (data.status === "OK") {

            sessionID = data.session;

            document.getElementById("start-message").textContent =
                "Game started!!!";

            // Disable game setup after starting
            document.getElementById("start-game").disabled = true;
            document.getElementById("player-name").disabled = true;
            document.getElementById("hunt-list").disabled = true;

            // Start GPS updates
            clearInterval(locationTimer);

            getLocation();

            locationTimer = setInterval(getLocation, 10000);

            // Retrieve game information
            await getQuestion();
            await getScore();
            await getLeaderboard();

            document.querySelector(".question-section").scrollIntoView({ behavior:"smooth" });

        } else {

            document.getElementById("start-message").textContent =
                data.errorMessages[0];
        }

    } catch (error) {

        console.error("Error:", error);

        document.getElementById("start-message").textContent =
            "Something went wrong! Please try again.";
    }
}


/*-------------------- Get Questions --------------------*/

async function getQuestion() {

    // Disable buttons while retrieving the question
    document.getElementById("submit-answer").disabled = true;
    document.getElementById("skip-question").disabled = true;

    // Make the API URL
    let url = "https://codecyprus.org/th/api/question"
        + "?session=" + encodeURIComponent(sessionID);

    try {
        const response = await fetch(url);
        const data = await response.json();

        console.log(data);

        if (data.status === "OK") {

            // Check whether the game is completed
            if (data.completed === true) {

                document.getElementById("question-title").textContent =
                    "Game Completed!";

                document.getElementById("question-text").textContent =
                    "Congratulations! You have finished the treasure hunt.";

                document.getElementById("submit-answer").disabled = true;
                document.getElementById("skip-question").disabled = true;
                document.getElementById("answer").disabled = true;

                // Stop GPS updates
                clearInterval(locationTimer);

                return;
            }

            // Display the current question
            document.getElementById("question-text").innerHTML =
                data.questionText;

            // Display the question number
            document.getElementById("question-title").textContent =
                "Question " + (data.currentQuestionIndex + 1)
                + " of " + data.numOfQuestions;

            // Set the appropriate question type
            setQuestionType(data.questionType);

            // Check whether location is required
            if (data.requiresLocation === true) {

                document.getElementById("location-status").textContent =
                    "Location required for this question";
            }

            // Control the skip button
            document.getElementById("skip-question").disabled =
                !data.canBeSkipped;

            // Enable the submit button
            document.getElementById("submit-answer").disabled = false;

        } else {

            document.getElementById("question-text").textContent =
                data.errorMessages[0];
        }

    } catch (error) {

        console.error("Error:", error);

        document.getElementById("question-text").textContent =
            "Unable to retrieve question. Please try again.";
    }
}


/*-------------------- Question Types --------------------*/

function setQuestionType(questionType) {

    let answerInput = document.getElementById("answer");

    // Reset the answer input
    answerInput.type = "text";
    answerInput.value = "";
    answerInput.step = "any";

    // Boolean question
    if (questionType === "BOOLEAN") {

        answerInput.placeholder = "Enter True or False";

    }

    // Integer question
    else if (questionType === "INTEGER") {

        answerInput.type = "number";
        answerInput.step = "1";
        answerInput.placeholder = "Enter a whole number";

    }

    // Numeric question
    else if (questionType === "NUMERIC") {

        answerInput.type = "number";
        answerInput.step = "any";
        answerInput.placeholder = "Enter a number";

    }

    // Multiple choice question
    else if (questionType === "MCQ") {

        answerInput.placeholder = "Enter A, B, C or D";

    }

    // Text question
    else {

        answerInput.placeholder = "Enter your answer";
    }
}


/*-------------------- Submit Answer --------------------*/

async function submitAnswer(event) {

    // Prevent the form from refreshing the page
    event.preventDefault();

    // Get the player's answer
    let answer = document.getElementById("answer").value;

    // Validate the game session
    if (sessionID === "") {

        alert("Please start the game first");
        return;
    }

    // Validate the player's answer
    if (answer.trim() === "") {

        alert("Please enter an answer");
        return;
    }

    // Make the API URL
    let url = "https://codecyprus.org/th/api/answer"
        + "?session=" + encodeURIComponent(sessionID)
        + "&answer=" + encodeURIComponent(answer);

    try {
        const response = await fetch(url);
        const data = await response.json();

        console.log(data);

        if (data.status === "OK") {

            // Display answer feedback
            document.getElementById("answer-feedback").textContent =
                data.message;

            // Get the next question if the answer is correct
            if (data.correct === true) {

                document.getElementById("answer").value = "";

                await getQuestion();
            }

            // Update score and leaderboard
            await getScore();
            await getLeaderboard();

        } else {

            document.getElementById("answer-feedback").textContent =
                data.errorMessages[0];
        }

    } catch (error) {

        console.error("Error:", error);

        document.getElementById("answer-feedback").textContent =
            "Something went wrong! Please try again.";
    }
}


/*-------------------- Skip Question --------------------*/

async function skipQuestion() {

    // Validate the game session
    if (sessionID === "") {

        alert("Please start the game first");
        return;
    }

    // Make the API URL
    let url = "https://codecyprus.org/th/api/skip"
        + "?session=" + encodeURIComponent(sessionID);

    try {
        const response = await fetch(url);
        const data = await response.json();

        console.log(data);

        if (data.status === "OK") {

            // Display skip feedback
            document.getElementById("answer-feedback").textContent =
                data.message;

            // Clear the answer box
            document.getElementById("answer").value = "";

            // Get the next question
            await getQuestion();

            // Update score and leaderboard
            await getScore();
            await getLeaderboard();

        } else {

            document.getElementById("answer-feedback").textContent =
                data.errorMessages[0];
        }

    } catch (error) {

        console.error("Error:", error);

        document.getElementById("answer-feedback").textContent =
            "Unable to skip question!";
    }
}


/*-------------------- Get Score --------------------*/

async function getScore() {

    // Make the API URL
    let url = "https://codecyprus.org/th/api/score"
        + "?session=" + encodeURIComponent(sessionID);

    try {
        const response = await fetch(url);
        const data = await response.json();

        console.log(data);

        if (data.status === "OK") {

            // Display the player's current score
            document.getElementById("score").textContent =
                data.score + " Points";

        } else {

            console.log(data.errorMessages[0]);
        }

    } catch (error) {

        console.error("Error:", error);
    }
}


/*-------------------- Player Location --------------------*/

function getLocation() {

    // Check whether the browser supports GPS
    if (!navigator.geolocation) {

        document.getElementById("location-status").textContent =
            "GPS not supported";

        return;
    }

    // Retrieve the player's current location
    navigator.geolocation.getCurrentPosition(

        async function (position) {

            // Retrieve latitude and longitude
            let latitude = position.coords.latitude;
            let longitude = position.coords.longitude;

            // Make the API URL
            let url = "https://codecyprus.org/th/api/location"
                + "?session=" + encodeURIComponent(sessionID)
                + "&latitude=" + latitude
                + "&longitude=" + longitude;

            try {
                const response = await fetch(url);
                const data = await response.json();

                console.log(data);

                if (data.status === "OK") {

                    document.getElementById("location-status").textContent =
                        "GPS Connected";

                } else {

                    document.getElementById("location-status").textContent =
                        data.errorMessages[0];
                }

            } catch (error) {

                console.error("Error:", error);

                document.getElementById("location-status").textContent =
                    "Unable to send location";
            }
        },

        // Handle location errors
        function () {

            document.getElementById("location-status").textContent =
                "Location unavailable or permission denied";
        }
    );
}


/*-------------------- Leaderboard --------------------*/

async function getLeaderboard() {

    // Make the API URL
    let url = "https://codecyprus.org/th/api/leaderboard"
        + "?session=" + encodeURIComponent(sessionID)
        + "&sorted=true"
        + "&limit=10";

    try {
        const response = await fetch(url);
        const data = await response.json();

        console.log(data);

        if (data.status === "OK") {

            let leaderboard = document.getElementById(
                "leaderboard-status"
            );

            // Clear previous rankings
            leaderboard.textContent = "";

            // Create an ordered list
            let list = document.createElement("ol");

            // Add players and scores to the leaderboard
            for (let i = 0; i < data.leaderboard.length; i++) {

                let player = document.createElement("li");

                player.textContent =
                    data.leaderboard[i].player
                    + " - "
                    + data.leaderboard[i].score
                    + " Points";

                list.appendChild(player);
            }

            // Display the leaderboard
            leaderboard.replaceWith(list);
            list.id = "leaderboard-status";

        } else {

            document.getElementById("leaderboard-status").textContent =
                data.errorMessages[0];
        }

    } catch (error) {

        console.error("Error:", error);

        document.getElementById("leaderboard-status").textContent =
            "Unable to retrieve leaderboard";
    }
}

/*-------------------- QR Code Scanner --------------------*/

let cameraIndex = 0;
let cameraArray;

let preview = document.getElementById("preview");

let scanner = new Instascan.Scanner({
    video: preview
});

// Retrieve scanned QR code content
scanner.addListener("scan", function (content) {

    console.log(content);

    document.getElementById("answer").value = content;

    stopQRCode()
});


// Initialize the cameras
function scanQRCode() {

    preview.hidden = false;

    Instascan.Camera.getCameras().then(function (cameras) {

        cameraArray = cameras;

        if (cameras.length > 0) {

            cameraIndex = 0;

            scanner.start(cameras[0]);

            document.getElementById("switch-camera").disabled = false;
            document.getElementById("stop-qr").disabled = false;

        } else {

            alert("No cameras found.");
            preview.hidden = true;
        }

    }).catch(function (e) {

        alert(e);
        preview.hidden = true;
    });
}


/*-------------------- Switch Camera --------------------*/

function switchCamera() {

    // Cycle through the available cameras
    if (cameraIndex < cameraArray.length - 1) {

        cameraIndex++;

    } else {

        cameraIndex = 0;
    }

    // Find the next camera to use
    let camera = cameraArray[cameraIndex];

    // Start the newly selected camera
    scanner.start(camera);
}


//   Stop qr scanning

function stopQRCode()
{
    scanner.stop();
    preview.hidden = true;
    document.getElementById("switch-camera").disabled = true;
    document.getElementById("stop-qr").disabled = true;

}

/*-------------------- Initial Button States --------------------*/

// Disable answer and skip buttons before starting the game
document.getElementById("submit-answer").disabled = true;
document.getElementById("skip-question").disabled = true;


/*-------------------- Event Listeners --------------------*/

// Start game button
document.getElementById("start-game")
    .addEventListener("click", startGame);

// Submit answer form
document.getElementById("answer-form")
    .addEventListener("submit", submitAnswer);

// Skip question button
document.getElementById("skip-question")
    .addEventListener("click", skipQuestion);

// QR scanner button
document.getElementById("scan-qr")
    .addEventListener("click", scanQRCode);

// Switch camera button
document.getElementById("switch-camera")
    .addEventListener("click", switchCamera);
// Stop the QR Scanner
document.getElementById("stop-qr")
.addEventListener("click", stopQRCode);
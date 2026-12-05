/*------------- Display Test Results -------------*/

function showResult(test, expected, computed) {

    let passed = expected === computed;

    let table = document.getElementById("test-results");

    let row = table.insertRow();

    row.insertCell().textContent = test;
    row.insertCell().textContent = expected;
    row.insertCell().textContent = computed;
    row.insertCell().textContent = passed ? "Yes" : "No";
}


/*------------- Test 1: Treasure Hunt List -------------*/

async function testHuntList() {

    try {

        const response = await fetch(
            "https://codecyprus.org/th/api/list"
        );

        const data = await response.json();

        if (data.status === "OK" && Array.isArray(data.treasureHunts)) {

            showResult("Hunt List", "Success", "Success");

        } else {

            showResult("Hunt List", "Success", "Failed");

        }

    } catch (error) {

        showResult("Hunt List", "Success", "Failed");

    }
}


/*------------- Test 2: Question Type -------------*/

function testQuestionType() {

    setQuestionType("INTEGER");

    let computed = document.getElementById("answer").type;

    showResult("Question Type", "number", computed);

}


/*------------- Test 3: Leaderboard -------------*/

async function testLeaderboard() {

    let size = Number(document.getElementById("player-count").value);

    let table = document.getElementById("leaderboard-results");

    table.innerHTML = "";

    try {

        const response = await fetch(
            "https://codecyprus.org/th/test-api/leaderboard?size=" + size + "&sorted"
        );

        const data = await response.json();

        let players = data.leaderboard;

        let computed = players.length;

        showResult("Leaderboard Size", size, computed);

        for (let i = 0; i < players.length; i++) {

            let row = table.insertRow();

            row.insertCell().textContent = i + 1;

            row.insertCell().textContent = players[i].player;

            row.insertCell().textContent = players[i].score;

        }

    } catch (error) {

        showResult("Leaderboard Size", size, "Failed");

    }
}


/*------------- Run Tests -------------*/

async function runTests() {

    document.getElementById("test-results").innerHTML = "";

    await testHuntList();

    testQuestionType();

    await testLeaderboard();

}


/*------------- Event Listener -------------*/

document.getElementById("run-tests")
    .addEventListener("click", runTests);
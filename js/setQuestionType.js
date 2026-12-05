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
function Gameboard(){
    const rows = 3;
    const columns = 3;
    const board = [];

    //building an empty board
    for(let i = 0; i < rows; ++i){
        board[i] = [];
        for(let j = 0; j < columns; ++j){
            board[i].push(Cell());
        }
    }
    
    //a function to call the board and return the board
    const getBoard = () => board;

    //check if cell is empty
    const checkCell = (rows, columns, player) => {
        if(board[rows][columns].getValue() === "") {
            board[rows][columns].addToken(player);
            return true;
        }

        return false;
    };

    //for reset board
    const resetBoard = () => {
        for (let i = 0; i < rows; i++) {
            for (let j = 0; j < columns; j++) {
                board[i][j] = Cell();
            }
        }
    };

    //print board in console
    const printBoard = () => {
        for(let i = 0; i < board.length; ++i){
            let rowValues = [];
            for(let j = 0; j < board[i].length; ++j){
                rowValues.push(board[i][j].getValue());
            }
            console.log(rowValues);
        }
    };

    return { getBoard, checkCell, printBoard, resetBoard};

}

//start each cell as empty and add players' tokens
function Cell() {
  let value = "";

  const addToken = (player) => {
        value = player; 
  };

  const getValue = () => value;

  return { addToken, getValue };
}

function GameController(playerOneName = "Player One", playerTwoName = "Player Two"){
     const board = Gameboard();

     //defining player names and tokens
     const players = [
    {
      name: playerOneName,
      token: 'x'
    },
    {
      name: playerTwoName,
      token: 'o'
    }
    ];
  
    //start with player at 0 in array (player 1)
    let activePlayer = players[0];
    
    //allow players to switch turns
    const switchPlayerTurn = () => {
        activePlayer = activePlayer === players[0] ? players[1] : players[0];
    };

    //check which player is currently playing
    const getActivePlayer = () => activePlayer;

    const resetGame = () => {
        board.resetBoard();
        activePlayer = players[0]; // Reset to player one
    };

    //check winner 
    const checkWinner = () => {
    const game = board.getBoard();
    const size = game.length;

    //check rows
    for(let i = 0; i < size; ++i){
        if(game[i][0].getValue() !== "" && game[i][0].getValue() === game[i][1].getValue() && game[i][1].getValue() === game[i][2].getValue()){
            return game[i][0].getValue();
        }
    }

    //check columns
    for(let j = 0; j < size; ++j){
        if(game[0][j].getValue() !== "" && game[0][j].getValue() === game[1][j].getValue() && game[1][j].getValue() === game[2][j].getValue()){
            return game[0][j].getValue();
        }
    }

    //check diagonals
    if(game[0][0].getValue() !== "" && game[0][0].getValue() === game[1][1].getValue() && game[1][1].getValue() === game[2][2].getValue()){
            return game[0][0].getValue();
    }

    if(game[0][2].getValue() !== "" && game[0][2].getValue() === game[1][1].getValue() && game[1][1].getValue() === game[2][0].getValue()){
            return game[0][2].getValue();
    }

    return null; // no winner yet

    };
    
    //check for tie
    const isBoardFull = () => {
        const game = board.getBoard();
        for (let i = 0; i < game.length; ++i){
            for (let j = 0; j <  game[i].length; ++j){
                if (game[i][j].getValue() === ""){
                    return false;
                }
            }
        }
        return true;

    };
    
    //for each turn of player
    const printNewRound = () => {
        board.printBoard();
        console.log(`${getActivePlayer().name}'s turn.`);
    };

    const playRound = (row, column) => {

        // Place the token
        board.getBoard()[row][column].addToken(getActivePlayer().token);

        //Check for winner
        const winner = checkWinner();
            if(winner){
                const winPlayer = players.find(p => p.token === winner);
                console.log(`${winPlayer.name} WINS!`);
                board.resetBoard(); // reset for new game
                printNewRound();
                return winner;
            }

            if(isBoardFull()){
                console.log("It's a tie :((");
                board.resetBoard();
                printNewRound();
                return "tie";
            }
         // If no winner yet, switch player
         switchPlayerTurn();
         printNewRound();
        
    };

    //start first round immediately
    printNewRound();

  return { playRound, getActivePlayer, getBoard: board.getBoard, resetBoard: board.resetBoard, resetGame};
}
function ScreenController() {

  const game = GameController();
  const playerTurnDiv = document.querySelector('.turn');
  const resultDiv = document.querySelector('.result');
  const boardDiv = document.querySelector('.board');
  const resetButton = document.querySelector('.nes-btn'); 

  const updateScreen = () => {
    // clear the board
    boardDiv.textContent = "";

    // get the newest version of the board and player turn
    const board = game.getBoard();
    const activePlayer = game.getActivePlayer();

    // Display player's turn
    playerTurnDiv.textContent = `${activePlayer.name}'s turn...`

    // Render board squares
  board.forEach((row, rowIndex) => {
  row.forEach((cell, colIndex) => {
    const cellButton = document.createElement("button");
    cellButton.classList.add("cell");

    // Store row and column
    cellButton.dataset.row = rowIndex;
    cellButton.dataset.column = colIndex;

   if (cell.getValue() === "x") {
    cellButton.innerHTML = `<span class='token-x'>X</span>`;
   } 
   else if (cell.getValue() === "o") {
    cellButton.innerHTML = `<span class='token-o'>O</span>`;
   } 
   else {
    cellButton.innerHTML = "";
   }

    boardDiv.appendChild(cellButton);
  });
});

  }

  function clickHandlerBoard(e) {
  const selectedRow = e.target.dataset.row;
  const selectedColumn = e.target.dataset.column;

  if (selectedRow === undefined || selectedColumn === undefined) return;

  // Convert to numbers before passing
  const result = game.playRound(Number(selectedRow), Number(selectedColumn));

  // Show result if game ended
  if (result === "tie") {
    resultDiv.textContent = "It's a tie!";
  } else if (result) {
    const winner = result === "x" ? "Player 1" : "Player 2";
    resultDiv.textContent = `${winner} wins!`;
  } else {
    resultDiv.textContent = ""; // ongoing, clear result
  }

   

  updateScreen();

  
}


  boardDiv.addEventListener("click", clickHandlerBoard);
  
  resetButton.addEventListener("click", () => {
    game.resetGame();     // Reset the board & active player
    resultDiv.textContent = ""; // Clear result text
    updateScreen();       // Refresh display
  });

  // Initial render
  updateScreen();
  
  // We don't need to return anything from this module because everything is encapsulated inside this screen controller.
}

ScreenController();

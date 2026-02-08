function HTMLActuator() {
  this.tileContainer    = document.querySelector(".tile-container");
  this.scoreContainer   = document.querySelector(".score-container");
  this.bestContainer    = document.querySelector(".best-container");
  this.messageContainer = document.querySelector(".game-message");

  this.score = 0;
}

HTMLActuator.prototype.actuate = function (grid, metadata) {
  var self = this;
  var doSmoothTransition = metadata.smoothTransition;
  var fromGrid = metadata.fromGrid;

  if (doSmoothTransition) {
    self.tileContainer.classList.add("smooth-transition-out");
    setTimeout(function () {
      self.applyGridUpdate(grid, metadata);
      self.tileContainer.classList.remove("smooth-transition-out");
    }, 220);
  } else if (fromGrid) {
    self.applyGridUpdate(grid, metadata, fromGrid);
  } else {
    self.applyGridUpdate(grid, metadata);
  }
};

HTMLActuator.prototype.applyGridUpdate = function (grid, metadata, fromGrid) {
  var self = this;

  window.requestAnimationFrame(function () {
    self.clearContainer(self.tileContainer);

    var tilesToAdd = [];
    var usedFrom = {};
    if (fromGrid) {
      grid.cells.forEach(function (column, x) {
        column.forEach(function (cell, y) {
          if (cell) {
            var tile = cell;
            var fromPos = self.findFromPosition(tile, fromGrid, usedFrom);
            if (fromPos && (fromPos.x !== tile.x || fromPos.y !== tile.y)) {
              tile.previousPosition = fromPos;
            }
            tilesToAdd.push(tile);
          }
        });
      });
    } else {
      grid.cells.forEach(function (column) {
        column.forEach(function (cell) {
          if (cell) tilesToAdd.push(cell);
        });
      });
    }

    tilesToAdd.forEach(function (tile) {
      self.addTile(tile);
    });

    self.updateScore(metadata.score);
    self.updateBestScore(metadata.bestScore);

    if (metadata.terminated) {
      if (metadata.over) {
        self.message(false); // You lose
      } else if (metadata.won) {
        self.message(true); // You win!
      }
    }

  });
};

HTMLActuator.prototype.findFromPosition = function (tile, fromGrid, usedFrom) {
  var x = tile.x, y = tile.y, v = tile.value;
  var fromCells = fromGrid.cells;
  var key = function (a, b) { return a + "," + b; };

  if (fromCells[x] && fromCells[x][y]) {
    var fromTile = fromCells[x][y];
    if (fromTile.value === v) {
      usedFrom[key(x, y)] = true;
      return { x: x, y: y };
    }
  }

  for (var fx = 0; fx < fromGrid.size; fx++) {
    for (var fy = 0; fy < fromGrid.size; fy++) {
      if (usedFrom[key(fx, fy)]) continue;
      if (fromCells[fx] && fromCells[fx][fy]) {
        var ft = fromCells[fx][fy];
        if (ft.value === v) {
          usedFrom[key(fx, fy)] = true;
          return { x: fx, y: fy };
        }
      }
    }
  }

  for (var fx = 0; fx < fromGrid.size; fx++) {
    for (var fy = 0; fy < fromGrid.size; fy++) {
      if (fromCells[fx] && fromCells[fx][fy]) {
        var ft = fromCells[fx][fy];
        if (ft.value === v * 2) return { x: fx, y: fy };
      }
    }
  }
  return null;
};

// Continues the game (both restart and keep playing)
HTMLActuator.prototype.continueGame = function () {
  this.clearMessage();
};

HTMLActuator.prototype.clearContainer = function (container) {
  while (container.firstChild) {
    container.removeChild(container.firstChild);
  }
};

HTMLActuator.prototype.addTile = function (tile) {
  var self = this;

  var wrapper   = document.createElement("div");
  var inner     = document.createElement("div");
  var position  = tile.previousPosition || { x: tile.x, y: tile.y };
  var positionClass = this.positionClass(position);

  // We can't use classlist because it somehow glitches when replacing classes
  var classes = ["tile", "tile-" + tile.value, positionClass];

  if (tile.value > 2048) classes.push("tile-super");

  this.applyClasses(wrapper, classes);

  inner.classList.add("tile-inner");
  inner.textContent = tile.value;

  if (tile.previousPosition) {
    // Make sure that the tile gets rendered in the previous position first
    window.requestAnimationFrame(function () {
      classes[2] = self.positionClass({ x: tile.x, y: tile.y });
      self.applyClasses(wrapper, classes); // Update the position
    });
  } else if (tile.mergedFrom) {
    classes.push("tile-merged");
    this.applyClasses(wrapper, classes);

    // Render the tiles that merged
    tile.mergedFrom.forEach(function (merged) {
      self.addTile(merged);
    });
  } else {
    classes.push("tile-new");
    this.applyClasses(wrapper, classes);
  }

  // Add the inner part of the tile to the wrapper
  wrapper.appendChild(inner);

  // Put the tile on the board
  this.tileContainer.appendChild(wrapper);
};

HTMLActuator.prototype.applyClasses = function (element, classes) {
  element.setAttribute("class", classes.join(" "));
};

HTMLActuator.prototype.normalizePosition = function (position) {
  return { x: position.x + 1, y: position.y + 1 };
};

HTMLActuator.prototype.positionClass = function (position) {
  position = this.normalizePosition(position);
  return "tile-position-" + position.x + "-" + position.y;
};

HTMLActuator.prototype.updateScore = function (score) {
  this.score = score;
  this.scoreContainer.textContent = this.score;
};

HTMLActuator.prototype.updateBestScore = function (bestScore) {
  this.bestContainer.textContent = bestScore;
};

HTMLActuator.prototype.message = function (won) {
  var type    = won ? "game-won" : "game-over";
  var message = won ? "You win!" : "Game over!";

  this.messageContainer.classList.add(type);
  this.messageContainer.getElementsByTagName("p")[0].textContent = message;
};

HTMLActuator.prototype.clearMessage = function () {
  // IE only takes one value to remove at a time.
  this.messageContainer.classList.remove("game-won");
  this.messageContainer.classList.remove("game-over");
};

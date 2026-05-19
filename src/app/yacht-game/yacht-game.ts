import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

interface ScoreCategory {
  key: string;
  name: string;
  description: string;
}

interface Player {
  id: number;
  name: string;
  scores: Record<string, number | null>;
}

@Component({
  selector: 'app-yacht-game',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './yacht-game.html',
  styleUrl: './yacht-game.css'
})
export class YachtGame {
  dice: number[] = [1, 1, 1, 1, 1];
  held: boolean[] = [false, false, false, false, false];

  playerCount = 2;
  currentPlayerIndex = 0;
  round = 1;
  rollsLeft = 3;
  isRolling = false;
  gameOver = false;

  message = 'Choose 2–4 players, then roll the dice to start.';

  categories: ScoreCategory[] = [
    { key: 'ones', name: 'Ones', description: 'Add all 1s' },
    { key: 'twos', name: 'Twos', description: 'Add all 2s' },
    { key: 'threes', name: 'Threes', description: 'Add all 3s' },
    { key: 'fours', name: 'Fours', description: 'Add all 4s' },
    { key: 'fives', name: 'Fives', description: 'Add all 5s' },
    { key: 'sixes', name: 'Sixes', description: 'Add all 6s' },
    { key: 'threeKind', name: 'Three of a Kind', description: 'Three matching dice' },
    { key: 'fourKind', name: 'Four of a Kind', description: 'Four matching dice' },
    { key: 'fullHouse', name: 'Full House', description: 'Three of one number and two of another' },
    { key: 'smallStraight', name: 'Small Straight', description: 'Four numbers in sequence' },
    { key: 'largeStraight', name: 'Large Straight', description: 'Five numbers in sequence' },
    { key: 'yahtzee', name: 'Yahtzee', description: 'Five matching dice' },
    { key: 'chance', name: 'Chance', description: 'Total of all dice' }
  ];

  players: Player[] = this.createPlayers(2);

  get currentPlayer(): Player {
    return this.players[this.currentPlayerIndex];
  }

  get diceTotal(): number {
    return this.dice.reduce((sum, die) => sum + die, 0);
  }

  get allCategoriesFilled(): boolean {
    return this.players.every((player) =>
      this.categories.every((category) => player.scores[category.key] !== null)
    );
  }

  get winner(): Player | null {
    if (!this.gameOver) {
      return null;
    }

    return [...this.players].sort((a, b) => this.totalScore(b) - this.totalScore(a))[0];
  }

  get maxScore(): number {
    return Math.max(...this.players.map((player) => this.totalScore(player)), 1);
  }

  createPlayers(count: number): Player[] {
    return Array.from({ length: count }, (_, index) => {
      const scores: Record<string, number | null> = {};

      this.categories.forEach((category) => {
        scores[category.key] = null;
      });

      return {
        id: index + 1,
        name: `Player ${index + 1}`,
        scores
      };
    });
  }

  setPlayerCount(count: number): void {
    if (this.hasAnyScore() || this.isRolling) {
      return;
    }

    this.playerCount = count;
    this.players = this.createPlayers(count);
    this.currentPlayerIndex = 0;
    this.round = 1;
    this.rollsLeft = 3;
    this.dice = [1, 1, 1, 1, 1];
    this.held = [false, false, false, false, false];
    this.gameOver = false;
    this.message = `${count} players ready. Player 1 starts.`;
  }

  hasAnyScore(): boolean {
    return this.players.some((player) =>
      Object.values(player.scores).some((score) => score !== null)
    );
  }

  rollDice(): void {
    if (this.gameOver || this.rollsLeft <= 0 || this.isRolling) {
      return;
    }

    this.isRolling = true;
    this.message = `${this.currentPlayer.name} is rolling...`;

    let animationTicks = 0;

    const rollAnimation = setInterval(() => {
      this.dice = this.dice.map((die, index) => {
        return this.held[index] ? die : this.randomDie();
      });

      animationTicks++;

      if (animationTicks >= 12) {
        clearInterval(rollAnimation);

        this.isRolling = false;
        this.rollsLeft--;

        if (this.rollsLeft === 0) {
          this.message = `${this.currentPlayer.name}, no rolls left. Choose a category to score.`;
        } else {
          this.message = `${this.currentPlayer.name}, hold dice or roll again. Rolls left: ${this.rollsLeft}.`;
        }
      }
    }, 90);
  }

  toggleHold(index: number): void {
    if (this.rollsLeft === 3 || this.isRolling || this.gameOver) {
      return;
    }

    this.held[index] = !this.held[index];
  }

  scoreCategory(category: ScoreCategory): void {
    if (
      this.gameOver ||
      this.isRolling ||
      this.rollsLeft === 3 ||
      this.currentPlayer.scores[category.key] !== null
    ) {
      return;
    }

    const score = this.calculateScore(category.key);
    this.currentPlayer.scores[category.key] = score;

    if (this.allCategoriesFilled) {
      this.gameOver = true;

      if (this.winner) {
        this.message = `${this.winner.name} wins with ${this.totalScore(this.winner)} points!`;
      }

      return;
    }

    this.nextTurn();
  }

  nextTurn(): void {
    this.currentPlayerIndex++;

    if (this.currentPlayerIndex >= this.players.length) {
      this.currentPlayerIndex = 0;
      this.round++;
    }

    this.rollsLeft = 3;
    this.held = [false, false, false, false, false];
    this.dice = [1, 1, 1, 1, 1];

    this.message = `${this.currentPlayer.name}'s turn. Roll the dice.`;
  }

  calculateScore(key: string): number {
    const counts = this.getCounts();
    const total = this.diceTotal;
    const uniqueValues = [...new Set(this.dice)].sort((a, b) => a - b);

    switch (key) {
      case 'ones':
        return this.sumOfNumber(1);
      case 'twos':
        return this.sumOfNumber(2);
      case 'threes':
        return this.sumOfNumber(3);
      case 'fours':
        return this.sumOfNumber(4);
      case 'fives':
        return this.sumOfNumber(5);
      case 'sixes':
        return this.sumOfNumber(6);
      case 'threeKind':
        return counts.some((count) => count >= 3) ? total : 0;
      case 'fourKind':
        return counts.some((count) => count >= 4) ? total : 0;
      case 'fullHouse':
        return counts.includes(3) && counts.includes(2) ? 25 : 0;
      case 'smallStraight':
        return this.hasSmallStraight(uniqueValues) ? 30 : 0;
      case 'largeStraight':
        return this.hasLargeStraight(uniqueValues) ? 40 : 0;
      case 'yahtzee':
        return counts.includes(5) ? 50 : 0;
      case 'chance':
        return total;
      default:
        return 0;
    }
  }

  previewScore(category: ScoreCategory): number {
    if (this.rollsLeft === 3) {
      return 0;
    }

    return this.calculateScore(category.key);
  }

  sumOfNumber(number: number): number {
    return this.dice
      .filter((die) => die === number)
      .reduce((sum, die) => sum + die, 0);
  }

  getCounts(): number[] {
    return [1, 2, 3, 4, 5, 6]
      .map((number) => this.dice.filter((die) => die === number).length)
      .filter((count) => count > 0);
  }

  hasSmallStraight(values: number[]): boolean {
    const joined = values.join('');

    return (
      joined.includes('1234') ||
      joined.includes('2345') ||
      joined.includes('3456')
    );
  }

  hasLargeStraight(values: number[]): boolean {
    const joined = values.join('');

    return joined === '12345' || joined === '23456';
  }

  upperScore(player: Player): number {
    const upperKeys = ['ones', 'twos', 'threes', 'fours', 'fives', 'sixes'];

    return upperKeys.reduce((sum, key) => {
      return sum + (player.scores[key] ?? 0);
    }, 0);
  }

  upperBonus(player: Player): number {
    return this.upperScore(player) >= 63 ? 35 : 0;
  }

  totalScore(player: Player): number {
    const categoryTotal = this.categories.reduce((sum, category) => {
      return sum + (player.scores[category.key] ?? 0);
    }, 0);

    return categoryTotal + this.upperBonus(player);
  }

  filledCategories(player: Player): number {
    return this.categories.filter((category) => player.scores[category.key] !== null).length;
  }

  scorePercent(player: Player): number {
    return (this.totalScore(player) / this.maxScore) * 100;
  }

  randomDie(): number {
    return Math.floor(Math.random() * 6) + 1;
  }

  resetGame(): void {
    this.players = this.createPlayers(this.playerCount);
    this.currentPlayerIndex = 0;
    this.round = 1;
    this.rollsLeft = 3;
    this.dice = [1, 1, 1, 1, 1];
    this.held = [false, false, false, false, false];
    this.isRolling = false;
    this.gameOver = false;
    this.message = 'Choose 2–4 players, then roll the dice to start.';
  }
}
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CurrencyPipe } from '@angular/common';

interface YearPoint {
  year: number;
  age: number;
  balance: number;
  contributions: number;
  growth: number;
  x: number;
  balanceY: number;
  contributionY: number;
  growthY: number;
}

@Component({
  selector: 'app-calculator',
  standalone: true,
  imports: [FormsModule, CurrencyPipe],
  templateUrl: './calculator.html',
  styleUrl: './calculator.css'
})
export class Calculator {
  currentAge = 25;
  retirementAge = 65;
  currentBalance = 1000;
  annualContribution = 7500;
  expectedReturn = 7;
  taxRate = 22;

  chartWidth = 720;
  chartHeight = 360;
  chartLeft = 64;
  chartRight = 24;
  chartTop = 24;
  chartBottom = 52;

  get yearsToGrow(): number {
    return Math.max(this.retirementAge - this.currentAge, 0);
  }

  get monthlyContribution(): number {
    return this.annualContribution / 12;
  }

  get monthlyReturn(): number {
    return this.expectedReturn / 100 / 12;
  }

  get monthsToGrow(): number {
    return this.yearsToGrow * 12;
  }

  get estimatedBalance(): number {
    const r = this.monthlyReturn;
    const n = this.monthsToGrow;
    const p = this.currentBalance;
    const c = this.monthlyContribution;

    if (n <= 0) {
      return p;
    }

    if (r === 0) {
      return p + c * n;
    }

    return p * Math.pow(1 + r, n) + c * ((Math.pow(1 + r, n) - 1) / r);
  }

  get totalContributions(): number {
    return this.currentBalance + this.annualContribution * this.yearsToGrow;
  }

  get investmentGrowth(): number {
    return Math.max(this.estimatedBalance - this.totalContributions, 0);
  }

  get possibleTaxFreeGrowthValue(): number {
    return this.investmentGrowth * (this.taxRate / 100);
  }

  get contributionPercent(): number {
    if (this.estimatedBalance <= 0) {
      return 0;
    }

    return Math.min((this.totalContributions / this.estimatedBalance) * 100, 100);
  }

  get growthPercent(): number {
    return Math.max(100 - this.contributionPercent, 0);
  }

  get limitReference(): string {
    if (this.currentAge >= 50) {
      return 'Reference limit: $8,600 for age 50+.';
    }

    return 'Reference limit: $7,500 for under age 50.';
  }

  get rothNote(): string {
    const limit = this.currentAge >= 50 ? 8600 : 7500;

    if (this.annualContribution > limit) {
      return `Your contribution is above the reference limit of ${limit.toLocaleString('en-US', {
        style: 'currency',
        currency: 'USD',
        maximumFractionDigits: 0
      })}.`;
    }

    if (this.currentAge >= this.retirementAge) {
      return 'Retirement age should be higher than current age.';
    }

    return 'This calculator is an educational estimate, not financial advice.';
  }

  get rawYearlyData(): Omit<YearPoint, 'x' | 'balanceY' | 'contributionY' | 'growthY'>[] {
    const years = this.yearsToGrow;
    const points: Omit<YearPoint, 'x' | 'balanceY' | 'contributionY' | 'growthY'>[] = [];

    for (let year = 0; year <= years; year++) {
      const months = year * 12;
      const r = this.monthlyReturn;
      const c = this.monthlyContribution;

      let balance: number;

      if (months <= 0) {
        balance = this.currentBalance;
      } else if (r === 0) {
        balance = this.currentBalance + c * months;
      } else {
        balance =
          this.currentBalance * Math.pow(1 + r, months) +
          c * ((Math.pow(1 + r, months) - 1) / r);
      }

      const contributions = this.currentBalance + this.annualContribution * year;
      const growth = Math.max(balance - contributions, 0);

      points.push({
        year,
        age: this.currentAge + year,
        balance,
        contributions,
        growth
      });
    }

    return points.length
      ? points
      : [
          {
            year: 0,
            age: this.currentAge,
            balance: this.currentBalance,
            contributions: this.currentBalance,
            growth: 0
          }
        ];
  }

  get maxChartValue(): number {
    return Math.max(...this.rawYearlyData.map((point) => point.balance), 1);
  }

  scaleY(value: number): number {
    const drawableHeight = this.chartHeight - this.chartTop - this.chartBottom;
    return this.chartTop + (1 - value / this.maxChartValue) * drawableHeight;
  }

  get yearlyData(): YearPoint[] {
    const data = this.rawYearlyData;
    const drawableWidth = this.chartWidth - this.chartLeft - this.chartRight;

    return data.map((point, index) => {
      const x =
        this.chartLeft +
        (index / Math.max(data.length - 1, 1)) * drawableWidth;

      return {
        ...point,
        x,
        balanceY: this.scaleY(point.balance),
        contributionY: this.scaleY(point.contributions),
        growthY: this.scaleY(point.growth)
      };
    });
  }

  makeSmoothPath(points: { x: number; y: number }[]): string {
    if (points.length === 0) {
      return '';
    }

    if (points.length === 1) {
      return `M ${points[0].x} ${points[0].y}`;
    }

    let path = `M ${points[0].x} ${points[0].y}`;

    for (let i = 0; i < points.length - 1; i++) {
      const current = points[i];
      const next = points[i + 1];

      const midX = (current.x + next.x) / 2;

      path += ` C ${midX} ${current.y}, ${midX} ${next.y}, ${next.x} ${next.y}`;
    }

    return path;
  }

  get balanceCurvePath(): string {
    return this.makeSmoothPath(
      this.yearlyData.map((point) => ({
        x: point.x,
        y: point.balanceY
      }))
    );
  }

  get contributionCurvePath(): string {
    return this.makeSmoothPath(
      this.yearlyData.map((point) => ({
        x: point.x,
        y: point.contributionY
      }))
    );
  }

  get growthCurvePath(): string {
    return this.makeSmoothPath(
      this.yearlyData.map((point) => ({
        x: point.x,
        y: point.growthY
      }))
    );
  }

  get areaPath(): string {
    const data = this.yearlyData;

    if (data.length === 0) {
      return '';
    }

    const first = data[0];
    const last = data[data.length - 1];
    const bottom = this.chartHeight - this.chartBottom;

    return `${this.balanceCurvePath} L ${last.x} ${bottom} L ${first.x} ${bottom} Z`;
  }

  get yAxisTopLabel(): number {
    return this.maxChartValue;
  }

  get yAxisMiddleLabel(): number {
    return this.maxChartValue / 2;
  }

  get detailRows(): YearPoint[] {
    const data = this.yearlyData;

    if (data.length <= 12) {
      return data;
    }

    const lastYear = this.yearsToGrow;

    return data.filter((point) => {
      return point.year === 0 || point.year === lastYear || point.year % 5 === 0;
    });
  }

  resetCalculator(): void {
    this.currentAge = 25;
    this.retirementAge = 65;
    this.currentBalance = 1000;
    this.annualContribution = 7500;
    this.expectedReturn = 7;
    this.taxRate = 22;
  }
}
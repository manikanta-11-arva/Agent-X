
export const dotProduct = (a: number[], b: number[]): number => 
  a.reduce((sum, val, i) => sum + val * b[i], 0);

export const outerProduct = (a: number[], b: number[]): number[][] => 
  a.map(valA => b.map(valB => valA * valB));

export const matrixAdd = (A: number[][], B: number[][]): number[][] => 
  A.map((row, i) => row.map((val, j) => val + B[i][j]));

export const vectorAdd = (a: number[], b: number[]): number[] => 
  a.map((val, i) => val + b[i]);

export const identityMatrix = (dim: number): number[][] => 
  Array.from({ length: dim }, (_, i) => 
    Array.from({ length: dim }, (_, j) => (i === j ? 1 : 0))
  );

// Simple Gaussian Elimination for Matrix Inversion (dim is small, so this is fine)
export const invertMatrix = (M: number[][]): number[][] | null => {
  const n = M.length;
  const A = M.map((row, i) => [...row, ...Array.from({ length: n }, (_, j) => (i === j ? 1 : 0))]);

  for (let i = 0; i < n; i++) {
    let maxRow = i;
    for (let k = i + 1; k < n; k++) {
      if (Math.abs(A[k][i]) > Math.abs(A[maxRow][i])) maxRow = k;
    }
    [A[i], A[maxRow]] = [A[maxRow], A[i]];

    const pivot = A[i][i];
    if (Math.abs(pivot) < 1e-10) return null;

    for (let j = i; j < 2 * n; j++) A[i][j] /= pivot;
    for (let k = 0; k < n; k++) {
      if (k !== i) {
        const factor = A[k][i];
        for (let j = i; j < 2 * n; j++) A[k][j] -= factor * A[i][j];
      }
    }
  }

  return A.map(row => row.slice(n));
};

export const matrixVectorMult = (M: number[][], v: number[]): number[] => 
  M.map(row => dotProduct(row, v));

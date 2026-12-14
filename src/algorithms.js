// STRATEGY PATTERN & IMPLEMENTASI ALGORITMA MURNI
class SearchStrategy {
  search(books, targetTitle) {
    throw new Error("Method search() harus diimplementasikan.");
  }
  getName() {
    return "Base Strategy";
  }
}

class LinearSearchStrategy extends SearchStrategy {
  search(books, targetTitle) {
    const target = targetTitle.trim().toLowerCase();
    let comparisons = 0;

    const start = performance.now();
    for (let i = 0; i < books.length; i++) {
      comparisons++;
      if (books[i].title.trim().toLowerCase() === target) {
        const end = performance.now();
        return {
          found: true,
          book: books[i],
          index: i,
          comparisons,
          durationMs: end - start,
          algorithm: this.getName()
        };
      }
    }
    const end = performance.now();
    return {
      found: false,
      book: null,
      index: -1,
      comparisons,
      durationMs: end - start,
      algorithm: this.getName()
    };
  }

  getName() {
    return "Linear Search (Iteratif)";
  }
}

class BinarySearchStrategy extends SearchStrategy {
  search(sortedBooks, targetTitle) {
    const target = targetTitle.trim().toLowerCase();
    const counter = { comparisons: 0 };

    const start = performance.now();
    const foundIndex = this._binarySearchRecursive(
      sortedBooks,
      target,
      0,
      sortedBooks.length - 1,
      counter
    );
    const end = performance.now();

    return {
      found: foundIndex !== -1,
      book: foundIndex !== -1 ? sortedBooks[foundIndex] : null,
      index: foundIndex,
      comparisons: counter.comparisons,
      durationMs: end - start,
      algorithm: this.getName()
    };
  }

  _binarySearchRecursive(books, target, low, high, counter) {
    if (low > high) return -1;

    const mid = Math.floor(low + (high - low) / 2);
    counter.comparisons++;

    const midTitle = books[mid].title.trim().toLowerCase();
    if (midTitle === target) {
      return mid;
    } else if (midTitle > target) {
      return this._binarySearchRecursive(books, target, low, mid - 1, counter);
    } else {
      return this._binarySearchRecursive(books, target, mid + 1, high, counter);
    }
  }

  getName() {
    return "Binary Search (Rekursif)";
  }
}

class BookSearchContext {
  constructor(strategy) {
    this.strategy = strategy;
  }
  setStrategy(strategy) {
    this.strategy = strategy;
  }
  executeSearch(books, targetTitle) {
    return this.strategy.search(books, targetTitle);
  }
}

// MERGE SORT MANUAL (UNTUK PRE-SORTING BINARY SEARCH)

function mergeSortByTitle(arr) {
  if (arr.length <= 1) return arr;
  const mid = Math.floor(arr.length / 2);
  const left = mergeSortByTitle(arr.slice(0, mid));
  const right = mergeSortByTitle(arr.slice(mid));
  return merge(left, right);
}

function merge(left, right) {
  const result = [];
  let i = 0, j = 0;
  while (i < left.length && j < right.length) {
    const t1 = left[i].title.trim().toLowerCase();
    const t2 = right[j].title.trim().toLowerCase();
    if (t1 <= t2) {
      result.push(left[i++]);
    } else {
      result.push(right[j++]);
    }
  }
  while (i < left.length) result.push(left[i++]);
  while (j < right.length) result.push(right[j++]);
  return result;
}

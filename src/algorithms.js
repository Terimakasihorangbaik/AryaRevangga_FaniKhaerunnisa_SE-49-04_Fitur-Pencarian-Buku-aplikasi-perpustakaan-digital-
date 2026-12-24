function keyOf(title) {
  return title.trim().toLowerCase();
}

class SearchStrategy {
  search(books, title) {
    const target = keyOf(title);
    const counter = {steps: 0};
    const start = performance.now();
    const index = this.locate(books, target, counter);
    const ms = performance.now() - start;
    return {book: books[index], index, steps: counter.steps, ms};
  }
}

class LinearSearchStrategy extends SearchStrategy {
  locate(books, target, counter) {
    for (let i = 0; i < books.length; i++) {
      counter.steps++;
      if (books[i].key === target) return i;
    }
    return -1;
  }
}

class BinarySearchStrategy extends SearchStrategy {
  locate(books, target, counter, low = 0, high = books.length - 1) {
    if (low > high) return -1;
    const mid = Math.floor((low + high) / 2);
    counter.steps++;
    const key = books[mid].key;
    if (key === target) return mid;
    if (key > target) return this.locate(books, target, counter, low, mid - 1);
    return this.locate(books, target, counter, mid + 1, high);
  }
}

function mergeSortByTitle(arr) {
  if (arr.length <= 1) return arr;
  const mid = Math.floor(arr.length / 2);
  const left = mergeSortByTitle(arr.slice(0, mid));
  const right = mergeSortByTitle(arr.slice(mid));
  const result = [];
  let i = 0, j = 0;
  while (i < left.length && j < right.length) {
    if (left[i].key <= right[j].key) result.push(left[i++]);
    else result.push(right[j++]);
  }
  while (i < left.length) result.push(left[i++]);
  while (j < right.length) result.push(right[j++]);
  return result;
}

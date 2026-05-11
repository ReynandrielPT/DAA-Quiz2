// Struktur data MinHeap menyerupai priority queue yang digunakan dalam algoritma A* untuk menyimpan node dengan nilai f terkecil di atas.
class MinHeap {
  constructor() {
    this.data = [];
  }
  
  push(item) {
    this.data.push(item);
    this.bubbleUp(this.data.length - 1);
  }
  
  pop() {
    if (this.data.length === 0) return null;
    const top = this.data[0];
    const bottom = this.data.pop();
    if (this.data.length > 0) {
      this.data[0] = bottom;
      this.sinkDown(0);
    }
    return top;
  }
  
  get length() {
    return this.data.length;
  }

  bubbleUp(index) {
    let element = this.data[index];
    while (index > 0) {
      let parentIndex = Math.floor((index - 1) / 2);
      let parent = this.data[parentIndex];
      if (element.f >= parent.f) break;
      this.data[index] = parent;
      index = parentIndex;
    }
    this.data[index] = element;
  }

  sinkDown(index) {
    let length = this.data.length;
    let element = this.data[index];
    while (true) {
      let leftChildIdx = 2 * index + 1;
      let rightChildIdx = 2 * index + 2;
      let leftChild, rightChild;
      let swap = null;

      if (leftChildIdx < length) {
        leftChild = this.data[leftChildIdx];
        if (leftChild.f < element.f) swap = leftChildIdx;
      }
      if (rightChildIdx < length) {
        rightChild = this.data[rightChildIdx];
        if ((swap === null && rightChild.f < element.f) || 
            (swap !== null && rightChild.f < leftChild.f)) {
          swap = rightChildIdx;
        }
      }
      if (swap === null) break;
      this.data[index] = this.data[swap];
      index = swap;
    }
    this.data[index] = element;
  }
}
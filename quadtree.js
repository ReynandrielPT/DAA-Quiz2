// Struktur data QuadTree yang mengimplementasikan prinsip Divide & Conquer untuk partisi ruang 2D.
// Digunakan untuk mempercepat pencarian tetangga terdekat (collision detection & boid flocking)
// dari O(n²) brute-force menjadi O(n log n) dengan query O(log n + k).
class QuadTree {
  constructor(bounds, capacity = 6) {
    // bounds = {x, y, w, h} — area yang dicakup node ini
    this.bounds = bounds;
    this.capacity = capacity;
    this.points = []; // [{x, y, entity}]
    this.divided = false;
    this.nw = this.ne = this.sw = this.se = null;
  }

  // Divide: bagi node menjadi 4 kuadran (NW, NE, SW, SE)
  _subdivide() {
    const { x, y, w, h } = this.bounds;
    const hw = w / 2, hh = h / 2;
    this.nw = new QuadTree({ x,         y,         w: hw, h: hh }, this.capacity);
    this.ne = new QuadTree({ x: x + hw, y,         w: hw, h: hh }, this.capacity);
    this.sw = new QuadTree({ x,         y: y + hh, w: hw, h: hh }, this.capacity);
    this.se = new QuadTree({ x: x + hw, y: y + hh, w: hw, h: hh }, this.capacity);
    this.divided = true;
    // Pindahkan titik lama ke anak
    for (const p of this.points) this._insertIntoChildren(p);
    this.points = [];
  }

  _insertIntoChildren(point) {
    this.nw.insert(point) || this.ne.insert(point) ||
    this.sw.insert(point) || this.se.insert(point);
  }

  _contains(bounds, px, py) {
    return px >= bounds.x && px < bounds.x + bounds.w &&
           py >= bounds.y && py < bounds.y + bounds.h;
  }

  _intersects(a, b) {
    return !(b.x >= a.x + a.w || b.x + b.w <= a.x ||
             b.y >= a.y + a.h || b.y + b.h <= a.y);
  }

  // Sisipkan titik ke dalam pohon; subdivide jika kapasitas penuh (Divide step)
  insert(point) {
    if (!this._contains(this.bounds, point.x, point.y)) return false;
    if (!this.divided && this.points.length < this.capacity) {
      this.points.push(point);
      return true;
    }
    if (!this.divided) this._subdivide();
    return this._insertIntoChildren(point);
  }

  // Query: kembalikan semua entity yang titiknya berada dalam range {x, y, w, h}
  // Conquer: gabungkan hasil dari sub-pohon yang berpotongan dengan range
  query(range, found = []) {
    if (!this._intersects(this.bounds, range)) return found;
    if (!this.divided) {
      for (const p of this.points) {
        if (this._contains(range, p.x, p.y)) found.push(p.entity);
      }
    } else {
      this.nw.query(range, found);
      this.ne.query(range, found);
      this.sw.query(range, found);
      this.se.query(range, found);
    }
    return found;
  }

  // Reset pohon untuk dipakai ulang di frame berikutnya
  clear() {
    this.points = [];
    this.divided = false;
    this.nw = this.ne = this.sw = this.se = null;
  }
}

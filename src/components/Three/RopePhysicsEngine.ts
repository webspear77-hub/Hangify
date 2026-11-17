import * as THREE from 'three';

export interface RopePhysicsConfig {
  segments?: number;
  length?: number;
  gravity?: number;
  damping?: number;
  stiffness?: number;
  anchor?: THREE.Vector3;
  initialAngle?: number;
  initialSwingAxis?: 'x' | 'z';
}

export class RopePhysicsEngine {
  public points: THREE.Vector3[] = [];
  public oldPoints: THREE.Vector3[] = [];
  public pinned: boolean[] = [];
  public segLength: number;
  public segments: number;
  public gravity: number;
  public damping: number;
  public stiffness: number;
  public anchor: THREE.Vector3;
  
  public isDragging: boolean = false;
  public dragTarget: THREE.Vector3 = new THREE.Vector3();
  public curve: THREE.CatmullRomCurve3;

  private windPhase: number = Math.random() * Math.PI * 2;

  constructor(config: RopePhysicsConfig = {}) {
    this.segments = config.segments || 14;
    const length = config.length || 3.2;
    this.gravity = config.gravity !== undefined ? config.gravity : 0.005;
    this.damping = config.damping !== undefined ? config.damping : 0.982;
    this.stiffness = config.stiffness || 10;
    this.anchor = config.anchor ? config.anchor.clone() : new THREE.Vector3(0, 2.2, 0);
    this.segLength = length / this.segments;

    const initialAngle = config.initialAngle !== undefined ? config.initialAngle : 0.25;
    const axis = config.initialSwingAxis || 'x';

    // Initialize points hanging from anchor
    for (let i = 0; i <= this.segments; i++) {
      const progress = i / this.segments;
      const swingOffset = Math.sin(progress * Math.PI) * (length * 0.25) * Math.sin(initialAngle);
      
      const x = this.anchor.x + (axis === 'x' ? swingOffset : 0);
      const y = this.anchor.y - i * this.segLength;
      const z = this.anchor.z + (axis === 'z' ? swingOffset : 0);

      const pt = new THREE.Vector3(x, y, z);
      this.points.push(pt);
      // Give initial velocity
      this.oldPoints.push(new THREE.Vector3(
        x - (axis === 'x' ? swingOffset * 0.08 : 0),
        y,
        z - (axis === 'z' ? swingOffset * 0.08 : 0)
      ));
      this.pinned.push(i === 0);
    }

    this.curve = new THREE.CatmullRomCurve3(this.points);
  }

  public update(time: number = 0): void {
    const wind = Math.sin(time * 1.8 + this.windPhase) * 0.0006;

    // Verlet integration step
    for (let i = 1; i <= this.segments; i++) {
      if (this.pinned[i]) continue;

      const p = this.points[i];
      const old = this.oldPoints[i];

      // If dragging the tip
      if (this.isDragging && i === this.segments) {
        p.copy(this.dragTarget);
        old.copy(p);
        continue;
      }

      const vx = (p.x - old.x) * this.damping;
      const vy = (p.y - old.y) * this.damping;
      const vz = (p.z - old.z) * this.damping;

      old.copy(p);

      p.x += vx + wind;
      p.y += vy - this.gravity;
      p.z += vz;
    }

    // Anchor pinned
    this.points[0].copy(this.anchor);

    // Relaxation constraint satisfaction
    for (let iter = 0; iter < this.stiffness; iter++) {
      for (let i = 0; i < this.segments; i++) {
        const p1 = this.points[i];
        const p2 = this.points[i + 1];

        const dx = p2.x - p1.x;
        const dy = p2.y - p1.y;
        const dz = p2.z - p1.z;

        const dist = Math.sqrt(dx * dx + dy * dy + dz * dz) || 0.0001;
        const diff = (dist - this.segLength) / dist;

        const offsetHalfX = dx * 0.5 * diff;
        const offsetHalfY = dy * 0.5 * diff;
        const offsetHalfZ = dz * 0.5 * diff;

        if (!this.pinned[i]) {
          p1.x += offsetHalfX;
          p1.y += offsetHalfY;
          p1.z += offsetHalfZ;
        }

        if (!this.pinned[i + 1] && !(this.isDragging && i + 1 === this.segments)) {
          p2.x -= offsetHalfX;
          p2.y -= offsetHalfY;
          p2.z -= offsetHalfZ;
        }
      }
    }

    // Update curve points
    this.curve.points = this.points;
  }

  public getCharmAttachment(): { position: THREE.Vector3; rotation: THREE.Euler; tangent: THREE.Vector3 } {
    const tip = this.points[this.segments];
    const prev = this.points[this.segments - 1];

    const tangent = new THREE.Vector3().subVectors(tip, prev).normalize();
    
    // Calculate rotation angle to align charm with the hanging rope direction
    const angleZ = Math.atan2(tangent.x, -tangent.y);
    const angleX = Math.atan2(tangent.z, -tangent.y);

    return {
      position: tip.clone(),
      rotation: new THREE.Euler(angleX, 0, -angleZ, 'XYZ'),
      tangent,
    };
  }

  public applyImpulse(impulse: THREE.Vector3): void {
    for (let i = 1; i <= this.segments; i++) {
      const weight = i / this.segments;
      this.points[i].addScaledVector(impulse, weight);
    }
  }

  public startDrag(targetPos: THREE.Vector3): void {
    this.isDragging = true;
    this.dragTarget.copy(targetPos);
  }

  public updateDrag(targetPos: THREE.Vector3): void {
    if (this.isDragging) {
      this.dragTarget.copy(targetPos);
    }
  }

  public endDrag(): void {
    this.isDragging = false;
  }
}

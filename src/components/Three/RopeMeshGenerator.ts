import * as THREE from 'three';
import { RopeType } from '../Physics/HangingCharmPhysics';

export class RopeMeshGenerator {
  public group: THREE.Group;
  public ropeType: RopeType;
  private tubeMesh: THREE.Mesh | null = null;
  private instancedChain: THREE.InstancedMesh | null = null;
  private topAnchorMesh: THREE.Mesh;
  private connectorMesh: THREE.Group;

  constructor(ropeType: RopeType = 'thread') {
    this.group = new THREE.Group();
    this.ropeType = ropeType;

    // 1. Top Anchor Ring
    const anchorGeom = new THREE.TorusGeometry(0.08, 0.02, 12, 24);
    const anchorMat = new THREE.MeshStandardMaterial({
      color: 0xffb300,
      metalness: 0.9,
      roughness: 0.2,
    });
    this.topAnchorMesh = new THREE.Mesh(anchorGeom, anchorMat);
    this.topAnchorMesh.rotation.x = Math.PI / 2;
    this.group.add(this.topAnchorMesh);

    // 2. Bottom Connector Group (Golden ring & bead)
    this.connectorMesh = new THREE.Group();
    const beadGeom = new THREE.SphereGeometry(0.045, 16, 16);
    const beadMat = new THREE.MeshStandardMaterial({
      color: 0xffd54f,
      metalness: 0.95,
      roughness: 0.15,
    });
    const beadMesh = new THREE.Mesh(beadGeom, beadMat);
    const loopGeom = new THREE.TorusGeometry(0.04, 0.012, 8, 16);
    const loopMesh = new THREE.Mesh(loopGeom, beadMat);
    loopMesh.position.y = -0.06;
    this.connectorMesh.add(beadMesh);
    this.connectorMesh.add(loopMesh);
    this.group.add(this.connectorMesh);

    this.initRopeStructure();
  }

  private initRopeStructure() {
    // If chain or crystal, we use instanced links
    if (this.ropeType === 'gold-chain' || this.ropeType === 'silver-chain') {
      const isGold = this.ropeType === 'gold-chain';
      const linkGeom = new THREE.TorusGeometry(0.04, 0.012, 8, 16);
      linkGeom.scale(1, 1.8, 1); // Oval chain link

      const linkMat = new THREE.MeshStandardMaterial({
        color: isGold ? 0xffb300 : 0xe2e8f0,
        metalness: 0.95,
        roughness: isGold ? 0.18 : 0.12,
      });

      this.instancedChain = new THREE.InstancedMesh(linkGeom, linkMat, 45);
      this.instancedChain.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      this.group.add(this.instancedChain);
    } else if (this.ropeType === 'crystal') {
      const beadGeom = new THREE.IcosahedronGeometry(0.035, 1);
      const crystalMat = new THREE.MeshPhysicalMaterial({
        color: 0xbae6fd,
        transmission: 0.92,
        opacity: 0.85,
        transparent: true,
        roughness: 0.05,
        ior: 1.52,
      });
      this.instancedChain = new THREE.InstancedMesh(beadGeom, crystalMat, 40);
      this.instancedChain.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      this.group.add(this.instancedChain);
    } else {
      // Continuous tube geometry for Thread, Leather, Neon, Spider Thread, Cotton, Custom
      const tubeMat = this.createTubeMaterial(this.ropeType);
      // Dummy curve initially
      const dummyCurve = new THREE.LineCurve3(new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, -1, 0));
      const tubeGeom = new THREE.TubeGeometry(dummyCurve, 24, this.getTubeRadius(), 8, false);
      this.tubeMesh = new THREE.Mesh(tubeGeom, tubeMat);
      this.group.add(this.tubeMesh);
    }
  }

  private getTubeRadius(): number {
    switch (this.ropeType) {
      case 'neon':
        return 0.024;
      case 'leather':
        return 0.028;
      case 'cotton':
        return 0.032;
      case 'spider-thread':
        return 0.008;
      case 'custom':
        return 0.022;
      case 'thread':
      default:
        return 0.018;
    }
  }

  private createTubeMaterial(type: RopeType): THREE.Material {
    switch (type) {
      case 'neon':
        return new THREE.MeshStandardMaterial({
          color: 0xff7817,
          emissive: 0xff7817,
          emissiveIntensity: 2.8,
          roughness: 0.2,
        });
      case 'leather':
        return new THREE.MeshStandardMaterial({
          color: 0x3d2214,
          roughness: 0.85,
          metalness: 0.05,
        });
      case 'cotton':
        return new THREE.MeshStandardMaterial({
          color: 0xf5f0e6,
          roughness: 0.9,
          metalness: 0.0,
        });
      case 'spider-thread':
        return new THREE.MeshStandardMaterial({
          color: 0xffffff,
          roughness: 0.1,
          metalness: 0.1,
          transparent: true,
          opacity: 0.55,
        });
      case 'custom':
        return new THREE.MeshStandardMaterial({
          color: 0xff9b3d,
          metalness: 0.7,
          roughness: 0.3,
        });
      case 'thread':
      default:
        return new THREE.MeshStandardMaterial({
          color: 0xffb300,
          metalness: 0.9,
          roughness: 0.22,
        });
    }
  }

  public updateGeometry(curve: THREE.CatmullRomCurve3): void {
    const points = curve.points;
    if (points.length === 0) return;

    // Anchor at top
    this.topAnchorMesh.position.copy(points[0]);

    // Connector at bottom tip
    const tip = points[points.length - 1];
    this.connectorMesh.position.copy(tip);

    if (this.instancedChain) {
      // Position chain links along curve
      const count = this.instancedChain.count;
      const dummy = new THREE.Object3D();

      for (let i = 0; i < count; i++) {
        const t = (i + 0.5) / count;
        const pos = curve.getPointAt(t);
        const tangent = curve.getTangentAt(t).normalize();

        dummy.position.copy(pos);
        dummy.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tangent);
        
        // Alternate links 90 degrees for realistic chains
        if (this.ropeType !== 'crystal' && i % 2 === 1) {
          dummy.rotateY(Math.PI / 2);
        }

        dummy.updateMatrix();
        this.instancedChain.setMatrixAt(i, dummy.matrix);
      }
      this.instancedChain.instanceMatrix.needsUpdate = true;
    } else if (this.tubeMesh) {
      if (this.tubeMesh.geometry) {
        this.tubeMesh.geometry.dispose();
      }
      this.tubeMesh.geometry = new THREE.TubeGeometry(
        curve,
        32,
        this.getTubeRadius(),
        8,
        false
      );
    }
  }

  public dispose() {
    if (this.tubeMesh) {
      this.tubeMesh.geometry.dispose();
      (this.tubeMesh.material as THREE.Material).dispose();
    }
    if (this.instancedChain) {
      this.instancedChain.geometry.dispose();
      (this.instancedChain.material as THREE.Material).dispose();
    }
  }
}

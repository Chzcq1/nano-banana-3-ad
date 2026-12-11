// Three.js WebGL 3D Stage for S3 (Glossy 3D "NANO BANANA 3" + Bokeh) and S9 (3D Isometric 3-Layer Split)
import * as THREE from '../../node_modules/three/build/three.module.js';
import {
  COLORS,
  FONT_LATIN,
  FONT_MONO,
  drawCheckerboard,
  drawBananaArtToy,
  roundRectPath,
  clamp,
  easeOutCubic,
  easeInOutCubic,
} from './core.js';

function makeCanvasTexture(w, h, drawFn) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  drawFn(ctx, w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

export class ThreeStage {
  constructor(W, H) {
    // 0.75x internal WebGL resolution for crisp 3D + fast SwiftShader rendering
    this.scale = 0.75;
    this.w = Math.round(W * this.scale);
    this.h = Math.round(H * this.scale);
    this.aspect = W / H;

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setSize(this.w, this.h, false);
    this.renderer.setPixelRatio(1);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;

    this._initS3();
    this._initS9();
  }

  get canvas() {
    return this.renderer.domElement;
  }

  _initS3() {
    const isVert = this.aspect < 1;
    this.s3Scene = new THREE.Scene();
    this.s3Cam = new THREE.PerspectiveCamera(42, this.aspect, 0.1, 100);
    this.s3Cam.position.set(0, 0, isVert ? 10.8 : 8.2);

    // Studio keynote lighting (gold + Google blue rim + crisp key)
    this.s3Scene.add(new THREE.AmbientLight(0xffffff, 0.72));
    const keyLight = new THREE.DirectionalLight(0xfffbeb, 2.2);
    keyLight.position.set(4, 6, 7);
    this.s3Scene.add(keyLight);

    const blueRim = new THREE.PointLight(0x4285f4, 8, 24);
    blueRim.position.set(-5, -2, 4);
    this.s3Scene.add(blueRim);

    const goldRim = new THREE.PointLight(0xfacc15, 9, 24);
    goldRim.position.set(5, 3, 4);
    this.s3Scene.add(goldRim);

    // Extruded glossy 3D layered typography slab ("NANO BANANA 3")
    this.s3Group = new THREE.Group();
    this.s3Scene.add(this.s3Group);

    // High-res glossy front texture for NANO BANANA 3
    const frontTex = makeCanvasTexture(1024, 512, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);

      // Subtle glossy capsule backdrop behind 3D letters
      roundRectPath(ctx, 28, 32, w - 56, h - 64, 64);
      const cardGrad = ctx.createLinearGradient(0, 0, w, h);
      cardGrad.addColorStop(0, 'rgba(15, 23, 42, 0.94)');
      cardGrad.addColorStop(0.5, 'rgba(23, 37, 84, 0.96)');
      cardGrad.addColorStop(1, 'rgba(11, 16, 32, 0.97)');
      ctx.fillStyle = cardGrad;
      ctx.fill();

      // Glossy gold-blue border
      ctx.lineWidth = 10;
      const borderG = ctx.createLinearGradient(0, 0, w, h);
      borderG.addColorStop(0, '#FEF08A');
      borderG.addColorStop(0.45, '#FACC15');
      borderG.addColorStop(0.75, '#4285F4');
      borderG.addColorStop(1, '#93C5FD');
      ctx.strokeStyle = borderG;
      ctx.stroke();

      // Top glass specular sheen
      ctx.save();
      roundRectPath(ctx, 38, 42, w - 76, (h - 84) * 0.44, 52);
      const sheen = ctx.createLinearGradient(0, 42, 0, h * 0.48);
      sheen.addColorStop(0, 'rgba(255,255,255,0.22)');
      sheen.addColorStop(1, 'rgba(255,255,255,0.0)');
      ctx.fillStyle = sheen;
      ctx.fill();
      ctx.restore();

      // Glossy Yellow-Blue "NANO BANANA" + big "3"
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      // Eyebrow label
      ctx.font = `700 32px ${FONT_MONO}`;
      ctx.fillStyle = '#93C5FD';
      ctx.fillText('GEMINI · IMAGE ARCHITECTURE', w * 0.5, 114);

      // Main 3D-shaded title
      ctx.font = `900 104px ${FONT_LATIN}`;
      const txtGrad = ctx.createLinearGradient(120, 180, 900, 340);
      txtGrad.addColorStop(0.0, '#FEF9C3');
      txtGrad.addColorStop(0.35, '#FACC15');
      txtGrad.addColorStop(0.72, '#60A5FA');
      txtGrad.addColorStop(1.0, '#4285F4');

      // Deep embossed shadow
      ctx.fillStyle = 'rgba(2, 6, 23, 0.78)';
      ctx.fillText('NANO BANANA', w * 0.5, 240);
      ctx.fillStyle = txtGrad;
      ctx.fillText('NANO BANANA', w * 0.5, 230);

      // Glossy Badge "3  ·  4K–8K LAYERS" (generous pill width!)
      roundRectPath(ctx, w * 0.5 - 320, 324, 640, 88, 44);
      const pillG = ctx.createLinearGradient(w * 0.5 - 320, 324, w * 0.5 + 320, 412);
      pillG.addColorStop(0, '#FACC15');
      pillG.addColorStop(1, '#3B82F6');
      ctx.fillStyle = pillG;
      ctx.fill();

      ctx.font = `900 46px ${FONT_LATIN}`;
      ctx.fillStyle = '#0B1020';
      ctx.fillText('3  ·  4K–8K LAYERS', w * 0.5, 370);
    });

    // Build real 3D thick bevel-like layered slab (fits comfortably inside 9:16 & 16:9!)
    const slabW = isVert ? 3.55 : 6.1;
    const slabH = slabW * 0.5;
    const slabD = 0.38;

    const sideMat = new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      metalness: 0.78,
      roughness: 0.22,
      emissive: 0x1e3a8a,
      emissiveIntensity: 0.28,
    });
    const frontMat = new THREE.MeshStandardMaterial({
      map: frontTex,
      transparent: true,
      metalness: 0.25,
      roughness: 0.16,
    });

    const boxGeo = new THREE.BoxGeometry(slabW, slabH, slabD);
    this.s3Slab = new THREE.Mesh(boxGeo, [sideMat, sideMat, sideMat, sideMat, frontMat, sideMat]);
    this.s3Group.add(this.s3Slab);

    // Floating 3D glossy bokeh spheres around the text
    this.s3Orbs = [];
    const orbColors = [0xfacc15, 0x4285f4, 0x9b72cb, 0xfde047, 0x60a5fa, 0xd96570];
    const orbGeo = new THREE.SphereGeometry(1, 24, 24);
    for (let i = 0; i < 18; i++) {
      const mat = new THREE.MeshPhysicalMaterial({
        color: orbColors[i % orbColors.length],
        metalness: 0.15,
        roughness: 0.12,
        clearcoat: 1.0,
        clearcoatRoughness: 0.1,
        transparent: true,
        opacity: 0.85,
      });
      const m = new THREE.Mesh(orbGeo, mat);
      const r = 0.16 + (i % 5) * 0.08;
      m.scale.setScalar(r);
      const angle = (i / 18) * Math.PI * 2;
      const rad = (isVert ? 2.1 : 3.7) + (i % 3) * 0.75;
      m.userData = {
        baseX: Math.cos(angle) * rad,
        baseY: Math.sin(angle) * (isVert ? 2.6 : 2.0),
        baseZ: -2.2 + (i % 6) * 0.85,
        speed: 0.8 + (i % 4) * 0.35,
        phase: i * 1.13,
      };
      this.s3Scene.add(m);
      this.s3Orbs.push(m);
    }
  }

  renderS3(localT, dur) {
    const p = clamp(localT / dur);
    // Burst in from depth -> float & subtle 3D rotation -> zoom past camera
    let zPos, rotY, rotX, scale;
    if (p < 0.24) {
      const e = easeOutCubic(p / 0.24);
      zPos = -10 + 10 * e;
      rotY = -0.55 * (1 - e) + 0.08;
      rotX = 0.22 * (1 - e);
      scale = 0.45 + 0.55 * e;
    } else if (p < 0.78) {
      const m = (p - 0.24) / 0.54;
      zPos = 0.0 + m * 0.55;
      rotY = 0.08 - Math.sin(m * Math.PI) * 0.20;
      rotX = Math.sin(m * Math.PI * 2) * 0.06;
      scale = 1.0 + m * 0.05;
    } else {
      const e = easeInOutCubic((p - 0.78) / 0.22);
      zPos = 0.55 + e * 9.5; // Sweep right past camera
      rotY = -0.12 + e * 0.4;
      rotX = -0.05 * e;
      scale = 1.05 + e * 0.6;
    }

    this.s3Group.position.set(0, Math.sin(localT * 2.2) * 0.07, zPos);
    this.s3Group.rotation.set(rotX, rotY, Math.sin(localT * 1.5) * 0.025);
    this.s3Group.scale.setScalar(scale);

    for (const orb of this.s3Orbs) {
      const d = orb.userData;
      orb.position.set(
        d.baseX + Math.sin(localT * d.speed + d.phase) * 0.32,
        d.baseY + Math.cos(localT * d.speed * 0.8 + d.phase) * 0.28,
        d.baseZ + p * 3.0
      );
    }

    this.renderer.setClearColor(0x000000, 0);
    this.renderer.render(this.s3Scene, this.s3Cam);
    return this.canvas;
  }

  _initS9() {
    const isVert = this.aspect < 1;
    this.s9Scene = new THREE.Scene();
    this.s9Cam = new THREE.PerspectiveCamera(32, this.aspect, 0.1, 100);
    this.s9Cam.position.set(0, isVert ? 3.2 : 2.8, isVert ? 12.6 : 9.8);
    this.s9Cam.lookAt(0, 0.0, 0);

    this.s9Scene.add(new THREE.AmbientLight(0xffffff, 1.05));
    const dl = new THREE.DirectionalLight(0xffffff, 0.9);
    dl.position.set(4, 8, 6);
    this.s9Scene.add(dl);

    this.s9Group = new THREE.Group();
    this.s9Scene.add(this.s9Group);

    // Texture 1: Auto-filled clean studio background (no subject hole!)
    const bgTex = makeCanvasTexture(768, 768, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, '#DBEAFE');
      g.addColorStop(0.5, '#EDE9FE');
      g.addColorStop(1, '#FEF3C7');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);

      // Studio cyclorama horizon + architectural pastel plinth (auto-filled cleanly)
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      ctx.beginPath();
      ctx.ellipse(w * 0.5, h * 0.72, w * 0.36, h * 0.11, 0, 0, Math.PI * 2);
      ctx.fill();

      // Subtle dashed auto-fill sparkle indicator in center where object was removed
      ctx.save();
      ctx.setLineDash([12, 10]);
      ctx.strokeStyle = 'rgba(66, 133, 244, 0.55)';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.50, 128, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Corner badge
      roundRectPath(ctx, 28, 28, 300, 56, 28);
      ctx.fillStyle = 'rgba(11, 16, 32, 0.85)';
      ctx.fill();
      ctx.font = `700 24px ${FONT_MONO}`;
      ctx.fillStyle = '#93C5FD';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText('01 · AUTO-FILL BG', 52, 57);
    });

    // Texture 2: Subject Alpha PNG on transparency checkerboard
    const subjTex = makeCanvasTexture(768, 768, (ctx, w, h) => {
      drawCheckerboard(ctx, 0, 0, w, h, 36);
      // Crisp frame border
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.15)';
      ctx.lineWidth = 8;
      ctx.strokeRect(4, 4, w - 8, h - 8);

      // Glossy Banana Art Toy right in center
      drawBananaArtToy(ctx, w * 0.5, h * 0.52, 410, 0.3);

      // Corner badge
      roundRectPath(ctx, 28, 28, 280, 56, 28);
      ctx.fillStyle = '#0B1020';
      ctx.fill();
      ctx.font = `700 24px ${FONT_MONO}`;
      ctx.fillStyle = '#FACC15';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText('02 · ALPHA PNG', 52, 57);
    });

    // Texture 3: Editable Vector SVG Typography on crystal transparent glass
    const svgTex = makeCanvasTexture(768, 768, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      // Translucent frosted glass tint
      ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(66, 133, 244, 0.55)';
      ctx.lineWidth = 8;
      ctx.strokeRect(4, 4, w - 8, h - 8);

      // Vector bounding box around editable SVG text
      const bx = 96, by = 240, bw = w - 192, bh = 250;
      ctx.strokeStyle = '#4285F4';
      ctx.lineWidth = 5;
      ctx.strokeRect(bx, by, bw, bh);

      // Anchor handles
      const pts = [
        [bx, by], [bx + bw * 0.5, by], [bx + bw, by],
        [bx, by + bh], [bx + bw * 0.5, by + bh], [bx + bw, by + bh],
      ];
      for (const [px, py] of pts) {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(px - 11, py - 11, 22, 22);
        ctx.strokeStyle = '#4285F4';
        ctx.lineWidth = 4;
        ctx.strokeRect(px - 11, py - 11, 22, 22);
      }

      // Crisp SVG text
      ctx.font = `900 112px ${FONT_LATIN}`;
      ctx.fillStyle = '#0B1020';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('NANO 3', w * 0.5, by + bh * 0.44);

      ctx.font = `700 32px ${FONT_MONO}`;
      ctx.fillStyle = '#4285F4';
      ctx.fillText('<svg> EDITABLE VECTOR', w * 0.5, by + bh * 0.78);

      // Corner badge
      roundRectPath(ctx, 28, 28, 290, 56, 28);
      ctx.fillStyle = '#4285F4';
      ctx.fill();
      ctx.font = `700 24px ${FONT_MONO}`;
      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText('03 · VECTOR SVG', 52, 57);
    });

    const planeSize = isVert ? 2.25 : 2.75;
    const geo = new THREE.BoxGeometry(planeSize, 0.06, planeSize);

    const makeSlab = (tex, edgeHex, opacity = 1.0) => {
      const topMat = new THREE.MeshStandardMaterial({
        map: tex,
        transparent: opacity < 1 || tex === svgTex,
        opacity,
        roughness: 0.25,
        metalness: 0.05,
      });
      const edgeMat = new THREE.MeshStandardMaterial({
        color: edgeHex,
        roughness: 0.3,
        metalness: 0.2,
        transparent: opacity < 1,
        opacity: Math.min(1, opacity + 0.15),
      });
      return new THREE.Mesh(geo, [edgeMat, edgeMat, topMat, edgeMat, edgeMat, edgeMat]);
    };

    this.s9Layer1 = makeSlab(bgTex, 0x94a3b8, 1.0);
    this.s9Layer2 = makeSlab(subjTex, 0xfacc15, 0.98);
    this.s9Layer3 = makeSlab(svgTex, 0x4285f4, 0.94);

    this.s9Group.add(this.s9Layer1);
    this.s9Group.add(this.s9Layer2);
    this.s9Group.add(this.s9Layer3);
  }

  renderS9(localT, dur) {
    const p = clamp(localT / dur);
    const isVert = this.aspect < 1;
    // Start stacked as 1 image (0..0.10), peel cleanly apart into 3 floating 3D isometric layers (0.10..0.46), hold with gentle orbit
    const split = easeInOutCubic(clamp((p - 0.10) / 0.36));
    const spread = (isVert ? 0.72 : 0.88) * split;

    this.s9Layer1.position.y = -spread;
    this.s9Layer2.position.y = 0 + Math.sin(localT * 2.4) * 0.035 * split;
    this.s9Layer3.position.y = spread + Math.cos(localT * 2.1) * 0.04 * split;

    // Gentle isometric tilt & continuous smooth orbit (never static!)
    const baseTiltX = 0.28 + 0.14 * split;
    const baseRotY = -0.40 + p * 0.44 + Math.sin(localT * 1.1) * 0.05;
    this.s9Group.rotation.set(baseTiltX, baseRotY, -0.07 * split);
    this.s9Group.position.set(isVert ? -0.22 : -0.35, isVert ? 0.04 : -0.04, 0);

    this.renderer.setClearColor(0x000000, 0);
    this.renderer.render(this.s9Scene, this.s9Cam);
    return this.canvas;
  }
}

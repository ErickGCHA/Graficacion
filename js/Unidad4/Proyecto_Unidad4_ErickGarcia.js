let anguloSol = 0;
let velocidad = 0.003;
let nubes = [];
let edificios = [];
let farolas = [];
let estrellasBrillantes = [];

const VIDRIO   = 0;
const METALICO = 1;
const CONCRETO = 2;

function setup() {
  createCanvas(windowWidth, windowHeight, WEBGL);
  generarEdificios();
  generarNubes();
  generarFarolas();
  generarEstrellasBrillantes();
}

function generarEdificios() {
  let paletas = [
    [ [30,100,180], [20,140,160], [40,80,200], [10,160,180], [60,120,220] ],
    [ [160,160,170], [180,150,80], [140,140,150], [200,180,100], [120,130,140] ],
    [ [90,80,75], [110,95,85], [80,90,80], [100,85,70], [120,110,100] ]
  ];
  for (let i = 0; i < 45; i++) {
    let estilo = floor(random(3));
    let paleta = paletas[estilo];
    let col    = random(paleta);
    edificios.push({
      x:      random(-450, 450),
      z:      random(-450, 450),
      w:      random(30, 75),
      h:      random(50, 280),
      d:      random(30, 75),
      r: col[0], g: col[1], b: col[2],
      estilo: estilo,
      shine:  estilo === VIDRIO ? random(80,120) : estilo === METALICO ? random(50,90) : random(5,20),
      techo:  floor(random(3))
    });
  }
}

function generarNubes() {
  for (let i = 0; i < 10; i++) {
    nubes.push({
      x:      random(-600, 600),
      y:      random(-220, -90),
      z:      random(-350, 350),
      vel:    random(0.2, 0.7),
      escala: random(0.7, 1.6)
    });
  }
}

function generarFarolas() {
  for (let i = 0; i < 14; i++) {
    farolas.push({
      x: random(-380, 380),
      z: random(-380, 380)
    });
  }
}

function generarEstrellasBrillantes() {
  randomSeed(99);
  for (let i = 0; i < 7; i++) {
    estrellasBrillantes.push({
      x:   random(-600, 600),
      y:   random(-380, -120),
      z:   random(-500, -150),
      r:   random(200, 255),
      g:   random(200, 255),
      b:   random(220, 255),
      tam: random(2.5, 4.5)
    });
  }
}

function factorNoche() {
  return constrain(map(cos(anguloSol), -0.15, 0.25, 0, 1), 0, 1);
}

function draw() {
  anguloSol += velocidad;
  let t  = factorNoche();
  let td = 1 - t;

  // cielo
  background(lerp(120,4,t), lerp(190,6,t), lerp(240,18,t));

  orbitControl(2, 2, 0.05);

  // ambiente
  ambientLight(lerp(160,15,t), lerp(155,15,t), lerp(180,25,t));

  // posición sol/luna
  let sx = sin(anguloSol) * 520;
  let sy = -cos(anguloSol) * 380;
  let sz = -220;

  // pointLight del sol
  if (td > 0.02) {
    pointLight(255 * td, 230 * td, 160 * td, sx, sy, sz);
  }
  // pointLight de la luna
  if (t > 0.02) {
    pointLight(70 * t, 80 * t, 90 * t, sx, sy, sz);
  }

  // luz relleno
  directionalLight(lerp(80,10,t), lerp(80,10,t), lerp(100,20,t), 0.3, 1, 0.5);

  // farolas
  for (let f of farolas) {
    if (t > 0.4) {
      let i = map(t, 0.4, 1, 0, 200);
      pointLight(i, i * 0.85, i * 0.4, f.x, 40, f.z);
    }
  }

  // estrellas brillantes emiten luz
  if (t > 0.5) {
    for (let s of estrellasBrillantes) {
      let si = map(t, 0.5, 1, 0, 30);
      pointLight(s.r * si/255, s.g * si/255, s.b * si/255, s.x, s.y, s.z);
    }
  }

  // ── SUELO ──────────────────────────────────────────────────────────────────
  push();
    translate(0, 80, 0);
    rotateX(HALF_PI);
    ambientMaterial(lerp(55,18,t), lerp(105,32,t), lerp(55,18,t));
    specularMaterial(lerp(80,30,t), lerp(80,30,t), lerp(80,30,t));
    shininess(5);
    noStroke();
    plane(1100, 1100);
  pop();

  // calles
  push();
    translate(0, 79, 0);
    rotateX(HALF_PI);
    ambientMaterial(lerp(45,15,t), lerp(45,15,t), lerp(45,15,t));
    noStroke();
    push(); scale(1100, 40, 1); plane(1,1); pop();
    push(); scale(40, 1100, 1); plane(1,1); pop();
  pop();

  // ── SOL ────────────────────────────────────────────────────────────────────
  if (td > 0.05) {
    push();
      translate(sx, sy, sz);
      push();
        noStroke();
        ambientMaterial(255, 200, 50);
        sphere(50 * td);
      pop();
      specularMaterial(255, 230, 80);
      emissiveMaterial(255 * td, 200 * td, 0);
      shininess(120);
      noStroke();
      sphere(38 * td);
    pop();
  }

  // ── LUNA ───────────────────────────────────────────────────────────────────
  if (t > 0.05) {
    push();
      translate(sx, sy, sz);
      push();
        noStroke();
        ambientMaterial(180, 190, 220);
        sphere(32 * t);
      pop();
      specularMaterial(200 * t, 200 * t, 220 * t);
      shininess(15);
      noStroke();
      sphere(24 * t);
      // craters
      randomSeed(7);
      for (let i = 0; i < 5; i++) {
        push();
          rotateY(i * TWO_PI / 5 + 0.3);
          rotateX(random(-0.8, 0.8));
          translate(0, 0, 22 * t);
          ambientMaterial(130, 130, 150);
          sphere(random(2, 4) * t);
        pop();
      }
    pop();
  }

  // ── NUBES ──────────────────────────────────────────────────────────────────
  if (td > 0.1) {
    for (let n of nubes) {
      n.x += n.vel;
      if (n.x > 650) n.x = -650;
      push();
        translate(n.x, n.y, n.z);
        scale(n.escala);
        ambientMaterial(255 * td, 255 * td, 255 * td);
        noStroke();
        sphere(35);
        push(); translate(28, 6, 0);   sphere(26); pop();
        push(); translate(-28, 8, 0);  sphere(24); pop();
        push(); translate(10, -12, 5); sphere(20); pop();
      pop();
    }
  }

  // ── ESTRELLAS ──────────────────────────────────────────────────────────────
  if (t > 0.1) {
    randomSeed(42);
    for (let i = 0; i < 180; i++) {
      push();
        translate(random(-750,750), random(-420,-40), random(-600,-120));
        let br = map(t, 0.1, 1, 0, random(180,255));
        ambientMaterial(br, br, br);
        noStroke();
        sphere(random(0.5, 1.8));
      pop();
    }
    for (let s of estrellasBrillantes) {
      push();
        translate(s.x, s.y, s.z);
        let br = map(t, 0.1, 1, 0, 1);
        push();
          ambientMaterial(s.r * br * 0.4, s.g * br * 0.4, s.b * br * 0.4);
          noStroke();
          sphere(s.tam * 2.5);
        pop();
        specularMaterial(s.r * br, s.g * br, s.b * br);
        emissiveMaterial(s.r * br * 0.5, s.g * br * 0.5, s.b * br * 0.5);
        shininess(200);
        noStroke();
        sphere(s.tam);
      pop();
    }
  }

  // ── EDIFICIOS ──────────────────────────────────────────────────────────────
  for (let e of edificios) {
    push();
      translate(e.x, 80 - e.h / 2, e.z);
      aplicarMaterialEdificio(e, t);
      noStroke();
      box(e.w, e.h, e.d);
      dibujarVentanas(e, t);
      dibujarTecho(e, t);
    pop();
  }

  // ── TORRE CENTRAL ──────────────────────────────────────────────────────────
  dibujarTorreCentral(t);

  // ── FAROLAS ────────────────────────────────────────────────────────────────
  for (let f of farolas) {
    push();
      translate(f.x, 50, f.z);
      specularMaterial(100, 100, 110);
      shininess(40);
      noStroke();
      cylinder(2, 65);
      push();
        translate(4, -35, 0);
        rotateZ(-0.3);
        cylinder(1.5, 12);
      pop();
      push();
        translate(7, -40, 0);
        if (t > 0.4) {
          let li = map(t, 0.4, 1, 0, 1);
          specularMaterial(255, 240 * li, 100 * li);
          emissiveMaterial(200 * li, 160 * li, 0);
        } else {
          ambientMaterial(120, 115, 90);
        }
        shininess(80);
        sphere(5);
      pop();
    pop();
  }

  dibujarHUD(t);
}

function aplicarMaterialEdificio(e, t) {
  if (e.estilo === VIDRIO) {
    let ref = map(t, 0, 1, 1, 0.3);
    specularMaterial(e.r * ref, e.g * ref, e.b * ref);
    shininess(e.shine * ref + 20);
  } else if (e.estilo === METALICO) {
    specularMaterial(lerp(e.r, e.r*0.4, t), lerp(e.g, e.g*0.4, t), lerp(e.b, e.b*0.4, t));
    shininess(e.shine);
  } else {
    ambientMaterial(lerp(e.r, e.r*0.25, t), lerp(e.g, e.g*0.25, t), lerp(e.b, e.b*0.25, t));
    shininess(e.shine);
  }
}

function dibujarVentanas(e, t) {
  let filas = floor(e.h / 22);
  let cols  = floor(e.w / 16);
  for (let f = 0; f < filas; f++) {
    for (let c = 0; c < cols; c++) {
      push();
        translate(-e.w/2 + 9 + c*16, -e.h/2 + 14 + f*22, e.d/2 + 0.6);
        if (t > 0.3) {
          let prob = map(t, 0.3, 1, 0, 0.7);
          if (random() < prob) {
            let li = map(t, 0.3, 1, 0, 1);
            specularMaterial(255, 240*li, 140*li);
            emissiveMaterial(180*li, 130*li, 0);
            shininess(60);
          } else {
            ambientMaterial(15, 15, 25);
          }
        } else {
          specularMaterial(lerp(140,180,random()), lerp(180,220,random()), lerp(220,255,random()));
          shininess(100);
        }
        plane(9, 12);
      pop();
    }
  }
}

function dibujarTecho(e, t) {
  if (e.techo === 1) {
    push();
      translate(0, -e.h/2 - 15, 0);
      aplicarMaterialEdificio(e, t);
      noStroke();
      cone(e.w/2, 30);
    pop();
  } else if (e.techo === 2) {
    push();
      translate(0, -e.h/2 - 20, 0);
      specularMaterial(150, 150, 160);
      shininess(60);
      noStroke();
      cylinder(3, 40);
      translate(0, -22, 0);
      if (t > 0.5) {
        emissiveMaterial(255, 50, 50);
      } else {
        ambientMaterial(180, 50, 50);
      }
      sphere(4);
    pop();
  }
}

function dibujarTorreCentral(t) {
  push();
    translate(0, -80, 0);
    specularMaterial(lerp(80,30,t), lerp(100,35,t), lerp(160,60,t));
    shininess(90);
    noStroke();
    box(55, 320, 55);
    push();
      translate(0, -160, 0);
      specularMaterial(lerp(60,25,t), lerp(80,28,t), lerp(140,50,t));
      shininess(70);
      box(40, 80, 40);
    pop();
    push();
      translate(0, -210, 0);
      specularMaterial(140, 140, 150);
      shininess(80);
      noStroke();
      cylinder(2.5, 80);
      push();
        translate(0, -25, 0);
        rotateX(HALF_PI);
        specularMaterial(lerp(200,60,t), lerp(100,40,t), lerp(50,180,t));
        shininess(100);
        torus(18, 5);
      pop();
      push();
        translate(0, -45, 0);
        if (t > 0.4) {
          emissiveMaterial(255, 30, 30);
        } else {
          ambientMaterial(180, 30, 30);
        }
        sphere(4);
      pop();
    pop();
    // ventanas torre
    for (let f = 0; f < 12; f++) {
      for (let lado = 0; lado < 4; lado++) {
        push();
          rotateY(lado * HALF_PI);
          translate(0, -f*25 - 10, 28);
          if (t > 0.3 && random() > 0.35) {
            let li = map(t, 0.3, 1, 0, 1);
            emissiveMaterial(255*li, 220*li, 100*li);
            shininess(80);
          } else {
            specularMaterial(lerp(120,20,t), lerp(160,25,t), lerp(220,50,t));
            shininess(100);
          }
          noStroke();
          plane(18, 14);
        pop();
      }
    }
  pop();
}

function dibujarHUD(t) {
  push();
    translate(-width/2 + 16, -height/2 + 28, 0);
    noStroke();
    fill(0, 0, 0, 120);
    rect(-8, -18, 235, 78, 6);
    fill(255);
    textSize(13);
    let hora = map(cos(anguloSol), -1, 1, 0, 24);
    let h = floor(hora);
    let m = floor((hora - h) * 60);
    text("Hora: " + nf(h,2) + ":" + nf(m,2) + (t > 0.5 ? "  Noche" : "  Dia"), 0, 0);
    text("Flechas arriba/abajo: velocidad", 0, 20);
    text("Mouse: orbitar camara", 0, 40);
    text("vel: " + nf(velocidad * 1000, 1, 2), 0, 60);
  pop();
}

function keyPressed() {
  if (keyCode === UP_ARROW)   velocidad = min(velocidad + 0.001, 0.03);
  if (keyCode === DOWN_ARROW) velocidad = max(velocidad - 0.001, 0.0005);
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}
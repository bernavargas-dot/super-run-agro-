function setup() {
  createCanvas(400, 400);
}

function draw() {
  background(220);
}
// Variáveis de Controle do Jogo
let estadoJogo = "MENU"; // MENU, INTRO, JOGANDO, GAME_OVER
let vidas = 3;
let pontuacao = 0;
let metrosPercorridos = 0;
let velocidadeMundo = 4; // Aumenta gradualmente

// Variáveis do Jogador (Mario)
let jogadorX = 100;
let jogadorY = 300;
let jogadorTam = 40;
let velocidadeY = 0;
let gravidade = 0.6;
let estaNoChao = false;
let chaoY = 360;

// Listas de Objetos Infinitos
let blocos = [];
let inimigos = [];
let nuvens = [];

function setup() {
  createCanvas(800, 400);
  inicializarJogoInfinito();
}

function draw() {
  background(135, 206, 235); // Céu azul

  if (estadoJogo === "MENU") {
    desenharMenu();
  } else if (estadoJogo === "INTRO") {
    desenharIntroducao();
  } else if (estadoJogo === "JOGANDO") {
    executarLoopJogo();
  } else if (estadoJogo === "GAME_OVER") {
    desenharGameOver();
  }
}

// --- CONFIGURAÇÃO INICIAL ---
function inicializarJogoInfinito() {
  vidas = 3;
  pontuacao = 0;
  metrosPercorridos = 0;
  velocidadeMundo = 4;
  jogadorY = 300;
  velocidadeY = 0;
  
  blocos = [];
  inimigos = [];
  nuvens = [];
  
  // Criar primeiros objetos fora da tela
  gerarObjetos(width + 100);
}

// --- MOTOR PRINCIPAL DO JOGO ---
function executarLoopJogo() {
  metrosPercorridos += 0.1;
  velocidadeMundo += 0.001; // Aceleração gradual do jogo

  desenharCenarioDinamic();
  controlarJogador();
  gerenciarBlocos();
  gerenciarInimigos();
  desenharInterface();
  
  // Gerador contínuo baseado na distância percorrida
  if (frameCount % 90 === 0) {
    gerarObjetos(width + random(50, 200));
  }
}

// --- VISUAL DO MARIO ---
function desenharJogador() {
  push();
  translate(jogadorX, jogadorY);
  fill(0, 0, 255); rect(8, 12, 24, 24, 4); // Macacão
  fill(255, 0, 0); rect(8, 8, 24, 6); rect(10, 0, 20, 8, 4); rect(22, 2, 12, 3); // Roupa/Boné
  fill(255, 218, 185); rect(12, 6, 16, 8); // Pele
  fill(0); rect(22, 8, 3, 3); rect(18, 11, 8, 3); // Rosto
  fill(139, 69, 19); rect(6, 36, 12, 6, 2); rect(22, 36, 12, 6, 2); // Sapatos
  pop();
}

// --- GERAÇÃO INFINITA DE ELEMENTOS ---
function gerarObjetos(xInicial) {
  let escolha = random(["BLOCO", "INIMIGO", "AMBOS"]);
  
  if (escolha === "BLOCO" || escolha === "AMBOS") {
    blocos.push({
      x: xInicial,
      y: random([180, 220]),
      w: 40, h: 40, ativo: true,
      tipo: random(["Semente", "Alimento Orgânico"])
    });
  }
  if (escolha === "INIMIGO" || escolha === "AMBOS") {
    inimigos.push({
      x: xInicial + 100,
      y: 330, w: 30, h: 30,
      tipo: random(["Poluição", "Desperdício"])
    });
  }
}

function gerenciarBlocos() {
  for (let i = blocos.length - 1; i >= 0; i--) {
    let b = blocos[i];
    b.x -= velocidadeMundo; // Move para a esquerda

    if (b.ativo) {
      fill(218, 165, 32); rect(b.x, b.y, b.w, b.h, 5);
      fill(255); textSize(20); textAlign(CENTER); text("?", b.x + 20, b.y + 26);
      
      // Cabeçada por baixo estilo Mario
      if (jogadorX + jogadorTam > b.x && jogadorX < b.x + b.w &&
          jogadorY <= b.y + b.h && jogadorY > b.y && velocidadeY < 0) {
        b.ativo = false;
        velocidadeY = 2; // Empurra jogador para baixo
        pontuacao += 50; // Bônus ecológico
      }
    } else {
      fill(105, 105, 105); rect(b.x, b.y, b.w, b.h, 5); // Bloco usado
    }

    if (b.x < -40) blocos.splice(i, 1); // Remove se saiu da tela
  }
}

function gerenciarInimigos() {
  for (let i = inimigos.length - 1; i >= 0; i--) {
    let inig = inimigos[i];
    inig.x -= (velocidadeMundo + 1); // Inimigo corre um pouco mais rápido

    // Design visual baseado no tipo de ameaça
    if (inig.tipo === "Poluição") fill(60, 60, 60); // Fumaça escura
    else fill(165, 42, 42); // Lixo/Desperdício marrom
    
    ellipse(inig.x + 15, inig.y + 15, inig.w, inig.h);

    // Detecção de Dano/Colisão
    if (jogadorX < inig.x + inig.w && jogadorX + jogadorTam > inig.x &&
        jogadorY < inig.y + inig.h && jogadorY + jogadorTam > inig.y) {
      vidas--;
      inimigos.splice(i, 1); // Remove inimigo atingido
      if (vidas <= 0) estadoJogo = "GAME_OVER";
      continue;
    }

    if (inig.x < -30) inimigos.splice(i, 1);
  }
}

// --- MOVIMENTAÇÃO DO JOGADOR ---
function controlarJogador() {
  desenharJogador();

  // Gravidade e Pulo
  jogadorY += velocidadeY;
  velocidadeY += gravidade;

  if (jogadorY >= chaoY - jogadorTam) {
    jogadorY = chaoY - jogadorTam;
    velocidadeY = 0;
    estaNoChao = true;
  }
}

function keyPressed() {
  if (keyCode === ENTER) {
    if (estadoJogo === "MENU") estadoJogo = "INTRO";
    else if (estadoJogo === "GAME_OVER") {
      estadoJogo = "MENU";
      inicializarJogoInfinito();
    }
  } else if (key === ' ' && estadoJogo === "INTRO") {
    estadoJogo = "JOGANDO";
  } else if ((keyCode === UP_ARROW || key === ' ') && estaNoChao && estadoJogo === "JOGANDO") {
    velocidadeY = -12; // Pulo mecânico clássico
    estaNoChao = false;
  }
}

// --- CENÁRIOS E TELAS ---
function desenharCenarioDinamic() {
  // Solo se move de acordo com a velocidade
  fill(34, 139, 34); rect(0, chaoY, width, height - chaoY); // Grama estável
  
  // Elementos estéticos de transição ao fundo (Ciclo Campo-Cidade)
  let estagio = floor(metrosPercorridos / 100) % 2;
  if (estagio === 0) {
    fill(0, 100, 0, 40); rect(0, 300, width, 60); // Montanhas do campo
  } else {
    fill(100, 100, 100, 30); rect(200, 150, 80, 210); rect(500, 200, 60, 160); // Silhueta urbana
  }
}

function desenharInterface() {
  fill(0); textSize(16); textAlign(LEFT);
  text(`❤️ VIDAS: ${vidas}`, 20, 30);
  text(`⭐ ECO-PONTOS: ${pontuacao}`, 150, 30);
  text(`🌱 DISTÂNCIA: ${floor(metrosPercorridos)}m`, 360, 30);
}

function desenharMenu() {
  background(34, 139, 34); textAlign(CENTER);
  fill(255, 215, 0); textSize(36); text("SUPER AGRO RUN: INFINITO", width / 2, 110);
  fill(255); textSize(18); text("Concurso de Programação: SENAR-PR & SEED-PR", width / 2, 160);
  
  fill(255, 0, 0); rect(300, 240, 200, 50, 10);
  fill(255); textSize(20); text("ENTRAR [ENTER]", width / 2, 272);
}

function desenharIntroducao() {
  background(20); textAlign(CENTER); fill(255);
  textSize(22); text("MODO JORNADA INFINITA", width / 2, 70);
  textSize(16);
  text("A corrida pela sustentabilidade não pode parar!", width / 2, 140);
  text("O cenário alterna continuamente entre o Campo e a Cidade.", width / 2, 180);
  text("Pule nos blocos '?' em movimento para garantir a produção verde.", width / 2, 220);
  text("A velocidade aumenta com o tempo. Até onde você consegue ir?", width / 2, 260);
  fill(0, 255, 0); text("Pressione [ESPAÇO] para correr!", width / 2, 330);
}

function desenharGameOver() {
  background(0); textAlign(CENTER);
  fill(255, 0, 0); textSize(42); text("FIM DA JORNADA", width / 2, 150);
  fill(255); textSize(18);
  text(`Você distribuiu alimentos por: ${floor(metrosPercorridos)} metros!`, width / 2, 200);
  text(`Total de Eco-Pontos guardados: ${pontuacao}`, width / 2, 230);
  textSize(14); fill(144, 238, 144);
  text("O equilíbrio ambiental necessita de vigilância constante.", width / 2, 280);
  fill(255); text("Pressione ENTER para retornar", width / 2, 330);
}
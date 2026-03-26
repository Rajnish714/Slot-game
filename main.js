(async () => {
  // =========================================================
  // 🔧 APP SETUP
  // =========================================================
  const app = new PIXI.Application();
  await app.init({
    width: 800,
    height: 650,
    background: "#1a1a1a",
  });
  document.body.appendChild(app.canvas);

  // =========================================================
  // 🎨 ASSETS
  // =========================================================
  const cherry = await PIXI.Assets.load("./assets/cherries.png");
  const lemon = await PIXI.Assets.load("./assets/lemon.png");
  const grapes = await PIXI.Assets.load("./assets/grapes.png");
  const seven = await PIXI.Assets.load("./assets/seven.png");

  const symbols = [cherry, lemon, grapes, seven];

  // =========================================================
  // 🧱 LAYERS (IMPORTANT)
  // =========================================================
  const gameLayer = new PIXI.Container();
  const uiLayer = new PIXI.Container();

  app.stage.addChild(gameLayer);
  app.stage.addChild(uiLayer);

  // =========================================================
  // 🧱 FRAME
  // =========================================================
  const frame = new PIXI.Container();
  gameLayer.addChild(frame);

  const outer = new PIXI.Graphics();
  outer.roundRect(110, 90, 580, 460, 30);
  outer.fill(0x5a3a1a);
  outer.stroke({ width: 12, color: 0xffd700 });
  frame.addChild(outer);

  const inner = new PIXI.Graphics();
  inner.roundRect(140, 120, 520, 400, 20);
  inner.fill(0x111111);
  frame.addChild(inner);

  const slotWidth = 140;
  const slotHeight = 380;
  const gap = 30;
  const startX = 160;
  const startY = 140;

  for (let i = 0; i < 3; i++) {
    const slot = new PIXI.Graphics();
    slot.roundRect(
      startX + i * (slotWidth + gap),
      startY,
      slotWidth,
      slotHeight,
      20
    );
    slot.fill(0xffffff);
    slot.stroke({ width: 5, color: 0xffd700 });
    frame.addChild(slot);
  }

  // =========================================================
  // 🎰 REELS
  // =========================================================
  const reelsContainer = new PIXI.Container();
  gameLayer.addChild(reelsContainer);

  const reels = [
    new PIXI.Container(),
    new PIXI.Container(),
    new PIXI.Container(),
  ];

  reels.forEach((r) => reelsContainer.addChild(r));

  reels[0].x = 180;
  reels[1].x = 180 + (slotWidth + gap);
  reels[2].x = 180 + 2 * (slotWidth + gap);

  reels.forEach((r) => (r.y = 140));

  const symbolSpacing = 120;
  const totalSymbols = 12;
  const totalHeight = totalSymbols * symbolSpacing;

  function buildReel(reel, offset = 0) {
    for (let i = 0; i < totalSymbols; i++) {
      const s = new PIXI.Sprite(symbols[(i + offset) % symbols.length]);
      s.scale.set(0.2);
      s.y = i * symbolSpacing;
      reel.addChild(s);
    }
  }

  buildReel(reels[0], 0);
  buildReel(reels[1], 1);
  buildReel(reels[2], 2);

  // =========================================================
  // 🎭 MASK
  // =========================================================
  const mask = new PIXI.Graphics();
  mask.rect(180, 140, 500, 380);
  mask.fill(0xffffff);
  mask.alpha = 0;

  reelsContainer.addChild(mask);
  reelsContainer.mask = mask;

  // =========================================================
  // 🎮 GAME STATE
  // =========================================================
  let isSpinning = false;
  let reelSpeeds = [0, 0, 0];
  let stopping = [false, false, false];

  // =========================================================
  // 🔄 LOOP SYSTEM
  // =========================================================
  function loopReel(reel) {
    for (let i = 0; i < reel.children.length; i++) {
      const symbol = reel.children[i];
      const globalY = symbol.y + reel.y;

      if (globalY > 500) symbol.y -= totalHeight;
      if (globalY < 140 - symbolSpacing) symbol.y += totalHeight;
    }
  }

  // =========================================================
  // 🎮 UI BUTTON (FIXED PROPERLY)
  // =========================================================
  const button = new PIXI.Container();
  button.x = 300;
  button.y = 540;

  uiLayer.addChild(button);

  

  // bg
  const btnBg = new PIXI.Graphics();
  btnBg.roundRect(50, 20, 100, 80, 50);
  btnBg.fill(0xff3c3c);
  btnBg.stroke({ width: 4, color: 0xffd700 });
  button.addChild(btnBg);


  // text
  const btnText = new PIXI.Text({
    text: "SPIN",
    style: {
      fill: "#ffffff",
      fontSize: 28,
      fontWeight: "bold",
    },
  });

  btnText.anchor.set(0.5);
  btnText.x = 100;
  btnText.y = 60;
  button.addChild(btnText);

  // interactions
  button.eventMode = "static";
  button.cursor = "pointer";

  button.on("pointerover", () => {
    glow.alpha = 0.3;
    button.scale.set(1.05);
  });

  button.on("pointerout", () => {
    glow.alpha = 0.15;
    button.scale.set(1);
  });

  button.on("pointerdown", () => {
    pressEffect();
    startSpin();
  });

  function pressEffect() {
    button.scale.set(0.95);
    setTimeout(() => button.scale.set(1), 100);
  }

  // =========================================================
  // 🎬 SPIN LOGIC
  // =========================================================
  function startSpin() {
    if (isSpinning) return;

    isSpinning = true;
    button.alpha = 0.5;

    reelSpeeds = [25, 25, 25];
    stopping = [false, false, false];

    setTimeout(() => stopReel(0), 1000);
    setTimeout(() => stopReel(1), 1400);
    setTimeout(() => stopReel(2), 1800);
  }

  function stopReel(index) {
    stopping[index] = true;
  }

  // =========================================================
  // 🎯 GAME LOOP (PERFECT ALIGNMENT)
  // =========================================================
  app.ticker.add(() => {
    let allStopped = true;

    for (let i = 0; i < 3; i++) {
      const reel = reels[i];

      if (reelSpeeds[i] > 0) {
        reel.y += reelSpeeds[i];
        loopReel(reel);

        if (stopping[i]) {
          reelSpeeds[i] *= 0.90;

          if (reelSpeeds[i] < 0.8) {
            reelSpeeds[i] = 0;

            // perfect snap
            const remainder = reel.y % symbolSpacing;
            reel.y -= remainder;

            if (remainder > symbolSpacing / 2) {
              reel.y += symbolSpacing;
            }

            // bounce
            let bounce = 3;
            const bounceAnim = () => {
              reel.y += bounce;
              bounce *= -0.5;

              if (Math.abs(bounce) < 0.5) {
                app.ticker.remove(bounceAnim);
              }
            };
            app.ticker.add(bounceAnim);
          }
        }
      }

      if (reelSpeeds[i] !== 0) {
        allStopped = false;
      }
    }

    if (allStopped && isSpinning) {
      isSpinning = false;
      button.alpha = 1;
      console.log("🎉 PERFECT STOP");
    }
  });
})();
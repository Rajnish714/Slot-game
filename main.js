(async () => {
  const app = new PIXI.Application();
  globalThis.__PIXI_APP__ = app;

  await app.init({
    width: 800,
    height: 600,
    background: "#7a7a7aff",
  });

  document.body.appendChild(app.canvas);

  // 🎨 Load Assets
  const cherry = await PIXI.Assets.load("/assets/cherries.png");
  const lemon = await PIXI.Assets.load("/assets/lemon.png");
  const grapes = await PIXI.Assets.load("/assets/grapes.png");
  const seven = await PIXI.Assets.load("/assets/seven.png");

  // 🎰 Frame Container
  const frame = new PIXI.Container();
  app.stage.addChild(frame);

  // 🟨 Outer Border (bigger)
  const border = new PIXI.Graphics();
  border.roundRect(130, 120, 540, 420, 20);
  border.fill(0x1a1a1a);
  border.stroke({width: 8, color: 0xffd700});
  frame.addChild(border);

  // ✨ Inner Glow
  const innerGlow = new PIXI.Graphics();
  innerGlow.roundRect(140, 130, 520, 400, 15);
  innerGlow.stroke({width: 3, color: 0xffff00, alpha: 0.5});
  frame.addChild(innerGlow);

  // 🔴 Top Lights
  for (let i = 0; i < 10; i++) {
    const light = new PIXI.Graphics();
    light.circle(0, 0, 6);
    light.fill(0xff0000);

    light.x = 150 + i * 50;
    light.y = 125;

    frame.addChild(light);
  }

  // 🏷️ Title
  const title = new PIXI.Text({
    text: "LUCKY SPIN",
    style: {
      fill: "#ffd700",
      fontSize: 36,
      fontWeight: "bold",
    },
  });

  title.x = 280;
  title.y = 60;
  app.stage.addChild(title);

  // 🎰 Reels
  const reel1 = new PIXI.Container();
  const reel2 = new PIXI.Container();
  const reel3 = new PIXI.Container();

  app.stage.addChild(reel1, reel2, reel3);

  // Position reels (aligned with mask)
  reel1.x = 220;
  reel2.x = 350;
  reel3.x = 480;

  reel1.y = 160;
  reel2.y = 160;
  reel3.y = 160;

  const symbolSpacing = 120;

  // 🎨 Reel 1
  const r1a = new PIXI.Sprite(cherry);
  const r1b = new PIXI.Sprite(lemon);
  const r1c = new PIXI.Sprite(grapes);

  [r1a, r1b, r1c].forEach((s, i) => {
    s.scale.set(0.2);
    s.y = i * symbolSpacing;
    reel1.addChild(s);
  });

  // 🎨 Reel 2
  const r2a = new PIXI.Sprite(seven);
  const r2b = new PIXI.Sprite(grapes);
  const r2c = new PIXI.Sprite(cherry);

  [r2a, r2b, r2c].forEach((s, i) => {
    s.scale.set(0.2);
    s.y = i * symbolSpacing;
    reel2.addChild(s);
  });

  // 🎨 Reel 3
  const r3a = new PIXI.Sprite(grapes);
  const r3b = new PIXI.Sprite(seven);
  const r3c = new PIXI.Sprite(cherry);

  [r3a, r3b, r3c].forEach((s, i) => {
    s.scale.set(0.2);
    s.y = i * symbolSpacing;
    reel3.addChild(s);
  });

  // 🎭 Mask (fits exactly 3 rows)
  const mask = new PIXI.Graphics();
  mask.rect(160, 140, 500, 360); // 120 * 3 = 360
  mask.fill(0xffffff);

  app.stage.addChild(mask);

  reel1.mask = mask;
  reel2.mask = mask;
  reel3.mask = mask;
})();

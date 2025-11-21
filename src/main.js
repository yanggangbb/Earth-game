import {
  Engine,
  Render,
  Runner,
  World,
  Bodies,
  Body,
  Events,
  Composite,
} from "matter-js";

import { PLANETS } from "./planets";

const engine = Engine.create();
const world = engine.world;

engine.gravity.scale = 0;

const render = Render.create({
  element: document.body,
  engine: engine,
  options: {
    width: 1000,
    height: 600,
    wireframes: false,
  },
});

Render.run(render);
Runner.run(engine);

const centerGravity = Bodies.circle(700, 300, 30, {
  isStatic: true,
  render: {
    fillStyle: "transparent",
    strokeStyle: "white",
    lineWidth: 3,
  },
});

World.add(world, [centerGravity]);

let shootingPlanet;
let isDragging = false;
let isShooting = false;

const createPlanet = () => {
  const index = Math.floor(Math.random() * 2);
  const planet = PLANETS[index];

  shootingPlanet = Bodies.circle(200, 300, planet.radius, {
    index: index,
    isStatic: true,
    render: {
      sprite: { texture: `./${planet.name}.png` },
    },
  });

  World.add(world, shootingPlanet);
};

window.addEventListener("mousedown", (e) => {
  const mousePosition = {
    x: e.clientX,
    y: e.clientY,
  };

  const distanceToPlanet = Math.sqrt(
    (mousePosition.x - shootingPlanet.position.x) ** 2 +
      (mousePosition.y - shootingPlanet.position.y) ** 2
  );

  if (distanceToPlanet < shootingPlanet.circleRadius) {
    isDragging = true;
    console.log("click");
  }
});

window.addEventListener("mousemove", (e) => {
  if (isDragging) {
    const newPosition = { x: e.clientX, y: e.clientY };
    Body.setPosition(shootingPlanet, {
      x: newPosition.x,
      y: newPosition.y,
    });
  }
});

window.addEventListener("mouseup", (e) => {
  if (isDragging) {
    isShooting = true;
  } else {
    return;
  }

  const releasePosition = {
    x: e.clientX,
    y: e.clientY,
  };

  const forceDirection = {
    x: 200 - releasePosition.x,
    y: 300 - releasePosition.y,
  };

  Body.setStatic(shootingPlanet, false);

  Body.applyForce(shootingPlanet, shootingPlanet.position, {
    x: forceDirection.x * 0.0005,
    y: forceDirection.y * 0.0005,
  });

  isDragging = false;
  isShooting = false;

  setTimeout(() => {
    createPlanet();
  }, 1000);
});

Events.on(engine, "beforeUpdate", (e) => {
  const bodies = Composite.allBodies(world);

  bodies.forEach((body) => {
    const dx = centerGravity.position.x - body.position.x;
    const dy = centerGravity.position.y - body.position.y;

    const distanceSquared = dx * dx + dy * dy;
    const forceMagniude = (0.3 * body.mass) / distanceSquared;

    Body.applyForce(body, body.position, {
      x: forceMagniude * dx,
      y: forceMagniude * dy,
    });
  });
});

Events.on(engine, "collisionStart", (e) => {
  e.pairs.forEach((collision) => {
    if (collision.bodyA.index === collision.bodyB.index) {
      const index = collision.bodyA.index;

      if (index === PLANETS.length - 1) {
        return;
      }

      World.remove(world, [collision.bodyA, collision.bodyB]);

      const newPlanet = PLANETS[index + 1];

      const newBody = Bodies.circle(
        collision.collision.supports[0].x,
        collision.collision.supports[0].y,
        newPlanet.radius,
        {
          index: index + 1,
          render: {
            sprite: { texture: `./${newPlanet.name}.png` },
          },
        }
      );

      World.add(world, newBody);
    }
  });
});

createPlanet();

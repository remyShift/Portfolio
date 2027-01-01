'use client';

import { useCallback, useEffect, useLayoutEffect, useMemo, useState } from 'react';
import { type RootState, useFrame, useThree } from '@react-three/fiber';
import { Mesh, SphereGeometry } from 'three';
import { type Drop, dropsOn } from '../drops';
import { createGive } from '../give';
import type { Look } from '../looks';
import type { Ball, Visit } from '../visit';
import { createDrops } from './dropMesh';
import { createTube } from './tube';
import { useFinger } from './useFinger';
import { createVinyl } from './vinyl';
import { scrolledOnWall } from './wall';

// Why: the first image after a rest counts all the time spent without drawing.
const LONGEST_FRAME = 1 / 20;

/** The line full of air, which draws what the visit asks for. */
export default function InflatedLine({ visit, look }: { visit: Visit; look: Look }) {
  const invalidate = useThree((state) => state.invalidate);
  const { tube, ball, drops, vinyl } = useTube();
  useEffect(() => visit.onChange(invalidate), [visit, invalidate]);

  const [give] = useState(createGive);
  useFinger(
    useCallback(
      (finger) => {
        give.touch(visit.prefersLessMotion() ? null : finger);
        if (give.isMoving()) invalidate();
      },
      [give, visit, invalidate],
    ),
  );
  useLayoutEffect(() => {
    vinyl.take(look);
    invalidate();
  }, [vinyl, look, invalidate]);

  useFrame((state, elapsed) => {
    const { viewport } = state;
    vinyl.scrollTo(scrolledOnWall(state));
    const step = Math.min(elapsed, LONGEST_FRAME);
    visit.advance(step);
    const line = visit.line(viewport);
    give.advance(line, step);
    tube.follow(give.bend(line));
    placeBall(ball, visit.ball(viewport));
    drops.follow(dropsAround(state, visit));
    if (visit.isMoving() || give.isMoving()) invalidate();
  });

  return (
    <>
      <primitive object={tube.skin} />
      <primitive object={tube.balls} />
      <primitive object={ball} />
      <primitive object={drops.mesh} />
    </>
  );
}

function dropsAround({ viewport, size }: RootState, visit: Visit): Drop[] {
  return dropsOn(viewport, window.scrollY / size.height, { prefersLessMotion: visit.prefersLessMotion() });
}

/** Of no size at all when the line is far from the stairs. */
function placeBall(mesh: Mesh, ball: Ball = NOWHERE) {
  mesh.position.set(ball.x, ball.y, 0);
  mesh.scale.setScalar(ball.radius);
}

const NOWHERE = { x: 0, y: 0, radius: 0 };

function useTube() {
  const drawn = useMemo(() => inflateWithVinyl(), []);
  useEffect(
    () => () => {
      drawn.tube.dispose();
      drawn.ball.geometry.dispose();
      drawn.drops.dispose();
      drawn.vinyl.dispose();
    },
    [drawn],
  );
  return drawn;
}

function inflateWithVinyl() {
  const [tube, ball, drops, vinyl] = [createTube(), createBall(), createDrops(), createVinyl()];
  vinyl.cover(tube.skin, tube.fronts.skin);
  vinyl.cover(tube.balls, tube.fronts.balls);
  vinyl.cover(ball, new Mesh(ball.geometry));
  vinyl.cover(drops.mesh, drops.front);
  return { tube, ball, drops, vinyl };
}

const SIDES = 40;

/** The one that climbs the stairs of the career. */
function createBall(): Mesh {
  const ball = new Mesh(new SphereGeometry(1, SIDES, SIDES));
  ball.name = 'ball';
  ball.castShadow = true;
  return ball;
}

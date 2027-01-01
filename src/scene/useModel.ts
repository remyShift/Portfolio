'use client';

import { useEffect, useState } from 'react';
import type { Object3D } from 'three';
import { modelAddress } from '@/lib/modelAddress';
import { freeObject } from './freeObject';
import { createModelLoader } from './modelLoader';

/** Loads a model, and frees it when the scene goes away: React Three Fiber does not free what it did not create. */
export function useModel(url: string, onFailure: (reason: unknown) => void): Object3D | null {
  const [model, setModel] = useState<Object3D | null>(null);

  useEffect(() => {
    let isDiscarded = false;
    let loadedModel: Object3D | null = null;

    createModelLoader()
      .loadAsync(modelAddress(url))
      .then(({ scene }) => {
        if (isDiscarded) {
          freeObject(scene);
          return;
        }
        loadedModel = scene;
        setModel(scene);
      }, onFailure);

    return () => {
      isDiscarded = true;
      setModel(null);
      if (loadedModel) freeObject(loadedModel);
    };
  }, [url, onFailure]);

  return model;
}

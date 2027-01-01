import type { Dispatch } from 'react';
import type { Tasks } from '../core/tasks';
import type { Action } from '../state/app';

export interface ViewProps {
  tasks: Tasks;
  dispatch: Dispatch<Action>;
}

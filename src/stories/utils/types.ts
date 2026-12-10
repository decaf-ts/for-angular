import { type Meta } from '@storybook/angular-vite';
export type StoryShell = 'component' | 'page' | 'none';

export type MetaLike<T> = Meta<NoInfer<T>>;

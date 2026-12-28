import { describe, expect, it } from 'vitest';
import {
  childFolder,
  folderName,
  folderRoot,
  folderSeparator,
  folderSteps,
  isInsideFolder,
  isRootFolder,
  normalizeFolderPath,
  parentFolder,
} from './paths';

describe('folder paths', () => {
  it('knows the root of each kind of path', () => {
    expect(folderRoot('/home/ana')).toBe('/');
    expect(folderRoot('C:\\Users\\Ana')).toBe('C:\\');
    expect(folderRoot('C:')).toBe('C:\\');
    expect(folderRoot('D:/work')).toBe('D:\\');
    expect(folderRoot('\\\\server\\share\\docs')).toBe('\\\\server\\share\\');
    expect(folderRoot('\\\\server/share/docs')).toBe('\\\\server\\share\\');
    expect(folderRoot('docs/ai')).toBe('');
    expect(folderRoot('')).toBe('');
  });

  it('knows the separator of each kind of path', () => {
    expect(folderSeparator('/home/ana')).toBe('/');
    expect(folderSeparator('C:\\Users')).toBe('\\');
    expect(folderSeparator('\\\\server\\share')).toBe('\\');
    expect(folderSeparator('docs/ai')).toBe('/');
  });

  it('normalizes Linux, Windows and UNC paths', () => {
    expect(normalizeFolderPath('/home//ana/')).toBe('/home/ana');
    expect(normalizeFolderPath('/')).toBe('/');
    expect(normalizeFolderPath('C:/Users//Ana/')).toBe('C:\\Users\\Ana');
    expect(normalizeFolderPath('C:')).toBe('C:\\');
    expect(normalizeFolderPath('\\\\server/share//docs/')).toBe('\\\\server\\share\\docs');
    expect(normalizeFolderPath('')).toBe('');
    expect(normalizeFolderPath('docs//ai/')).toBe('docs/ai');
  });

  it('goes up to the root and stops there', () => {
    expect(parentFolder('/home/ana/')).toBe('/home');
    expect(parentFolder('/home')).toBe('/');
    expect(parentFolder('C:\\Users\\Ana')).toBe('C:\\Users');
    expect(parentFolder('C:\\Users')).toBe('C:\\');
    expect(parentFolder('\\\\server\\share\\docs')).toBe('\\\\server\\share\\');
    for (const root of ['/', 'C:\\', 'C:', '\\\\server\\share', '\\\\server\\share\\', '']) {
      expect(isRootFolder(root), root).toBe(true);
      expect(parentFolder(root), root).toBeNull();
    }
    expect(parentFolder('docs/ai')).toBeNull();
    expect(isRootFolder('/home')).toBe(false);
    expect(isRootFolder('C:\\Users')).toBe(false);
  });

  it('goes into a folder with the separator of the path', () => {
    expect(childFolder('/', 'home')).toBe('/home');
    expect(childFolder('/home/', 'ana')).toBe('/home/ana');
    expect(childFolder('/home', 'a\\b')).toBe('/home/a\\b');
    expect(childFolder('C:\\', 'Users')).toBe('C:\\Users');
    expect(childFolder('C:\\Users', 'Ana')).toBe('C:\\Users\\Ana');
    expect(childFolder('\\\\server\\share', 'docs')).toBe('\\\\server\\share\\docs');
    expect(childFolder('', 'docs')).toBe('docs');
  });

  it('names a folder by its last segment or by its root', () => {
    expect(folderName('/home/ana')).toBe('ana');
    expect(folderName('/home/ana/')).toBe('ana');
    expect(folderName('/')).toBe('/');
    expect(folderName('C:\\Users\\Ana')).toBe('Ana');
    expect(folderName('C:\\')).toBe('C:\\');
    expect(folderName('\\\\server\\share\\docs')).toBe('docs');
    expect(folderName('\\\\server\\share\\')).toBe('\\\\server\\share\\');
    expect(folderName('docs/ai')).toBe('ai');
    expect(folderName('')).toBe('');
  });

  it('gives the steps to a folder from the root, in both path styles', () => {
    expect(folderSteps('/home/ana/loja')).toEqual([
      { label: '/', path: '/' },
      { label: 'home', path: '/home' },
      { label: 'ana', path: '/home/ana' },
      { label: 'loja', path: '/home/ana/loja' },
    ]);
    expect(folderSteps('C:\\Users\\Ana Maria\\loja')).toEqual([
      { label: 'C:\\', path: 'C:\\' },
      { label: 'Users', path: 'C:\\Users' },
      { label: 'Ana Maria', path: 'C:\\Users\\Ana Maria' },
      { label: 'loja', path: 'C:\\Users\\Ana Maria\\loja' },
    ]);
    expect(folderSteps('\\\\server\\share\\docs')).toEqual([
      { label: '\\\\server\\share\\', path: '\\\\server\\share\\' },
      { label: 'docs', path: '\\\\server\\share\\docs' },
    ]);
    expect(folderSteps('/')).toEqual([{ label: '/', path: '/' }]);
    expect(folderSteps('C:\\')).toEqual([{ label: 'C:\\', path: 'C:\\' }]);
    expect(folderSteps('docs/ai')).toEqual([
      { label: 'docs', path: 'docs' },
      { label: 'ai', path: 'docs/ai' },
    ]);
    expect(folderSteps('')).toEqual([]);
  });

  it('tells whether a folder lives inside another, in both path styles', () => {
    expect(isInsideFolder('/home/ana/loja', '/home/ana')).toBe(true);
    expect(isInsideFolder('/home/ana', '/home/ana/')).toBe(true);
    expect(isInsideFolder('/home/ana', '/home/ana/loja')).toBe(false);
    expect(isInsideFolder('/home/anabela', '/home/ana')).toBe(false);
    expect(isInsideFolder('/home/ana', '/')).toBe(true);
    expect(isInsideFolder('C:\\Users\\Ana', 'c:/users/ana')).toBe(true);
    expect(isInsideFolder('C:\\Users\\Ana\\Loja', 'C:\\Users\\Ana')).toBe(true);
    expect(isInsideFolder('C:\\Users\\Ana2', 'C:\\Users\\Ana')).toBe(false);
    expect(isInsideFolder('\\\\server\\share\\docs', '\\\\server\\share')).toBe(true);
    expect(isInsideFolder('/home/ana', '')).toBe(false);
    expect(isInsideFolder('', '/home')).toBe(false);
  });
});

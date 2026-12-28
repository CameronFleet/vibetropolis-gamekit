// three.js for tools that work without a page: the installed one, or else the copy that comes with the example game.
export const THREE = await import('three').catch(() => import('../example/coinfield/three.module.js'));

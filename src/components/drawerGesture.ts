// 抽屉手势：向右拖动关闭（直接操作 1:1 跟手、速度投影决定去留、边界橡皮筋）
// 参考 Apple "Designing Fluid Interfaces" 的交互原则

const DECELERATION = 0.998;

/** 动量投影：按释放速度（px/s）推算静止位置 */
function project(velocity: number): number {
  return ((velocity / 1000) * DECELERATION) / (1 - DECELERATION);
}

/** 橡皮筋：越过边界越拖不动 */
function rubberband(overshoot: number, dimension: number, constant = 0.55): number {
  return (overshoot * dimension * constant) / (dimension + constant * Math.abs(overshoot));
}

/**
 * 给抽屉头部绑定拖动关闭手势。
 * @param drawer 抽屉元素（打开态为 .open）
 * @param handle 可拖动区域
 * @param onClose 判定关闭后的回调
 */
export function bindDrawerGesture(drawer: HTMLElement, handle: HTMLElement, onClose: () => void): void {
  let startX = 0;
  let width = 1;
  let dragging = false;
  let samples: Array<{ x: number; t: number }> = [];

  const offsetFor = (dx: number): number => (dx < 0 ? rubberband(dx, width) : dx);

  handle.addEventListener('pointerdown', (event) => {
    if (!drawer.classList.contains('open') || (event.target as HTMLElement).closest('button')) {
      return;
    }
    dragging = true;
    startX = event.clientX;
    width = drawer.getBoundingClientRect().width;
    samples = [{ x: event.clientX, t: event.timeStamp }];
    handle.setPointerCapture(event.pointerId);
    drawer.classList.add('dragging');
  });

  handle.addEventListener('pointermove', (event) => {
    if (!dragging) {
      return;
    }
    samples.push({ x: event.clientX, t: event.timeStamp });
    if (samples.length > 6) {
      samples.shift();
    }
    drawer.style.transform = `translateX(${offsetFor(event.clientX - startX)}px)`;
  });

  const finish = (event: PointerEvent): void => {
    if (!dragging) {
      return;
    }
    dragging = false;
    drawer.classList.remove('dragging');
    const first = samples[0];
    const last = samples[samples.length - 1];
    const dt = Math.max(last.t - first.t, 1);
    const velocity = ((last.x - first.x) / dt) * 1000; // px/s
    const dx = event.clientX - startX;
    const projected = dx + project(velocity);
    drawer.style.transform = '';
    if (projected > width / 2) {
      onClose();
    }
  };
  handle.addEventListener('pointerup', finish);
  handle.addEventListener('pointercancel', finish);
}

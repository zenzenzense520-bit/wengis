import Overlay from 'ol/Overlay';
import type { SpotProperties } from '../types/spot';
import { CATEGORY_COLORS } from '../config/layers';

// 景区信息弹窗（OpenLayers Overlay）

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    };
    return entities[character] ?? character;
  });
}

/** 弹窗句柄 */
export interface PopupHandle {
  overlay: Overlay;
  /** 在指定地图坐标处展示景区信息 */
  show: (properties: SpotProperties, coordinate: number[]) => void;
  hide: () => void;
}

function renderContent(properties: SpotProperties): string {
  const color = CATEGORY_COLORS[properties.category] ?? '#333333';
  const category = escapeHtml(properties.category);
  const dynasty = escapeHtml(properties.dynasty);
  const tags: string[] = [
    `<span class="tag" style="background:${color}">${category}</span>`,
    `<span class="tag">${dynasty}</span>`,
  ];
  if (properties.worldHeritage) {
    tags.push('<span class="tag tag-heritage">世界遗产</span>');
  }
  if (properties.majorSite) {
    tags.push('<span class="tag tag-site">全国重点文保</span>');
  }
  const note = properties.note
    ? `<div class="popup-note"><span class="popup-note-label">景区说明</span><p>${escapeHtml(properties.note)}</p></div>`
    : '';
  return `
    <h2 class="popup-title">${escapeHtml(properties.name)}</h2>
    <div class="popup-tags">${tags.join('')}</div>
    <dl class="popup-facts">
      <div class="popup-fact"><dt>所在地区</dt><dd>${escapeHtml(properties.province)} · ${escapeHtml(properties.city)}</dd></div>
      <div class="popup-fact"><dt>5A 评定</dt><dd>${properties.ratingYear} 年</dd></div>
    </dl>
    ${note}
  `;
}

/** 创建弹窗并绑定到地图容器 */
export function createPopup(popupElement: HTMLElement): PopupHandle {
  const contentElement = popupElement.querySelector('#popup-content') as HTMLElement | null;
  if (!contentElement) {
    throw new Error('弹窗 DOM 结构缺失：#popup-content 未找到');
  }

  const overlay = new Overlay({
    element: popupElement,
    autoPan: { animation: { duration: 200 } },
    positioning: 'bottom-center',
    stopEvent: true,
    offset: [0, -12],
  });

  const show = (properties: SpotProperties, coordinate: number[]): void => {
    contentElement.innerHTML = renderContent(properties);
    popupElement.classList.remove('hidden');
    overlay.setPosition(coordinate);
  };

  const hide = (): void => {
    popupElement.classList.add('hidden');
    overlay.setPosition(undefined);
  };

  return { overlay, show, hide };
}

import { findHistoricalPlaceMentions, type HistoricalPlaceCandidate } from '../data/historicalPlaces';
import { filterStore } from '../state/filterStore';
import type { MapViewer } from '../map/MapViewer';

const SAMPLE_TEXT = '故人西辞黄鹤楼，烟花三月下扬州。';

function makeElement<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className: string,
  text?: string,
): HTMLElementTagNameMap[K] {
  const element = document.createElement(tag);
  element.className = className;
  if (text) {
    element.textContent = text;
  }
  return element;
}

/** 把可解释的地名词表匹配结果连接到地图候选点与现有筛选器。 */
export function bindPlaceResolver(root: HTMLElement, viewer: MapViewer): void {
  const form = root.querySelector<HTMLFormElement>('#place-resolver-form');
  const input = root.querySelector<HTMLTextAreaElement>('#place-resolver-text');
  const sampleButton = root.querySelector<HTMLButtonElement>('#place-resolver-sample');
  const result = root.querySelector<HTMLElement>('#place-resolver-results');
  const status = root.querySelector<HTMLElement>('#place-resolver-status');
  if (!form || !input || !sampleButton || !result || !status) {
    throw new Error('古今地名检索组件结构不完整');
  }

  const render = (): void => {
    const mentions = findHistoricalPlaceMentions(input.value.trim());
    result.replaceChildren();

    if (mentions.length === 0) {
      viewer.showLiteraryPlaces([]);
      status.textContent = input.value.trim()
        ? '暂未匹配到词表中的地名。可尝试补充上下文，或检查文献地名词表。'
        : '输入诗文或史料片段，识别可解释的地名候选。';
      result.append(
        makeElement('p', 'place-empty', input.value.trim() ? '当前词表没有命中，请勿将未识别视为地理实体不存在。' : '例如：故人西辞黄鹤楼，烟花三月下扬州。'),
      );
      return;
    }

    const grouped = new Map<string, (typeof mentions)[number]>();
    mentions.forEach((mention) => {
      const current = grouped.get(mention.term);
      if (current) {
        current.occurrences += 1;
      } else {
        grouped.set(mention.term, { ...mention });
      }
    });

    const uniqueCandidates = new Map<string, HistoricalPlaceCandidate>();
    mentions.forEach((mention) => {
      mention.candidates.forEach((candidate) => uniqueCandidates.set(candidate.id, candidate));
    });
    viewer.showLiteraryPlaces(
      [...uniqueCandidates.values()],
      mentions.map((mention) => mention.candidates.length === 1 ? mention.candidates[0] : null),
    );
    status.textContent = `识别到 ${grouped.size} 个地名词项，共 ${mentions.length} 处命中。`;

    grouped.forEach((mention) => {
      const card = makeElement('article', 'place-result-card');
      const heading = makeElement('div', 'place-result-heading');
      heading.append(
        makeElement('strong', 'place-result-term', mention.term),
        makeElement('span', 'place-occurrences', `出现 ${mention.occurrences} 次`),
      );
      card.append(heading);

      mention.candidates.forEach((candidate) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'place-candidate';
        button.setAttribute('aria-label', `查看${candidate.modernProvince}${candidate.modernCity}候选位置`);
        button.append(
          makeElement('span', 'place-candidate-name', `${candidate.modernCity} · ${candidate.modernProvince}`),
          makeElement('span', 'place-candidate-period', candidate.period),
          makeElement(
            'span',
            candidate.confidence === 'high' ? 'place-confidence' : 'place-confidence contextual',
            candidate.confidence === 'high' ? '常见对应' : '需结合语境',
          ),
        );
        button.addEventListener('click', () => selectCandidate(candidate, viewer));
        card.appendChild(button);
      });

      if (mention.ambiguityNote) {
        card.appendChild(makeElement('p', 'place-caveat', mention.ambiguityNote));
      }
      mention.candidates.forEach((candidate) => {
        card.appendChild(makeElement('p', 'place-caveat', candidate.note));
      });
      result.appendChild(card);
    });

  };

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    render();
  });
  sampleButton.addEventListener('click', () => {
    input.value = SAMPLE_TEXT;
    render();
  });
}

function selectCandidate(candidate: HistoricalPlaceCandidate, viewer: MapViewer): void {
  filterStore.setProvinces(new Set([candidate.modernProvince]));
  if (candidate.dynastyGroup) {
    filterStore.setCumulative(false);
    filterStore.setDynasty(candidate.dynastyGroup);
  } else {
    filterStore.setDynasty('all');
    filterStore.setCumulative(true);
  }
  viewer.focusLiteraryPlace(candidate);
}

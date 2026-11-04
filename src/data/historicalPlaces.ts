import type { DynastyGroup } from '../types/spot';

export interface HistoricalPlaceCandidate {
  id: string;
  modernCity: string;
  modernProvince: string;
  coordinates: [number, number];
  period: string;
  dynastyGroup?: DynastyGroup;
  confidence: 'high' | 'contextual';
  note: string;
}

export interface HistoricalPlaceAlias {
  term: string;
  candidates: HistoricalPlaceCandidate[];
  ambiguityNote?: string;
}

export interface HistoricalPlaceMention extends HistoricalPlaceAlias {
  start: number;
  occurrences: number;
}

const city = (
  id: string,
  modernCity: string,
  modernProvince: string,
  coordinates: [number, number],
  period: string,
  confidence: HistoricalPlaceCandidate['confidence'],
  note: string,
  dynastyGroup?: DynastyGroup,
): HistoricalPlaceCandidate => ({
  id,
  modernCity,
  modernProvince,
  coordinates,
  period,
  confidence,
  note,
  ...(dynastyGroup ? { dynastyGroup } : {}),
});

/** 人工整理的演示词表；歧义须结合上下文，正式研究需追加出处与时段地理边界。 */
export const HISTORICAL_PLACE_ALIASES: HistoricalPlaceAlias[] = [
  {
    term: '西京',
    candidates: [
      city(
        'xijing-xian',
        '西安市',
        '陕西省',
        [108.94, 34.26],
        '部分朝代与文献中的西京称谓',
        'contextual',
        '需结合作者年代、对举都城及上下文判定，此处只提供候选位置。',
      ),
      city(
        'xijing-luoyang',
        '洛阳市',
        '河南省',
        [112.454, 34.619],
        '北宋（西京河南府）',
        'high',
        '北宋西京河南府与东京开封相对；其他时代仍需重新核对。',
        '宋',
      ),
    ],
    ambiguityNote: '“西京”是随时代与政权变化的都城称谓，不应脱离上下文直接等同于单一现代城市。',
  },
  {
    term: '长安',
    candidates: [
      city(
        'changan-xian',
        '西安市',
        '陕西省',
        [108.94, 34.26],
        '西周至唐等多时期',
        'contextual',
        '古代城址范围历代有别；坐标仅用于现代城市级探索。',
      ),
    ],
    ambiguityNote: '此处以现代西安市作城市级候选，不代表各朝都城或城垣边界完全重合。',
  },
  {
    term: '镐京',
    candidates: [
      city(
        'haojing-xian',
        '西安市（长安区一带）',
        '陕西省',
        [108.88, 34.18],
        '西周',
        'high',
        '定位为沣镐遗址所在的现代区域级近似坐标。',
        '先秦',
      ),
    ],
  },
  {
    term: '咸阳',
    candidates: [
      city(
        'xianyang-shaanxi',
        '咸阳市',
        '陕西省',
        [108.708, 34.329],
        '秦',
        'high',
        '以现代咸阳市中心作城市级候选，秦都遗址范围另需专门边界数据。',
        '秦',
      ),
    ],
  },
  {
    term: '建康',
    candidates: [
      city(
        'jiankang-nanjing',
        '南京市',
        '江苏省',
        [118.796, 32.06],
        '六朝',
        'high',
        '城市级近似定位，具体遗址需结合文献和考古地理。',
        '魏晋南北朝',
      ),
    ],
  },
  {
    term: '建业',
    candidates: [
      city(
        'jianye-nanjing',
        '南京市',
        '江苏省',
        [118.796, 32.06],
        '三国（东吴）',
        'high',
        '城市级近似定位，城址边界随时代变化。',
        '魏晋南北朝',
      ),
    ],
  },
  {
    term: '金陵',
    candidates: [
      city(
        'jinling-nanjing',
        '南京市',
        '江苏省',
        [118.796, 32.06],
        '六朝、明等多时期文学与历史语境',
        'contextual',
        '既可指城市，也常作文学性称谓；不据此单独判定具体年代。',
      ),
    ],
    ambiguityNote: '“金陵”在文学作品中可能是实指、代称或意象，需结合篇章语境复核。',
  },
  {
    term: '汴京',
    candidates: [
      city(
        'bianjing-kaifeng',
        '开封市',
        '河南省',
        [114.307, 34.798],
        '北宋',
        'high',
        '以现代开封市中心作城市级候选。',
        '宋',
      ),
    ],
  },
  {
    term: '汴梁',
    candidates: [
      city(
        'bianliang-kaifeng',
        '开封市',
        '河南省',
        [114.307, 34.798],
        '宋、金、元等文献语境',
        'contextual',
        '称谓的使用时段和范围应以具体文本校勘。',
      ),
    ],
  },
  {
    term: '临安',
    candidates: [
      city(
        'linan-hangzhou',
        '杭州市',
        '浙江省',
        [120.155, 30.274],
        '南宋',
        'high',
        '以现代杭州市中心作城市级候选。',
        '宋',
      ),
    ],
  },
  {
    term: '大都',
    candidates: [
      city(
        'dadu-beijing',
        '北京市',
        '北京市',
        [116.407, 39.904],
        '元',
        'high',
        '元大都城址与现代北京市中心并非同一边界，坐标仅作城市级浏览。',
        '元',
      ),
    ],
  },
  {
    term: '燕京',
    candidates: [
      city(
        'yanjing-beijing',
        '北京市',
        '北京市',
        [116.407, 39.904],
        '辽、金等多时期',
        'contextual',
        '称谓所指和城址范围随时代变化，需据文本年代复核。',
      ),
    ],
    ambiguityNote: '“燕京”有历史地名与后世沿用等不同语境，本词条不自动推断具体朝代。',
  },
  {
    term: '黄鹤楼',
    candidates: [
      city(
        'yellow-crane-tower-wuhan',
        '武汉市',
        '湖北省',
        [114.305, 30.598],
        '唐至今（楼址历经迁建）',
        'contextual',
        '现存景点位置用于地图浏览，历史楼址及建筑沿革不由此坐标替代。',
      ),
    ],
  },
  {
    term: '广陵',
    candidates: [
      city(
        'guangling-yangzhou',
        '扬州市',
        '江苏省',
        [119.412, 32.394],
        '汉至唐等多时期',
        'contextual',
        '古代郡、县与城市范围不等同于现代扬州市行政边界。',
      ),
    ],
  },
  {
    term: '扬州',
    candidates: [
      city(
        'yangzhou-jiangsu',
        '扬州市',
        '江苏省',
        [119.412, 32.394],
        '历代名称与辖境有变化',
        'contextual',
        '同名行政区历代辖境不同，当前仅作现代城市级候选。',
      ),
    ],
  },
].sort((a, b) => b.term.length - a.term.length || a.term.localeCompare(b.term, 'zh-CN'));

/** 基于人工词表做可解释的最长词项扫描，不将其宣称为统计 NER。 */
export function findHistoricalPlaceMentions(text: string): HistoricalPlaceMention[] {
  const mentions: HistoricalPlaceMention[] = [];
  let index = 0;

  while (index < text.length) {
    const alias = HISTORICAL_PLACE_ALIASES.find((entry) => text.startsWith(entry.term, index));
    if (!alias) {
      index += 1;
      continue;
    }

    mentions.push({ ...alias, start: index, occurrences: 1 });
    index += alias.term.length;
  }

  return mentions;
}

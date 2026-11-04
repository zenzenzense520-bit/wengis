import { expect, test } from '@playwright/test';

interface PopupTestFeature {
  get(property: string): unknown;
  getGeometry(): { getCoordinates(): number[] };
}

interface PopupTestProperties {
  name: string;
  category: string;
  dynasty: string;
  worldHeritage: boolean;
  majorSite: boolean;
  province: string;
  city: string;
  ratingYear: number;
  note?: string;
}

interface PopupTestViewer {
  popup: {
    show(properties: PopupTestProperties, coordinate: number[]): void;
  };
  spotsHandle: {
    rawSource: { getFeatures(): PopupTestFeature[] };
    getFeaturesAtPixel(map: PopupTestViewer['map'], pixel: number[]): PopupTestFeature[];
  };
}

async function openAtlas(page: import('@playwright/test').Page): Promise<void> {
  await page.goto('/');
  await expect(page.locator('#loading')).toHaveClass(/hidden/);
}

test('homepage loads the map and live national count', async ({ page }) => {
  await openAtlas(page);

  await expect(page).toHaveTitle(/WENGIS · 文脉地理图谱/);
  await expect(page.getByRole('heading', { name: 'WENGIS' })).toBeVisible();
  await expect(page.locator('#map-result-count')).toHaveText('148');
  await expect(page.locator('.ol-viewport canvas')).toBeVisible();
  await expect(page.locator('.ol-scale-line')).toBeVisible();
});

test('data sources use a labelled segmented control with a clear selected state', async ({ page }) => {
  await openAtlas(page);

  const sourceGroup = page.getByRole('radiogroup', { name: '点位数据源' });
  const localSource = sourceGroup.getByRole('radio', { name: /本地 GeoJSON/ });
  const wfsSource = sourceGroup.getByRole('radio', { name: /GeoServer WFS/ });

  await expect(sourceGroup).toBeVisible();
  await expect(localSource).toBeChecked();
  await expect(wfsSource).not.toBeChecked();
  await expect(sourceGroup.getByText('离线数据')).toBeVisible();
  await expect(sourceGroup.getByText('服务端矢量')).toBeVisible();

  const selectedStyle = await localSource.locator('..').evaluate((label) => {
    const styles = getComputedStyle(label);
    return { background: styles.backgroundColor, borderColor: styles.borderTopColor };
  });
  expect(selectedStyle.background).not.toBe('rgba(0, 0, 0, 0)');
});

test('spot popup gives its title, facts, and note a readable hierarchy', async ({ page }) => {
  await openAtlas(page);
  const target = await page.evaluate(() => {
    const viewer = (window as Window & { __viewer?: PopupTestViewer }).__viewer;
    if (!viewer) {
      throw new Error('地图实例未初始化');
    }

    for (const feature of viewer.spotsHandle.rawSource.getFeatures()) {
      const spot = feature.get('spot');
      if (typeof spot !== 'object' || spot === null) {
        continue;
      }
      const properties = spot as PopupTestProperties;
      if (typeof properties.name !== 'string' || typeof properties.note !== 'string') {
        continue;
      }
      viewer.popup.show(properties, feature.getGeometry().getCoordinates());
      return { name: properties.name };
    }
    throw new Error('没有找到带说明的景区点位');
  });

  const popup = page.locator('#popup');
  await expect(popup).toBeVisible();
  await expect(page.locator('.map-overview')).toBeHidden();
  await expect(popup.getByRole('heading', { name: target.name })).toBeVisible();
  await expect(popup.locator('.popup-facts')).toBeVisible();
  await expect(popup.locator('.popup-note-label')).toHaveText('景区说明');
  const popupZIndex = await popup.evaluate((element) => Number.parseInt(getComputedStyle(element).zIndex, 10));
  const overlayZIndex = await popup.evaluate((element) => {
    const overlayContainer = element.parentElement?.parentElement;
    if (!overlayContainer) {
      throw new Error('地图弹窗缺少覆盖层容器');
    }
    return Number.parseInt(getComputedStyle(overlayContainer).zIndex, 10);
  });
  const overviewZIndex = await page.locator('.map-overview').evaluate((element) => Number.parseInt(getComputedStyle(element).zIndex, 10));
  expect(popupZIndex).toBeGreaterThan(overviewZIndex);
  expect(overlayZIndex).toBeGreaterThan(overviewZIndex);

  const typography = await popup.locator('.popup-note p').evaluate((element) => {
    const style = getComputedStyle(element);
    return { fontSize: Number.parseFloat(style.fontSize), lineHeight: Number.parseFloat(style.lineHeight) };
  });
  expect(typography.fontSize).toBeGreaterThanOrEqual(13);
  expect(typography.lineHeight).toBeGreaterThan(21);
});

test('poem place mentions resolve to candidate locations and filter the map', async ({ page }) => {
  await openAtlas(page);
  await page.getByRole('button', { name: '试读一首' }).click();

  await expect(page.locator('#place-resolver-status')).toContainText('识别到 2 个地名词项');
  await expect(page.locator('.place-result-card')).toHaveCount(2);
  await expect(page.getByRole('button', { name: '查看湖北省武汉市候选位置' })).toBeVisible();

  await page.getByRole('button', { name: '查看湖北省武汉市候选位置' }).click();
  await expect(page.locator('.filter-select')).toHaveValue('湖北省');
  await expect(page.locator('#map-result-count')).toHaveText('6');
});

test('ambiguous historical names retain multiple contextual candidates', async ({ page }) => {
  await openAtlas(page);
  await page.locator('#place-resolver-text').fill('西京');
  await page.getByRole('button', { name: /寻迹/ }).click();

  await expect(page.locator('.place-candidate')).toHaveCount(2);
  await expect(page.locator('.place-confidence.contextual')).toBeVisible();
  await expect(page.locator('.place-caveat').first()).toContainText('不应脱离上下文');

  await page.getByRole('button', { name: '查看河南省洛阳市候选位置' }).click();
  await expect(page.locator('.filter-select')).toHaveValue('河南省');
  await expect(page.locator('.dynasty-node[data-dynasty="宋"]')).toHaveClass(/active/);
});

test('unmatched text explains vocabulary coverage without leaving stale markers', async ({ page }) => {
  await openAtlas(page);
  await page.locator('#place-resolver-text').fill('星河远映');
  await page.getByRole('button', { name: /寻迹/ }).click();

  await expect(page.locator('#place-resolver-status')).toContainText('暂未匹配');
  await expect(page.locator('.place-result-card')).toHaveCount(0);
});

test('the analysis drawer opens and closes with Escape', async ({ page }) => {
  await openAtlas(page);
  await page.getByRole('button', { name: '统计分析' }).click();

  await expect(page.locator('#charts-drawer')).toHaveAttribute('aria-hidden', 'false');
  await page.keyboard.press('Escape');
  await expect(page.locator('#charts-drawer')).toHaveAttribute('aria-hidden', 'true');
});

test('mobile layout keeps the map usable without horizontal page overflow', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openAtlas(page);

  await expect(page.locator('.ol-viewport canvas')).toBeVisible();
  const dimensions = await page.locator('body').evaluate((body) => ({
    clientWidth: body.clientWidth,
    scrollWidth: body.scrollWidth,
  }));
  expect(dimensions.scrollWidth).toBeLessThanOrEqual(dimensions.clientWidth);
});

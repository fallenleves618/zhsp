// composables/useZoomScale.ts
export const useZoomScale = () => {
  // 基准字体大小（可根据你的设计系统调整）
  const BASE_FONT_SIZE = 16;

  const getZoomScale = (): number => {
    // 通过屏幕宽度和视口宽度的比例计算
    const zoomLevel = Math.max(window.outerWidth / window.innerWidth, 1.1);

    return zoomLevel || 1;
  };

  const adjustValueByZoom = (value: number): number => {
    const zoomLevel = getZoomScale();
    return value / zoomLevel;
  };

  // 新方法：设置根字体大小
  const setRootFontSize = _Debounce(() => {
    const zoomLevel = getZoomScale();
    const adjustedFontSize = BASE_FONT_SIZE / zoomLevel;
    document.documentElement.style.fontSize = `${adjustedFontSize}px`;
    console.log("fontSize", adjustedFontSize);
    // console.log("docFontSize", document.documentElement.style.fontSize);
  }, 200);

  return {
    getZoomScale,
    adjustValueByZoom,
    setRootFontSize,
  };
};
